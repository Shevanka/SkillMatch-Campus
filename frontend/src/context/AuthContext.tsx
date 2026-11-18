import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api, getToken, setToken } from '../api/client'
import type { Me } from '../types'

interface AuthState {
  user: Me | null
  loading: boolean
  login: (email: string, password: string) => Promise<Me>
  register: (payload: { full_name: string; email: string; password: string; password_confirmation: string }) => Promise<Me>
  logout: () => Promise<void>
  setUser: (user: Me) => void
  refresh: () => Promise<void>
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Me | null>(null)
  const [loading, setLoading] = useState(() => getToken() !== null)

  const refresh = useCallback(async () => {
    if (!getToken()) {
      setUser(null)
      return
    }
    try {
      setUser(await api<Me>('/me'))
    } catch {
      setUser(null)
    }
  }, [])

  // Pulihkan sesi dari token tersimpan saat aplikasi dibuka.
  useEffect(() => {
    if (!getToken()) return
    api<Me>('/me')
      .then(setUser, () => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  const value = useMemo<AuthState>(
    () => ({
      user,
      loading,
      setUser,
      refresh,
      async login(email, password) {
        const res = await api<{ token: string; user: Me }>('/login', { method: 'POST', body: { email, password } })
        setToken(res.token)
        setUser(res.user)
        return res.user
      },
      async register(payload) {
        const res = await api<{ token: string; user: Me }>('/register', { method: 'POST', body: payload })
        setToken(res.token)
        setUser(res.user)
        return res.user
      },
      async logout() {
        try {
          await api('/logout', { method: 'POST' })
        } finally {
          setToken(null)
          setUser(null)
        }
      },
    }),
    [user, loading, refresh],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthState {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
