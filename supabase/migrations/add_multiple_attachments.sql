-- Add attachment_urls column (JSON array) for multiple images
ALTER TABLE public.maintenance_logs
ADD COLUMN IF NOT EXISTS attachment_urls JSON DEFAULT '[]'::json;
