import React, { createContext, useContext, useEffect, useState } from 'react'
import { AuthUser } from '../types'
import { authService } from '../services/auth'

interface AuthContextType {
  user: AuthUser | null
  loading: boolean
  error: string | null
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
  refreshUser: () => Promise<void>
  isAuthenticated: boolean
  isAdmin: boolean
  isTechnician: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // ตรวจสอบ user ตอน mount
  useEffect(() => {
    const checkUser = async () => {
      try {
        const currentUser = await authService.getCurrentUser()
        console.log('Current User:', currentUser) // Debug log
        setUser(currentUser)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error checking auth')
      } finally {
        setLoading(false)
      }
    }

    checkUser()

    // Subscribe to auth changes
    const { data } = authService.onAuthStateChange((updatedUser) => {
      console.log('Updated User:', updatedUser) // Debug log
      setUser(updatedUser)
      setError(null)
    })

    return () => {
      data?.subscription?.unsubscribe()
    }
  }, [])

  const signIn = async (email: string, password: string) => {
    try {
      setError(null)
      await authService.signIn(email, password)
      const currentUser = await authService.getCurrentUser()
      setUser(currentUser)
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Login failed'
      setError(errorMsg)
      throw err
    }
  }

  const signOut = async () => {
    try {
      setError(null)
      await authService.signOut()
      setUser(null)
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Logout failed'
      setError(errorMsg)
      throw err
    }
  }

  const refreshUser = async () => {
    try {
      const currentUser = await authService.getCurrentUser()
      console.log('Refreshed User:', currentUser) // Debug log
      setUser(currentUser)
    } catch (err) {
      console.error('Error refreshing user:', err)
    }
  }

  const value: AuthContextType = {
    user,
    loading,
    error,
    signIn,
    signOut,
    refreshUser,
    isAuthenticated: !!user,
    isAdmin: user?.user_metadata?.role === 'admin',
    isTechnician: user?.user_metadata?.role === 'technician',
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
