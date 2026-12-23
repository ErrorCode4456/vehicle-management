import { supabase } from './supabase'
import { Vehicle, ApiResponse, ApiListResponse } from '../types'

export const vehicleService = {
  // ดึงรายการรถทั้งหมด
  async getVehicles(limit = 50, offset = 0): Promise<ApiListResponse<Vehicle>> {
    const { data, error, count } = await supabase
      .from('vehicles')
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
      data: (data || []) as Vehicle[],
      total: count || 0,
      error: null,
      success: true,
    }
  },

  // ค้นหารถ
  async searchVehicles(query: string): Promise<ApiListResponse<Vehicle>> {
    const { data, error, count } = await supabase
      .from('vehicles')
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
      data: (data || []) as Vehicle[],
      total: count || 0,
      error: null,
      success: true,
    }
  },

  // ดึงรถตัวเดียว
  async getVehicle(vehicleId: string): Promise<ApiResponse<Vehicle>> {
    const { data, error } = await supabase
      .from('vehicles')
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
      data: data as Vehicle,
      error: null,
      success: true,
    }
  },

  // เพิ่มรถใหม่
  async createVehicle(vehicle: Omit<Vehicle, 'id' | 'created_at'>): Promise<ApiResponse<Vehicle>> {
    const { data, error } = await supabase
      .from('vehicles')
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
      data: data as Vehicle,
      error: null,
      success: true,
    }
  },

  // อัปเดตรถ
  async updateVehicle(vehicleId: string, updates: Partial<Vehicle>): Promise<ApiResponse<Vehicle>> {
    const { data, error } = await supabase
      .from('vehicles')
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
      data: data as Vehicle,
      error: null,
      success: true,
    }
  },

  // ลบรถ (admin only)
  async deleteVehicle(vehicleId: string): Promise<{ success: boolean; error: string | null }> {
    const { error } = await supabase
      .from('vehicles')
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

  // ดึงสถิติรถ
  async getVehicleStats() {
    const { data: activeVehicles } = await supabase
      .from('vehicles')
      .select('id', { count: 'exact' })
      .eq('status', 'active')

    const { data: maintenanceVehicles } = await supabase
      .from('vehicles')
      .select('id', { count: 'exact' })
      .eq('status', 'maintenance')

    const { data: totalVehicles } = await supabase
      .from('vehicles')
      .select('id', { count: 'exact' })

    return {
      total: totalVehicles?.length || 0,
      active: activeVehicles?.length || 0,
      maintenance: maintenanceVehicles?.length || 0,
    }
  },
}
