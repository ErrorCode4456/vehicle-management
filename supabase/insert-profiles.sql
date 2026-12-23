-- ==========================================
-- INSERT PROFILES DIRECTLY
-- ==========================================
-- ต้องแทนที่ user IDs ด้วยของจริงจาก auth.users

-- Step 1: ก่อนอื่น ตรวจสอบ user IDs
SELECT id, email FROM auth.users;

-- Copy user IDs แล้วแทนที่ด้านล่าง

-- Step 2: เอา ID แทนใน query นี้
-- แทนที่:
-- 'YOUR_ADMIN_ID' = ID ของ admin@test.com
-- 'YOUR_TECH_ID' = ID ของ tech@test.com

DELETE FROM public.profiles;

INSERT INTO public.profiles (id, full_name, role)
VALUES 
  ('YOUR_ADMIN_ID', 'admin@test.com', CAST('admin' AS user_role)),
  ('YOUR_TECH_ID', 'tech@test.com', CAST('technician' AS user_role));

-- ==========================================
-- VERIFY
-- ==========================================
SELECT id, full_name, role FROM public.profiles;
