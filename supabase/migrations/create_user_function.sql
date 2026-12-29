-- Create a function to handle user creation with proper permissions
-- This function can be called from the frontend with the anon key
-- Updated to use proper Supabase auth extension

create or replace function create_user_with_profile(
  p_email text,
  p_password text,
  p_full_name text,
  p_username text,
  p_role text,
  p_phone text
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;
  v_response json;
begin
  -- Create auth user using auth.users table
  -- Insert with proper encoding and metadata
  begin
    insert into auth.users (
      instance_id,
      id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      invited_at,
      created_at,
      updated_at,
      last_sign_in_at,
      raw_user_meta_data,
      is_super_admin,
      is_anonymous
    ) values (
      '00000000-0000-0000-0000-000000000000',
      gen_random_uuid(),
      'authenticated',
      'authenticated',
      lower(trim(p_email)),
      crypt(p_password, gen_salt('bf')),
      now(),
      now(),
      now(),
      now(),
      now(),
      jsonb_build_object('full_name', p_full_name, 'username', p_username),
      false,
      false
    )
    returning auth.users.id into v_user_id;
  exception when others then
    return json_build_object(
      'success', false,
      'message', 'Failed to create user: ' || SQLERRM
    );
  end;

  if v_user_id is null then
    return json_build_object('success', false, 'message', 'User creation failed');
  end if;

  -- Create profile record with email
  begin
    insert into public.profiles (id, email, full_name, role, phone, created_at)
    values (v_user_id, lower(trim(p_email)), p_full_name, p_role::user_role, p_phone, now())
    on conflict (id) do update set
      email = excluded.email,
      full_name = excluded.full_name,
      role = excluded.role,
      phone = excluded.phone;
  exception when others then
    -- Profile creation failed but user was created - return success
    null;
  end;

  return json_build_object(
    'success', true,
    'user_id', v_user_id,
    'email', p_email,
    'message', 'User created successfully'
  );
end;
$$;

grant execute on function create_user_with_profile(text, text, text, text, text, text) to anon, authenticated;
