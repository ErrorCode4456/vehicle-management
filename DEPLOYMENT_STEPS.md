# Deployment Steps

## Recent Changes (Latest Commit)

All code changes have been committed to GitHub and are ready for production deployment.

### New Features Added
1. **Insurance Fields** - CompanyVehicles page now includes:
   - หมดอายุภาษี (Tax expiry date)
   - หมดอายุประกันภัย (Insurance liability expiry date)
   - หมดอายุประกันพรบ (Insurance PRB expiry date)

2. **User Management Page** - Admin can now:
   - Add new users with username, full_name, password, role, phone
   - Edit existing user details
   - Delete users
   - Assign roles (Admin/Technician)

3. **Dashboard Updates**
   - Replaced stat cards with Pie Chart + Bar Chart (using recharts)
   - Better visual representation of vehicle statistics

4. **Reports Export**
   - Checkbox selection for multiple reports
   - Export to PDF (supports Thai characters via html2pdf)
   - Export to Excel format

5. **UI Improvements**
   - Table alignment using colgroup CSS classes (Maintenance, Reports, UserManagement)
   - Unified text colors (#1F2937) and sizes (0.95rem) across all tables
   - Removed "ระบบบริหารยานพาหนะ" title from Login page

## Supabase Migrations Required

Two migration files have been created in `supabase/migrations/`:

### 1. `add_insurance_fields.sql`
Adds three date columns to the `company_vehicles` table:
- `tax_expiry` (DATE)
- `insurance_expiry_liability` (DATE)
- `insurance_expiry_prb` (DATE)

**To Apply:**
1. Go to Supabase Dashboard → SQL Editor
2. Copy the contents of `supabase/migrations/add_insurance_fields.sql`
3. Paste and execute

### 2. `get_users_with_email.sql` (Optional)
Creates an RPC function to fetch users with their email from auth.users table.
- **Note:** UserManagement page has a fallback that works without this RPC
- Apply only if you want the email-fetching function for future features

**To Apply:**
1. Go to Supabase Dashboard → SQL Editor
2. Copy the contents of `supabase/migrations/get_users_with_email.sql`
3. Paste and execute

## Vercel Deployment

The build has been tested and passes without errors.

**To Redeploy:**
1. Go to Vercel Dashboard
2. Select the vehicle-management project
3. Click "Deploy" → Choose the latest main branch commit
4. Or set up automatic deployment: Vercel will auto-deploy when you push to main

## Testing Checklist

After applying the Supabase migrations and redeploying:

- [ ] Login page loads without title duplication
- [ ] Dashboard displays pie chart and bar chart
- [ ] CompanyVehicles page form includes new insurance date fields
- [ ] Can add/edit company vehicles with new date fields
- [ ] User Management page loads with admin access
- [ ] Can add/edit/delete users with username-based auth
- [ ] Reports page shows submitted reports
- [ ] Can export reports to PDF and Excel
- [ ] Maintenance records display with proper table alignment
- [ ] All text in tables has consistent color and size
- [ ] Send report button works (enabled only when status = done)
- [ ] Reports are stored in localStorage and display in Admin reports page

## Notes

- **Insurance Fields:** All three date fields are optional (nullable)
- **User Auth:** Username-based, not email (Admin creates usernames)
- **LocalStorage:** Submitted reports are stored in browser localStorage
- **Deployment:** No environment variable changes needed; uses existing Supabase config
