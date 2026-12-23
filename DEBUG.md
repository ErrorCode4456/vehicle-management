# Debugging Guide

## Common Issues & Solutions

### Login Issues
- Check `.env.local` has correct Supabase credentials
- Verify user exists in Supabase Auth
- Clear browser cache and try again

### UI Not Rendering
- Clear browser local storage
- Hard refresh (Ctrl+Shift+R)
- Check browser Console (F12) for errors
- Restart dev server

### Database Errors
- Verify RLS policies are applied
- Check migration SQL was run
- Confirm Supabase credentials are correct

### Role Not Showing Correctly
- Clear browser local storage
- Logout and login again
- Check profiles table has correct role

