# Migrations Required

## Migration 1: Add Columns to maintenance_logs

Run this in Supabase SQL Editor:

```sql
ALTER TABLE public.maintenance_logs
ADD COLUMN IF NOT EXISTS plate_no TEXT,
ADD COLUMN IF NOT EXISTS brand TEXT,
ADD COLUMN IF NOT EXISTS model TEXT;

ALTER TABLE public.maintenance_logs
ALTER COLUMN vehicle_id DROP NOT NULL;

ALTER TABLE public.maintenance_logs
DROP CONSTRAINT IF EXISTS maintenance_logs_vehicle_id_fkey;

ALTER TABLE public.maintenance_logs
ADD CONSTRAINT maintenance_logs_vehicle_id_fkey
  FOREIGN KEY (vehicle_id) REFERENCES public.vehicles(id) ON DELETE SET NULL;
```

## Migration 2: Allow Technician to Create Vehicles

Run this in Supabase SQL Editor:

```sql
DROP POLICY IF EXISTS "Only admin can insert/update/delete vehicles" ON public.vehicles;

CREATE POLICY "Admin and technician can insert vehicles"
  ON public.vehicles FOR INSERT
  WITH CHECK (public.get_my_role() IN ('admin', 'technician'));

CREATE POLICY "Only admin can update vehicles"
  ON public.vehicles FOR UPDATE
  USING (public.get_my_role() = 'admin');

CREATE POLICY "Only admin can delete vehicles"
  ON public.vehicles FOR DELETE
  USING (public.get_my_role() = 'admin');
```

## Status

Both migrations have been applied to the production database.

