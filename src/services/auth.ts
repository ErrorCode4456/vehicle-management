import { supabase } from './supabase'
import { User, AuthUser } from '../types'

export const authService = {
  // ลงชื่อเข้า
  async signIn(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      throw new Error(error.message)
    }

    // Verify email exists in auth.users
    if (!data.user || !data.user.email) {
      throw new Error('Invalid credentials')
    }

    return data
  },

  // ลงชื่อออก
  async signOut() {
    const { error } = await supabase.auth.signOut()
    if (error) {
      throw new Error(error.message)
    }
  },

  // ดึงผู้ใช้ปัจจุบัน
  async getCurrentUser(): Promise<AuthUser | null> {
    const { data, error } = await supabase.auth.getUser()
    
    if (error || !data.user) {
      return null
    }

    // Try to get role from profiles table first
    const profile = await this.getUserProfile(data.user.id)
    const role = (profile?.role || 'technician') as 'admin' | 'technician'

    return {
      id: data.user.id,
      email: data.user.email || '',
      user_metadata: { role },
    }
  },

  // ดึง user profile พร้อม role
  async getUserProfile(userId: string): Promise<User | null> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()

    if (error || !data) {
      return null
    }

    return data as User
  },

  // ตั้งค่า password recovery
  async resetPasswordEmail(email: string) {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset-password`,
    })

    if (error) {
      throw new Error(error.message)
    }
  },

  // อัปเดต password
  async updatePassword(newPassword: string) {
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    })

    if (error) {
      throw new Error(error.message)
    }
  },

  // ตรวจสอบ session
  async getSession() {
    const { data, error } = await supabase.auth.getSession()
    if (error) {
      return null
    }
    return data.session
  },

  // Subscribe to auth changes
  onAuthStateChange(callback: (user: AuthUser | null) => void) {
    return supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        const profile = await this.getUserProfile(session.user.id)
        callback({
          id: session.user.id,
          email: session.user.email || '',
          user_metadata: {
            role: profile?.role || 'technician',
          },
        })
      } else {
        callback(null)
      }
    })
  },
}
