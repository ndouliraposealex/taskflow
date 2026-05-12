import { createContext, useContext, useState, ReactNode } from 'react'
import { User, AuthState } from '../types'

interface AuthContextType extends AuthState {
  login: (email: string, _password: string) => Promise<boolean>
  register: (name: string, email: string, _password: string) => Promise<boolean>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const DEMO_USER: User = {
  id: '1',
  name: 'Ibrahima Diallo',
  email: 'ibrahima@taskflow.sn',
  joinedAt: '2025-01-15T00:00:00Z',
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: false,
  })

  const login = async (email: string, _password: string): Promise<boolean> => {
    setState(s => ({ ...s, isLoading: true }))
    await new Promise(r => setTimeout(r, 900))
    if (email) {
      setState({ user: { ...DEMO_USER, email }, isAuthenticated: true, isLoading: false })
      return true
    }
    setState(s => ({ ...s, isLoading: false }))
    return false
  }

  const register = async (name: string, email: string, _password: string): Promise<boolean> => {
    setState(s => ({ ...s, isLoading: true }))
    await new Promise(r => setTimeout(r, 1000))
    setState({
      user: { id: crypto.randomUUID(), name, email, joinedAt: new Date().toISOString() },
      isAuthenticated: true,
      isLoading: false,
    })
    return true
  }

  const logout = () => setState({ user: null, isAuthenticated: false, isLoading: false })

  return (
    <AuthContext.Provider value={{ ...state, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
