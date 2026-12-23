-- ตรวจสอบ auth.users มีข้อมูลหรือไม่
SELECT id, email FROM auth.users;

-- ถ้าว่าง = ไม่มี users สร้าง

-- ตรวจสอบ profiles
SELECT id, full_name, role FROM public.profiles;
