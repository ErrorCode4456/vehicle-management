# 🚀 START HERE - Vehicle Management System Quick Start

## 5-Minute Setup Guide

### Step 1: Navigate to Project Directory
```bash
cd "c:\Users\Admin\Desktop\New folder (3)\vehicle-management"
```

### Step 2: Verify `.env.local` Has Credentials
Check that the file exists and contains:
```
VITE_SUPABASE_URL=https://sfewogfizbeoeocdecfb.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNmZXdvZ2ZpemJlb2VvY2RlY2ZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc5MDUyMDUsImV4cCI6MjExMzQ4MTIwNX0.LAeBRgSkzdSZEk9ChHSTsIwO7aMw7o6XIjO_oHwmxyI
```

If missing, create it with the above content.

### Step 3: Install Dependencies
```bash
npm install
```

### Step 4: Start Dev Server
```bash
npm run dev
```

**Output should show:**
```
➜  Local:   http://localhost:5173/
➜  Network: http://192.168.0.71:5173/
```

### Step 5: Open in Browser
Navigate to: **http://localhost:5173/**

---

## 🔐 Login Credentials

### Admin Account
- Email: `admin@test.com`
- Password: `Test123456`
- Permissions: Full access to all features

### Technician Account
- Email: `tech@test.com`
- Password: `Test123456`
- Permissions: View vehicles, manage maintenance logs

---

## ✅ Quick Feature Test

### As Admin:
1. ✅ Login → Should see "👨‍💼 Admin" badge in navbar
2. ✅ Click "🚗 Vehicles" → Should see "+ Add Vehicle" button immediately
3. ✅ Click "+ Add Vehicle" → Form appears
4. ✅ Fill form and save → Vehicle added to list
5. ✅ Click "🔧 Maintenance" → Maintenance management appears

### As Technician:
1. ✅ Logout and login with tech@test.com
2. ✅ Should see "🔧 Technician" badge
3. ✅ Click "🚗 Vehicles" → NO "+ Add Vehicle" button (read-only)
4. ✅ Click "🔧 Maintenance" → CAN see "+ Add Maintenance" button

---

## 🛠️ Common Commands

### Development
```bash
npm run dev      # Start dev server (http://localhost:5173)
npm run build    # Build for production
npm run preview  # Preview production build locally
```

### Testing & Debugging
```bash
npm run lint     # Check TypeScript
npm run build    # Full build test
# Open browser DevTools (F12) → Console tab for debug logs
```

---

## 📁 Important Files

| File | Purpose |
|------|---------|
| `.env.local` | Supabase credentials (DO NOT commit) |
| `src/App.tsx` | Main router setup |
| `src/pages/Login.tsx` | Authentication page |
| `src/pages/Vehicles.tsx` | Vehicle CRUD |
| `src/pages/Maintenance.tsx` | Maintenance log CRUD |
| `src/services/auth.ts` | Auth logic |

---

## 🐛 Troubleshooting

### "Module not found" error?
```bash
# Delete node_modules and reinstall
rm -r node_modules
npm install
npm run dev
```

### Port 5173 already in use?
```bash
# Kill process using port 5173, then restart
npm run dev
```

### "Invalid credentials" on login?
1. Check `.env.local` has correct credentials
2. Verify user exists in Supabase Auth
3. Verify profile exists in `profiles` table
4. Check browser Console (F12) for detailed error

### UI elements not rendering?
1. Clear browser cache (Ctrl+Shift+Delete)
2. Hard refresh (Ctrl+Shift+R or Cmd+Shift+R)
3. Check browser Console (F12) for errors
4. Restart dev server (`Ctrl+C` then `npm run dev`)

### Role showing incorrectly (admin shows as technician)?
1. Clear browser local storage (F12 → Application → Local Storage → Clear)
2. Logout and login again
3. Check Supabase profiles table has correct role

---

## 📚 Documentation

- **DEPLOYMENT_READY.md** - Complete technical documentation
- **TEST_PLAN.md** - Full QA test cases
- **VERIFY_FIXES.md** - Fix verification details
- **DEBUG.md** - Debugging guide

---

## 🚀 Next Steps

1. ✅ Run `npm run dev` and test locally
2. ✅ Verify admin and technician features work
3. ✅ Deploy to Vercel (see DEPLOYMENT_READY.md)
4. ✅ Share with team

---

## Support

If something isn't working:
1. Check browser Console (F12) for errors
2. See DEBUG.md for troubleshooting
3. See DEPLOYMENT_READY.md for technical details
4. See TEST_PLAN.md for expected behavior

---

**Happy testing! 🎉**

