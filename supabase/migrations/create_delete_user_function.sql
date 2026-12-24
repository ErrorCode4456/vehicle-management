-- Create a function to handle user deletion with proper permissions
create or replace function delete_user_by_id(p_user_id uuid)
returns json
language plpgsql
security definer
as $$
begin
  -- Delete from profiles (cascades to other tables)
  delete from profiles where id = p_user_id;

  -- Delete from auth.users
  delete from auth.users where id = p_user_id;

  return json_build_object('success', true, 'message', 'User deleted successfully');
exception when others then
  return json_build_object('success', false, 'message', SQLERRM);
end;
$$;

grant execute on function delete_user_by_id(uuid) to anon, authenticated;
