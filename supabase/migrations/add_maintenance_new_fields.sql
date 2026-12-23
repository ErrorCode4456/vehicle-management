-- Add new columns to maintenance_logs table
ALTER TABLE public.maintenance_logs
ADD COLUMN date_in DATE,
ADD COLUMN date_out DATE,
ADD COLUMN technician_name TEXT,
ADD COLUMN organization_name TEXT;
