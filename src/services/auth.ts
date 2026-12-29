import { supabase } from './supabase'
import { User, AuthUser } from '../types'

export const authService = {
  // สร้าง user ด้วย service role (backend)
  async createUserWithServiceRole(email: string, password: string, fullName: string, role: 'admin' | 'technician', phone?: string) {
    try {
      const supabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL
      const adminKey = (import.meta as any).env.VITE_SUPABASE_ADMIN_KEY

      if (!supabaseUrl || !adminKey) {
        throw new Error('Supabase admin key not configured')
      }

      // สร้าง user ใหม่
      const response = await fetch(
        `${supabaseUrl}/auth/v1/admin/users`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${adminKey}`,
          },
          body: JSON.stringify({
            email,
            password,
            user_metadata: {
              full_name: fullName,
            },
            email_confirm: true,
          }),
        }
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || `HTTP ${response.status}`)
      }

      const data = await response.json()
      const userId = data.user.id

      // สร้าง profile
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: userId,
          email,
          full_name: fullName,
          role,
          phone: phone || null,
        })

      if (profileError) throw profileError

      return { success: true, userId, email }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error'
      console.error('createUserWithServiceRole error:', err)
      throw new Error(message)
    }
  },

  // ลงชื่อเข้า
  async signIn(email: string, password: string) {
    try {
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

      // Ensure profile exists
      const profile = await this.getUserProfile(data.user.id)
      if (!profile) {
        console.warn('Profile not found for user:', data.user.id)
        // Don't fail - user is authenticated, we'll default to technician role
      }

      return data
    } catch (err) {
      const message = err instanceof Error ? err.message : 'ไม่สามารถเข้าสู่ระบบ'
      throw new Error(message)
    }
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
    try {
      const { data, error } = await supabase.auth.getUser()
      
      if (error || !data.user) {
        return null
      }

      // Try to get role from profiles table first
      let profile: User | null = null
      try {
        profile = await this.getUserProfile(data.user.id)
      } catch (profileErr) {
        console.warn('Could not fetch profile:', profileErr)
      }
      
      const role = (profile?.role || 'technician') as 'admin' | 'technician'

      return {
        id: data.user.id,
        email: data.user.email || '',
        user_metadata: { role },
      }
    } catch (err) {
      console.error('Error getting current user:', err)
      return null
    }
  },

  // ดึง user profile พร้อม role
  async getUserProfile(userId: string): Promise<User | null> {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()

      if (error) {
        console.warn('Profile query error:', error)
        return null
      }

      if (!data) {
        return null
      }

      return data as User
    } catch (err) {
      console.error('Exception in getUserProfile:', err)
      return null
    }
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
        try {
          const profile = await this.getUserProfile(session.user.id)
          callback({
            id: session.user.id,
            email: session.user.email || '',
            user_metadata: {
              role: profile?.role || 'technician',
            },
          })
        } catch (err) {
          console.warn('Error in onAuthStateChange:', err)
          // Still set user even if profile fetch fails
          callback({
            id: session.user.id,
            email: session.user.email || '',
            user_metadata: {
              role: 'technician',
            },
          })
        }
      } else {
        callback(null)
      }
    })
  },
}
