-- ตรวจสอบ Schema ที่มีใน Supabase

-- 1. ตรวจสอบ Enum types
SELECT typname, typtype FROM pg_type WHERE typname = 'user_role';

-- 2. ตรวจสอบ Tables
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;

-- 3. ตรวจสอบ Columns ของ profiles
SELECT column_name, data_type FROM information_schema.columns 
WHERE table_name = 'profiles' AND table_schema = 'public';

-- 4. ตรวจสอบ Columns ของ vehicles
SELECT column_name, data_type FROM information_schema.columns 
WHERE table_name = 'vehicles' AND table_schema = 'public';

-- 5. ตรวจสอบ Columns ของ maintenance_logs
SELECT column_name, data_type FROM information_schema.columns 
WHERE table_name = 'maintenance_logs' AND table_schema = 'public';

-- 6. ตรวจสอบ Policies
SELECT schemaname, tablename, policyname FROM pg_policies 
WHERE schemaname = 'public' 
ORDER BY tablename, policyname;

-- 7. ตรวจสอบ Functions
SELECT routine_name FROM information_schema.routines 
WHERE routine_schema = 'public' 
ORDER BY routine_name;

-- 8. ตรวจสอบ Triggers
SELECT trigger_name, event_object_table FROM information_schema.triggers 
WHERE trigger_schema = 'public';
