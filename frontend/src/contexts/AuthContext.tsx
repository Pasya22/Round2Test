import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { authService } from '../services/auth.service'
import { socketService } from '../services/socket.service'

interface User {
  id: string
  username: string
}

interface AuthContextType {
  user: User | null
  isLoading: boolean
  login: (username: string, password: string) => Promise<void>
  register: (username: string, password: string) => Promise<void>
  logout: () => void
  checkAuth: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Function untuk check auth status
  const checkAuth = useCallback(async () => {
    const token = localStorage.getItem('token')
    if (!token) {
      setUser(null)
      setIsLoading(false)
      socketService.disconnect()
      return
    }

    try {
      const userData = await authService.getProfile()
      setUser(userData)
      console.log('Auth check successful, user:', userData.username)
    } catch (error) {
      console.error('Auth check failed:', error)
      localStorage.removeItem('token')
      setUser(null)
      socketService.disconnect()
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Check auth on mount
  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  const login = async (username: string, password: string) => {
    setIsLoading(true)
    try {
      const { user, access_token } = await authService.login(username, password)
      localStorage.setItem('token', access_token)
      setUser(user)
      console.log('Login successful, token stored')
    } catch (error: any) {
      console.error('Login failed:', error.message)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const register = async (username: string, password: string) => {
    setIsLoading(true)
    try {
      const { user, access_token } = await authService.register(username, password)
      localStorage.setItem('access_token', access_token)
      setUser(user)
      console.log('Registration successful, token stored')
    } catch (error: any) {
      console.error('Registration failed:', error.message)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const logout = () => {
    console.log('Logging out...')
    localStorage.removeItem('token')
    setUser(null)
    socketService.disconnect()
    // Optional: redirect to login page
    window.location.href = '/auth'
  }

  return (
    <AuthContext.Provider value={{ 
      user, 
      isLoading, 
      login, 
      register, 
      logout,
      checkAuth 
    }}>
      {children}
    </AuthContext.Provider>
  )
}