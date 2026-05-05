'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import api from '@/lib/api'

// ─── Types ────────────────────────────────────────────────────────────────────

interface AuthUser {
  id?: number
  EmployeeID?: number
  PatientID?: number
  EmployeeName?: string
  PatientName?: string
  Role?: string
  Email?: string
  Username?: string
  DepartmentID?: number
  AdmissionStatus?: string
  [key: string]: unknown
}

interface AuthContextValue {
  user: AuthUser | null
  userType: 'employee' | 'patient' | null
  token: string | null
  isLoading: boolean
  login: (username: string, password: string) => Promise<void>
  logout: () => void
}

// ─── Context ──────────────────────────────────────────────────────────────────

const AuthContext = createContext<AuthContextValue | null>(null)

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [user, setUser] = useState<AuthUser | null>(null)
  const [userType, setUserType] = useState<'employee' | 'patient' | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Rehydrate from localStorage on mount
  useEffect(() => {
    try {
      const storedToken = localStorage.getItem('nebula_token')
      const storedUser = localStorage.getItem('nebula_user')
      const storedType = localStorage.getItem('nebula_userType') as 'employee' | 'patient' | null

      if (storedToken && storedUser && storedType) {
        setToken(storedToken)
        setUser(JSON.parse(storedUser))
        setUserType(storedType)
      }
    } catch {
      localStorage.removeItem('nebula_token')
      localStorage.removeItem('nebula_user')
      localStorage.removeItem('nebula_userType')
    } finally {
      setIsLoading(false)
    }
  }, [])

  const login = async (username: string, password: string) => {
    const data = await api.auth.login(username, password)

    // Safely extract the role and force it to lowercase
    const safeUserType = String(
      data.userType || data.user?.role || data.user?.Role || ""
    ).toLowerCase()

    localStorage.setItem('nebula_token', data.token)
    localStorage.setItem('nebula_user', JSON.stringify(data.user))
    localStorage.setItem('nebula_userType', safeUserType)

    setToken(data.token)
    setUser(data.user as AuthUser)
    setUserType(safeUserType as 'employee' | 'patient')

    // Route based on the bulletproof user type
    if (safeUserType === 'patient') {
      router.push('/patient-dashboard')
    } else {
      router.push('/dashboard')
    }
  }

  const logout = () => {
    localStorage.removeItem('nebula_token')
    localStorage.removeItem('nebula_user')
    localStorage.removeItem('nebula_userType')

    setToken(null)
    setUser(null)
    setUserType(null)

    router.push('/login')
  }

  return (
    <AuthContext.Provider value={{ user, userType, token, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>')
  }
  return ctx
}