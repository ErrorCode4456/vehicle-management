-- ==========================================
-- CREATE PROFILES FOR EXISTING USERS
-- ==========================================

DELETE FROM public.profiles;

INSERT INTO public.profiles (id, full_name, role)
SELECT 
  id,
  email as full_name,
  CAST(
    CASE 
      WHEN email = 'admin@test.com' THEN 'admin'
      ELSE 'technician'
    END
  AS user_role)
FROM auth.users
WHERE email IN ('admin@test.com', 'tech@test.com');

-- ==========================================
-- VERIFY: ตรวจสอบว่าสำเร็จ
-- ==========================================

SELECT id, full_name, role, created_at FROM public.profiles;
