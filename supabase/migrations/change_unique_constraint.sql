-- Change unique constraint from plate_no only to plate_no + brand combination
-- This allows the same plate number if the brand is different

-- Drop existing unique constraint on plate_no
ALTER TABLE public.vehicles DROP CONSTRAINT vehicles_plate_no_key;

-- Add unique constraint on plate_no + brand combination
ALTER TABLE public.vehicles ADD CONSTRAINT vehicles_plate_no_brand_unique UNIQUE (plate_no, brand);
