-- ตรวจสอบ admin role

SELECT id, full_name, role FROM public.profiles;

-- ถ้า admin ยัง technician ให้รัน:

UPDATE public.profiles
SET role = 'admin'::user_role
WHERE full_name = 'admin@test.com';

-- ตรวจสอบอีกครั้ง
SELECT id, full_name, role FROM public.profiles;
