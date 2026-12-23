# ตั้งค่าตาราง company_vehicles

ต้องสร้างตาราฐานข้อมูล `company_vehicles` ใน Supabase เพื่อให้หน้า "รถของบริษัท" ทำงานได้

## ขั้นตอนการตั้งค่า:

1. ไปที่ [Supabase Dashboard](https://app.supabase.com)
2. เลือก Project ของคุณ
3. ไปที่ **SQL Editor**
4. คลิก **New Query**
5. คัดลอก SQL ด้านล่าง และวางไว้ใน SQL Editor

```sql
-- Create company_vehicles table
CREATE TABLE IF NOT EXISTS company_vehicles (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  plate_no VARCHAR(255) NOT NULL UNIQUE,
  province VARCHAR(255),
  brand VARCHAR(255),
  model VARCHAR(255),
  vehicle_type VARCHAR(255),
  status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'maintenance', 'inactive')),
  current_mileage INTEGER DEFAULT 0,
  purchase_date DATE,
  purchase_cost DECIMAL(15, 2),
  insurance_expiry DATE,
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_company_vehicles_status ON company_vehicles(status);
CREATE INDEX idx_company_vehicles_plate_no ON company_vehicles(plate_no);
CREATE INDEX idx_company_vehicles_created_at ON company_vehicles(created_at);

-- Enable RLS (Row Level Security)
ALTER TABLE company_vehicles ENABLE ROW LEVEL SECURITY;

-- Create policies for admin access (using JSONB operators correctly)
CREATE POLICY "Allow admin to view all company vehicles" 
  ON company_vehicles 
  FOR SELECT 
  USING ((auth.jwt() ->> 'user_metadata')::jsonb ->> 'role' = 'admin');

CREATE POLICY "Allow admin to insert company vehicles" 
  ON company_vehicles 
  FOR INSERT 
  WITH CHECK ((auth.jwt() ->> 'user_metadata')::jsonb ->> 'role' = 'admin');

CREATE POLICY "Allow admin to update company vehicles" 
  ON company_vehicles 
  FOR UPDATE 
  USING ((auth.jwt() ->> 'user_metadata')::jsonb ->> 'role' = 'admin');

CREATE POLICY "Allow admin to delete company vehicles" 
  ON company_vehicles 
  FOR DELETE 
  USING ((auth.jwt() ->> 'user_metadata')::jsonb ->> 'role' = 'admin');

-- Create trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_company_vehicles_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER company_vehicles_updated_at
BEFORE UPDATE ON company_vehicles
FOR EACH ROW
EXECUTE FUNCTION update_company_vehicles_timestamp();
```

6. คลิก **Run** เพื่อรันคำสั่ง SQL
7. ตรวจสอบว่าตารางถูกสร้างสำเร็จในส่วน **Tables**

หลังจากนั้นหน้า "รถของบริษัท" ก็จะทำงานได้แล้ว

## ข้อมูลในตาราง:
- **plate_no**: ป้ายทะเบียน (ไม่ซ้ำ)
- **province**: จังหวัด
- **brand**: ยี่ห้อ
- **model**: รุ่น
- **vehicle_type**: ประเภท
- **status**: สถานะ (active/maintenance/inactive)
- **current_mileage**: ระยะทาง (กม.)
- **purchase_date**: วันที่ซื้อ
- **purchase_cost**: ราคาซื้อ (บาท)
- **insurance_expiry**: หมดอายุประกัน
- **notes**: หมายเหตุ

## RLS Policies:
- เฉพาะ Admin เท่านั้นที่สามารถ:
  - ดูรถของบริษัท
  - เพิ่มรถของบริษัท
  - แก้ไขรถของบริษัท
  - ลบรถของบริษัท
