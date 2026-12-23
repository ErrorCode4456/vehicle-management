-- ==========================================
-- TEST DATA SETUP
-- ==========================================
-- Run these after creating users in Supabase Auth

-- ==========================================
-- 1. UPDATE ADMIN USER ROLE (after creating admin@test.com)
-- ==========================================
UPDATE public.profiles
SET role = 'admin'
WHERE id = (
  SELECT id FROM auth.users 
  WHERE email = 'admin@test.com' 
  LIMIT 1
);

-- ==========================================
-- 2. INSERT SAMPLE VEHICLES
-- ==========================================
INSERT INTO public.vehicles (plate_no, province, brand, model, vehicle_type, status, current_mileage)
VALUES 
  ('ก 1234', 'Bangkok', 'Toyota', 'Camry', 'Sedan', 'active', 150000),
  ('ข 5678', 'Bangkok', 'Honda', 'Accord', 'Sedan', 'active', 120000),
  ('ค 9012', 'Bangkok', 'Toyota', 'Hiace', 'Van', 'maintenance', 200000),
  ('ง 3456', 'Chiang Mai', 'Mitsubishi', 'Triton', 'Pickup', 'active', 180000),
  ('จ 7890', 'Bangkok', 'Isuzu', 'D-Max', 'Pickup', 'inactive', 220000);

-- ==========================================
-- 3. INSERT SAMPLE MAINTENANCE LOGS
-- ==========================================
-- First, get admin user ID for created_by
-- Replace 'ADMIN_USER_ID' with actual UUID from profiles table

-- Get admin user ID - Uncomment to see:
-- SELECT id FROM public.profiles WHERE role = 'admin' LIMIT 1;

-- Insert sample maintenance (using placeholder - update with actual UUID):
-- INSERT INTO public.maintenance_logs (vehicle_id, description, cost, mileage, status, created_by)
-- SELECT 
--   v.id,
--   'Oil change and filter replacement',
--   1500.00,
--   150000,
--   'done',
--   p.id
-- FROM public.vehicles v, public.profiles p
-- WHERE v.plate_no = 'ก 1234' AND p.role = 'admin'
-- LIMIT 1;

-- ==========================================
-- 4. VERIFY DATA
-- ==========================================

-- Check users and their roles
SELECT id, full_name, role, created_at FROM public.profiles;

-- Check vehicles
SELECT plate_no, brand, model, status, current_mileage FROM public.vehicles;

-- Check maintenance logs
SELECT m.id, v.plate_no, m.description, m.cost, m.status, m.created_at
FROM public.maintenance_logs m
JOIN public.vehicles v ON m.vehicle_id = v.id;

-- ==========================================
-- MANUAL TEST DATA INSERTION (copy & paste)
-- ==========================================

-- Use this if you need to create records manually:

-- Get the admin user ID first:
-- SELECT id FROM auth.users WHERE email = 'admin@test.com';

-- Then insert maintenance with the actual UUID:
-- INSERT INTO public.maintenance_logs (vehicle_id, description, cost, mileage, status, created_by)
-- VALUES (
--   (SELECT id FROM public.vehicles WHERE plate_no = 'ก 1234' LIMIT 1),
--   'ตรวจสอบและบำรุงรักษาระบบไฟฟ้า',
--   2500.00,
--   155000,
--   'in_progress',
--   (SELECT id FROM public.profiles WHERE role = 'admin' LIMIT 1)
-- );

-- ==========================================
-- RESET DATA (use if needed)
-- ==========================================

-- DELETE FROM public.maintenance_logs;
-- DELETE FROM public.vehicles;
-- ALTER SEQUENCE IF EXISTS public.vehicles_id_seq RESTART WITH 1;

-- ==========================================
-- QUICK STATS
-- ==========================================

-- Total vehicles by status
SELECT 
  status,
  COUNT(*) as count
FROM public.vehicles
GROUP BY status;

-- Maintenance logs by status
SELECT 
  status,
  COUNT(*) as count
FROM public.maintenance_logs
GROUP BY status;

-- Total cost of maintenance
SELECT 
  SUM(cost) as total_cost,
  AVG(cost) as avg_cost
FROM public.maintenance_logs;
