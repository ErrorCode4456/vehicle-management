-- Migration: Add plate_no, brand, model to maintenance_logs
-- Make vehicle_id nullable to support manual entries (like auto repair shops)

-- 1. Add new columns to maintenance_logs
ALTER TABLE public.maintenance_logs
ADD COLUMN plate_no TEXT,
ADD COLUMN brand TEXT,
ADD COLUMN model TEXT;

-- 2. Update the foreign key constraint to allow NULL (for manual entries)
ALTER TABLE public.maintenance_logs
DROP CONSTRAINT maintenance_logs_vehicle_id_fkey;

ALTER TABLE public.maintenance_logs
ADD CONSTRAINT maintenance_logs_vehicle_id_fkey
  FOREIGN KEY (vehicle_id) REFERENCES public.vehicles(id) ON DELETE SET NULL;

-- 3. Update the index
DROP INDEX IF EXISTS idx_maintenance_vehicle_id;
CREATE INDEX idx_maintenance_vehicle_id ON public.maintenance_logs(vehicle_id) WHERE vehicle_id IS NOT NULL;

