-- Create a function to handle user creation with proper permissions
-- This function can be called from the frontend with the anon key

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
as $$
declare
  v_user_id uuid;
  v_response json;
begin
  -- Create auth user via admin API (this function runs as service role)
  -- We'll use the native Supabase auth extension
  insert into auth.users (
    instance_id,
    id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    created_at,
    updated_at,
    raw_user_meta_data
  ) values (
    '00000000-0000-0000-0000-000000000000',
    gen_random_uuid(),
    'authenticated',
    'authenticated',
    p_email,
    crypt(p_password, gen_salt('bf')),
    now(),
    now(),
    now(),
    jsonb_build_object('full_name', p_full_name, 'username', p_username)
  )
  on conflict do nothing
  returning id into v_user_id;

  if v_user_id is null then
    return json_build_object('success', false, 'message', 'User already exists or failed to create');
  end if;

  -- Create profile record
  insert into profiles (id, full_name, role, phone, created_at)
  values (v_user_id, p_full_name, p_role::user_role, p_phone, now())
  on conflict do nothing;

  return json_build_object(
    'success', true,
    'user_id', v_user_id,
    'email', p_email
  );
end;
$$;

grant execute on function create_user_with_profile(text, text, text, text, text, text) to anon, authenticated;
