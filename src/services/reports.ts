import { supabase } from './supabase'

export interface SubmittedReport {
  id?: string
  maintenance_id: string
  vehicle: string
  plate_no: string
  brand: string
  model: string
  description: string
  status: string
  cost: number
  mileage: number
  date_in: string
  date_out: string
  technician_name: string
  organization_name: string
  attachment_urls: string[]
  created_at?: string
}

export const reportsService = {
  // ส่งรายงาน (create)
  async submitReport(report: SubmittedReport) {
    try {
      console.log('Submitting report:', report)
      
      const { data, error } = await supabase
        .from('submitted_reports')
        .insert([
          {
            maintenance_id: report.maintenance_id,
            vehicle: report.vehicle,
            plate_no: report.plate_no,
            brand: report.brand,
            model: report.model,
            description: report.description,
            status: report.status,
            cost: report.cost,
            mileage: report.mileage,
            date_in: report.date_in,
            date_out: report.date_out,
            technician_name: report.technician_name,
            organization_name: report.organization_name,
            attachment_urls: report.attachment_urls,
          },
        ])
        .select()

      if (error) {
        console.error('Supabase insert error:', error)
        throw new Error(`${error.message} (${error.code})`)
      }
      
      console.log('Report submitted successfully:', data)
      return { success: true, data }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error'
      console.error('Submit report error:', message)
      return { success: false, error: message }
    }
  },

  // ดึงรายงานทั้งหมด
  async getAllReports() {
    try {
      const { data, error } = await supabase
        .from('submitted_reports')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      return { success: true, data: data as SubmittedReport[] }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error'
      console.error('Get reports error:', err)
      return { success: false, error: message, data: [] }
    }
  },

  // ลบรายงาน
  async deleteReport(reportId: string) {
    try {
      const { error } = await supabase
        .from('submitted_reports')
        .delete()
        .eq('id', reportId)

      if (error) throw error
      return { success: true }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error'
      console.error('Delete report error:', err)
      return { success: false, error: message }
    }
  },

  // ลบหลายรายงาน
  async deleteMultipleReports(reportIds: string[]) {
    try {
      const { error } = await supabase
        .from('submitted_reports')
        .delete()
        .in('id', reportIds)

      if (error) throw error
      return { success: true }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error'
      console.error('Delete multiple reports error:', err)
      return { success: false, error: message }
    }
  },
}
