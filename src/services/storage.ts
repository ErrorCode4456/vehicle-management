import { supabase } from './supabase'

export const storageService = {
  // อัปโหลดรูปภาพไปยัง Supabase Storage
  async uploadAttachment(file: File, maintenanceId: string): Promise<{ url: string | null; error: string | null }> {
    try {
      // สร้างชื่อไฟล์ที่ไม่ซ้ำกัน
      const fileExt = file.name.split('.').pop()
      const fileName = `${maintenanceId}_${Date.now()}.${fileExt}`
      const filePath = `maintenance/${fileName}`

      // อัปโหลดไฟล์
      const { error } = await supabase.storage
        .from('maintenance-attachments')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false,
        })

      if (error) {
        return {
          url: null,
          error: error.message,
        }
      }

      // ดึง public URL
      const { data: publicData } = supabase.storage
        .from('maintenance-attachments')
        .getPublicUrl(filePath)

      return {
        url: publicData?.publicUrl || null,
        error: null,
      }
    } catch (err) {
      return {
        url: null,
        error: err instanceof Error ? err.message : 'Error uploading file',
      }
    }
  },

  // ลบรูปภาพ
  async deleteAttachment(filePath: string): Promise<{ success: boolean; error: string | null }> {
    try {
      const { error } = await supabase.storage
        .from('maintenance-attachments')
        .remove([filePath])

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
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Error deleting file',
      }
    }
  },
}
