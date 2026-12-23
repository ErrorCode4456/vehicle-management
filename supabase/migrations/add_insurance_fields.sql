-- Add insurance fields to company_vehicles table
ALTER TABLE public.company_vehicles
ADD COLUMN IF NOT EXISTS tax_expiry DATE,
ADD COLUMN IF NOT EXISTS insurance_expiry_liability DATE,
ADD COLUMN IF NOT EXISTS insurance_expiry_prb DATE;

-- Add comments
COMMENT ON COLUMN public.company_vehicles.tax_expiry IS 'วันหมดอายุของภาษี';
COMMENT ON COLUMN public.company_vehicles.insurance_expiry_liability IS 'วันหมดอายุประกันภัย (ประกันภัยรถยนต์)';
COMMENT ON COLUMN public.company_vehicles.insurance_expiry_prb IS 'วันหมดอายุประกันพรบ (ประกันภัยตามกฎหมาย)';
