import { supabase } from './supabase'
import { MaintenanceLog, ApiResponse, ApiListResponse } from '../types'

export const maintenanceService = {
  // ดึงประวัติซ่อมรถตัวนึง
  async getMaintenanceLogs(vehicleId: string, limit = 50, offset = 0): Promise<ApiListResponse<MaintenanceLog>> {
    const { data, error, count } = await supabase
      .from('maintenance_logs')
      .select('*', { count: 'exact' })
      .eq('vehicle_id', vehicleId)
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
      data: (data || []) as MaintenanceLog[],
      total: count || 0,
      error: null,
      success: true,
    }
  },

  // ดึงประวัติซ่อมทั้งหมด
  async getAllMaintenanceLogs(limit = 100, offset = 0): Promise<ApiListResponse<MaintenanceLog>> {
    const { data, error, count } = await supabase
      .from('maintenance_logs')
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
      data: (data || []) as MaintenanceLog[],
      total: count || 0,
      error: null,
      success: true,
    }
  },

  // ดึงงานซ่อมที่รอการทำงาน
  async getPendingMaintenance(): Promise<ApiListResponse<MaintenanceLog>> {
    const { data, error, count } = await supabase
      .from('maintenance_logs')
      .select('*', { count: 'exact' })
      .in('status', ['pending', 'in_progress'])
      .order('created_at', { ascending: true })

    if (error) {
      return {
        data: [],
        total: 0,
        error: error.message,
        success: false,
      }
    }

    return {
      data: (data || []) as MaintenanceLog[],
      total: count || 0,
      error: null,
      success: true,
    }
  },

  // ดึงการซ่อมตัวเดียว
  async getMaintenanceLog(maintenanceId: string): Promise<ApiResponse<MaintenanceLog>> {
    const { data, error } = await supabase
      .from('maintenance_logs')
      .select('*')
      .eq('id', maintenanceId)
      .single()

    if (error || !data) {
      return {
        data: null,
        error: error?.message || 'ไม่พบข้อมูลการซ่อม',
        success: false,
      }
    }

    return {
      data: data as MaintenanceLog,
      error: null,
      success: true,
    }
  },

  // เพิ่มการซ่อมใหม่
  async createMaintenance(maintenance: Omit<MaintenanceLog, 'id' | 'created_at' | 'created_by'>): Promise<ApiResponse<MaintenanceLog>> {
    const { data, error } = await supabase
      .from('maintenance_logs')
      .insert([maintenance])
      .select()
      .single()

    if (error || !data) {
      return {
        data: null,
        error: error?.message || 'ไม่สามารถเพิ่มข้อมูลการซ่อม',
        success: false,
      }
    }

    return {
      data: data as MaintenanceLog,
      error: null,
      success: true,
    }
  },

  // อัปเดตสถานะการซ่อม
  async updateMaintenanceStatus(maintenanceId: string, status: MaintenanceLog['status']): Promise<ApiResponse<MaintenanceLog>> {
    const { data, error } = await supabase
      .from('maintenance_logs')
      .update({ status })
      .eq('id', maintenanceId)
      .select()
      .single()

    if (error || !data) {
      return {
        data: null,
        error: error?.message || 'ไม่สามารถอัปเดตสถานะ',
        success: false,
      }
    }

    return {
      data: data as MaintenanceLog,
      error: null,
      success: true,
    }
  },

  // อัปเดตการซ่อม (ข้อมูลทั้งหมด)
  async updateMaintenance(maintenanceId: string, updates: Partial<MaintenanceLog>): Promise<ApiResponse<MaintenanceLog>> {
    const { data, error } = await supabase
      .from('maintenance_logs')
      .update(updates)
      .eq('id', maintenanceId)
      .select()
      .single()

    if (error || !data) {
      return {
        data: null,
        error: error?.message || 'ไม่สามารถอัปเดตข้อมูลการซ่อม',
        success: false,
      }
    }

    return {
      data: data as MaintenanceLog,
      error: null,
      success: true,
    }
  },

  // ลบการซ่อม (admin only)
  async deleteMaintenance(maintenanceId: string): Promise<{ success: boolean; error: string | null }> {
    const { error } = await supabase
      .from('maintenance_logs')
      .delete()
      .eq('id', maintenanceId)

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

  // ดึงสถิติการซ่อมรถ
  async getMaintenanceStats(vehicleId: string) {
    const { data: completed } = await supabase
      .from('maintenance_logs')
      .select('id', { count: 'exact' })
      .eq('vehicle_id', vehicleId)
      .eq('status', 'done')

    const { data: pending } = await supabase
      .from('maintenance_logs')
      .select('id', { count: 'exact' })
      .eq('vehicle_id', vehicleId)
      .in('status', ['pending', 'in_progress'])

    return {
      completed: completed?.length || 0,
      pending: pending?.length || 0,
    }
  },
}
