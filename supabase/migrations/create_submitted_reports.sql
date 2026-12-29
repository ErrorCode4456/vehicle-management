-- Drop table if exists
DROP TABLE IF EXISTS submitted_reports CASCADE;

-- Create submitted_reports table
CREATE TABLE submitted_reports (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  maintenance_id TEXT NOT NULL,
  vehicle TEXT NOT NULL,
  plate_no TEXT NOT NULL,
  brand TEXT,
  model TEXT,
  description TEXT,
  status TEXT,
  cost DECIMAL(10, 2),
  mileage DECIMAL(10, 2),
  date_in TEXT,
  date_out TEXT,
  technician_name TEXT,
  organization_name TEXT,
  attachment_urls TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Create index for faster queries
CREATE INDEX idx_submitted_reports_created_at ON submitted_reports(created_at DESC);
CREATE INDEX idx_submitted_reports_maintenance_id ON submitted_reports(maintenance_id);

-- Enable RLS
ALTER TABLE submitted_reports ENABLE ROW LEVEL SECURITY;

-- Allow all users to read
CREATE POLICY "Public read submitted_reports" ON submitted_reports
  FOR SELECT
  USING (true);

-- Allow all users to insert
CREATE POLICY "Public insert submitted_reports" ON submitted_reports
  FOR INSERT
  WITH CHECK (true);

-- Allow all users to delete
CREATE POLICY "Public delete submitted_reports" ON submitted_reports
  FOR DELETE
  USING (true);

-- Allow all users to update
CREATE POLICY "Public update submitted_reports" ON submitted_reports
  FOR UPDATE
  USING (true)
  WITH CHECK (true);
