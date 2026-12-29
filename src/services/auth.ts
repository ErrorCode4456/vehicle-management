import { supabase } from './supabase'
import { User, AuthUser } from '../types'

export const authService = {
  async createUserDirect(email: string, password: string, fullName: string, role: 'admin' | 'technician', phone?: string) {
    try {
      // Get current admin session BEFORE signUp
      const { data: currentSession } = await supabase.auth.getSession()
      const adminToken = currentSession?.session?.access_token
      const adminRefresh = currentSession?.session?.refresh_token

      // signUp 
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: undefined,
          data: {
            full_name: fullName,
            role: role,
          },
        },
      })

      if (error) throw error
      if (!data.user) throw new Error('User creation failed')

      // Wait เพื่อให้ user สร้างสำเร็จ
      await new Promise(resolve => setTimeout(resolve, 1000))

      // สร้าง profile พร้อม role
      const { error: profileError } = await supabase
        .from('profiles')
        .upsert(
          {
            id: data.user.id,
            email: email.toLowerCase(),
            full_name: fullName,
            role: role,
            phone: phone || null,
          },
          {
            onConflict: 'id',
          }
        )

      if (profileError) {
        console.error('Profile upsert error:', profileError)
        throw new Error(`Profile error: ${profileError.message}`)
      }

      // ✅ Restore admin session
      if (adminToken && adminRefresh) {
        const { error: setErr } = await supabase.auth.setSession({
          access_token: adminToken,
          refresh_token: adminRefresh,
        })
        if (setErr) {
          console.error('Failed to restore admin session:', setErr)
        } else {
          console.log('✅ Admin session restored, refreshing context...')
          // ⏳ Wait พอให้ session update ใน browser
          await new Promise(resolve => setTimeout(resolve, 300))
        }
      } else {
        console.warn('No admin token to restore')
      }

      return { success: true, userId: data.user.id, email }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error'
      console.error('createUserDirect error:', err)
      throw new Error(message)
    }
  },

  // Refresh current user from session
  async refreshCurrentUser(): Promise<AuthUser | null> {
    try {
      const { data, error } = await supabase.auth.getSession()
      
      if (error || !data.session) {
        return null
      }

      const user = data.session.user
      
      // ดึง profile ใหม่
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()
      
      const role = (profileData?.role || 'technician') as 'admin' | 'technician'

      return {
        id: user.id,
        email: user.email || '',
        user_metadata: { role },
      }
    } catch (err) {
      return null
    }
  },

  // Get current session
  async getCurrentSession() {
    const { data, error } = await supabase.auth.getSession()
    if (error) return null
    return data.session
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
