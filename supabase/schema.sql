-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==========================================
-- 1. CREATE ENUM FOR ROLES
-- ==========================================
CREATE TYPE user_role AS ENUM ('admin', 'technician');

-- ==========================================
-- 2. PROFILES TABLE (extends auth.users)
-- ==========================================
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  role user_role NOT NULL DEFAULT 'technician',
  phone TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- ==========================================
-- 3. HELPER FUNCTION: GET CURRENT USER ROLE
-- ==========================================
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS user_role
LANGUAGE SQL STABLE SECURITY DEFINER
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

-- ==========================================
-- 4. PROFILES POLICIES
-- ==========================================
CREATE POLICY "Read own profile or admin read all"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id OR public.get_my_role() = 'admin');

CREATE POLICY "Admin manage profiles"
  ON public.profiles FOR ALL
  USING (public.get_my_role() = 'admin');

-- ==========================================
-- 5. TRIGGER: AUTO-CREATE PROFILE FOR NEW USER
-- ==========================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE PLPGSQL SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'full_name', new.email),
    'technician'
  );
  RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- ==========================================
-- 6. VEHICLES TABLE
-- ==========================================
CREATE TABLE public.vehicles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plate_no TEXT NOT NULL UNIQUE,
  province TEXT,
  brand TEXT,
  model TEXT,
  vehicle_type TEXT,
  status TEXT DEFAULT 'active',
  current_mileage INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.vehicles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "All logged-in users can view vehicles"
  ON public.vehicles FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Admin and technician can insert vehicles"
  ON public.vehicles FOR INSERT
  WITH CHECK (public.get_my_role() IN ('admin', 'technician'));

CREATE POLICY "Only admin can update/delete vehicles"
  ON public.vehicles FOR UPDATE
  USING (public.get_my_role() = 'admin');

CREATE POLICY "Only admin can delete vehicles"
  ON public.vehicles FOR DELETE
  USING (public.get_my_role() = 'admin');

-- ==========================================
-- 7. MAINTENANCE_LOGS TABLE
-- ==========================================
CREATE TABLE public.maintenance_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id UUID REFERENCES public.vehicles(id) ON DELETE SET NULL,
  plate_no TEXT,
  brand TEXT,
  model TEXT,
  description TEXT NOT NULL,
  cost NUMERIC(10, 2) DEFAULT 0,
  mileage INTEGER,
  status TEXT DEFAULT 'pending', -- pending, in_progress, done
  date_in DATE,
  date_out DATE,
  technician_name TEXT,
  organization_name TEXT,
  attachment_url TEXT,
  attachment_urls JSON DEFAULT '[]'::json,
  created_by UUID REFERENCES public.profiles(id) DEFAULT auth.uid(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.maintenance_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "All logged-in users can view maintenance"
  ON public.maintenance_logs FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Admin and technician can insert maintenance"
  ON public.maintenance_logs FOR INSERT
  WITH CHECK (public.get_my_role() IN ('admin', 'technician'));

CREATE POLICY "Admin and technician can update maintenance"
  ON public.maintenance_logs FOR UPDATE
  USING (public.get_my_role() IN ('admin', 'technician'));

CREATE POLICY "Only admin can delete maintenance"
  ON public.maintenance_logs FOR DELETE
  USING (public.get_my_role() = 'admin');

-- ==========================================
-- INDEXES FOR PERFORMANCE
-- ==========================================
CREATE INDEX idx_vehicles_status ON public.vehicles(status);
CREATE INDEX idx_vehicles_plate_no ON public.vehicles(plate_no);
CREATE INDEX idx_maintenance_vehicle_id ON public.maintenance_logs(vehicle_id);
CREATE INDEX idx_maintenance_status ON public.maintenance_logs(status);
CREATE INDEX idx_maintenance_created_by ON public.maintenance_logs(created_by);
