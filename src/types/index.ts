// User & Auth Types
export type UserRole = 'admin' | 'technician'

export interface User {
  id: string
  full_name: string
  role: UserRole
  phone?: string
  created_at: string
}

export interface AuthUser {
  id: string
  email: string
  user_metadata: {
    role: UserRole
  }
}

// Vehicle Types
export interface Vehicle {
  id: string
  plate_no: string
  province?: string
  brand?: string
  model?: string
  vehicle_type?: string
  status: 'active' | 'maintenance' | 'inactive'
  current_mileage: number
  created_at: string
}

// Company Vehicle Types
export interface CompanyVehicle {
  id: string
  plate_no: string
  province?: string
  brand?: string
  model?: string
  vehicle_type?: string
  status: 'active' | 'maintenance' | 'inactive'
  current_mileage: number
  purchase_date?: string
  purchase_cost?: number
  insurance_expiry?: string
  tax_expiry?: string
  insurance_expiry_liability?: string
  insurance_expiry_prb?: string
  notes?: string
  created_at: string
}

// Maintenance Logs
export interface MaintenanceLog {
  id: string
  vehicle_id: string | null
  plate_no?: string
  brand?: string
  model?: string
  description: string
  cost: number
  mileage?: number
  status: 'pending' | 'in_progress' | 'done'
  date_in?: string
  date_out?: string
  technician_name?: string
  organization_name?: string
  attachment_url?: string
  attachment_urls?: string[]
  created_by: string
  created_at: string
}

// API Response Types
export interface ApiResponse<T> {
  data: T | null
  error: string | null
  success: boolean
}

export interface ApiListResponse<T> {
  data: T[]
  total: number
  error: string | null
  success: boolean
}
