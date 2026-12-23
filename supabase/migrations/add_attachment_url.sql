-- Add attachment_url column to maintenance_logs table
ALTER TABLE public.maintenance_logs
ADD COLUMN IF NOT EXISTS attachment_url TEXT;
