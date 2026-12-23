import { supabase } from './supabase'
import { CompanyVehicle, ApiResponse, ApiListResponse } from '../types'

export const companyVehicleService = {
  // ดึงรายการรถของบริษัททั้งหมด
  async getCompanyVehicles(limit = 50, offset = 0): Promise<ApiListResponse<CompanyVehicle>> {
    const { data, error, count } = await supabase
      .from('company_vehicles')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (error) {
      return {
        data: [],
        total: 0,
        error: error.message,
        success: false,
      }
    }

    return {
      data: (data || []) as CompanyVehicle[],
      total: count || 0,
      error: null,
      success: true,
    }
  },

  // ค้นหารถของบริษัท
  async searchCompanyVehicles(query: string): Promise<ApiListResponse<CompanyVehicle>> {
    const { data, error, count } = await supabase
      .from('company_vehicles')
      .select('*', { count: 'exact' })
      .or(
        `plate_no.ilike.%${query}%,brand.ilike.%${query}%,model.ilike.%${query}%`
      )

    if (error) {
      return {
        data: [],
        total: 0,
        error: error.message,
        success: false,
      }
    }

    return {
      data: (data || []) as CompanyVehicle[],
      total: count || 0,
      error: null,
      success: true,
    }
  },

  // ดึงรถของบริษัทตัวเดียว
  async getCompanyVehicle(vehicleId: string): Promise<ApiResponse<CompanyVehicle>> {
    const { data, error } = await supabase
      .from('company_vehicles')
      .select('*')
      .eq('id', vehicleId)
      .single()

    if (error || !data) {
      return {
        data: null,
        error: error?.message || 'ไม่พบรถ',
        success: false,
      }
    }

    return {
      data: data as CompanyVehicle,
      error: null,
      success: true,
    }
  },

  // เพิ่มรถของบริษัทใหม่
  async createCompanyVehicle(vehicle: Omit<CompanyVehicle, 'id' | 'created_at'>): Promise<ApiResponse<CompanyVehicle>> {
    const { data, error } = await supabase
      .from('company_vehicles')
      .insert([vehicle])
      .select()
      .single()

    if (error || !data) {
      return {
        data: null,
        error: error?.message || 'ไม่สามารถเพิ่มรถ',
        success: false,
      }
    }

    return {
      data: data as CompanyVehicle,
      error: null,
      success: true,
    }
  },

  // อัปเดตรถของบริษัท
  async updateCompanyVehicle(vehicleId: string, updates: Partial<CompanyVehicle>): Promise<ApiResponse<CompanyVehicle>> {
    const { data, error } = await supabase
      .from('company_vehicles')
      .update(updates)
      .eq('id', vehicleId)
      .select()
      .single()

    if (error || !data) {
      return {
        data: null,
        error: error?.message || 'ไม่สามารถอัปเดตรถ',
        success: false,
      }
    }

    return {
      data: data as CompanyVehicle,
      error: null,
      success: true,
    }
  },

  // ลบรถของบริษัท
  async deleteCompanyVehicle(vehicleId: string): Promise<{ success: boolean; error: string | null }> {
    const { error } = await supabase
      .from('company_vehicles')
      .delete()
      .eq('id', vehicleId)

    if (error) {
      return {
        success: false,
        error: error.message,
      }
    }

    return {
      success: true,
      error: null,
    }
  },

  // ดึงสถิติรถของบริษัท
  async getCompanyVehicleStats() {
    const { data: activeVehicles } = await supabase
      .from('company_vehicles')
      .select('id', { count: 'exact' })
      .eq('status', 'active')

    const { data: maintenanceVehicles } = await supabase
      .from('company_vehicles')
      .select('id', { count: 'exact' })
      .eq('status', 'maintenance')

    const { data: totalVehicles } = await supabase
      .from('company_vehicles')
      .select('id', { count: 'exact' })

    return {
      total: totalVehicles?.length || 0,
      active: activeVehicles?.length || 0,
      maintenance: maintenanceVehicles?.length || 0,
    }
  },
}
