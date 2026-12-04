import { createContext, useContext, useState } from 'react'
import { authService } from '../services/authService'
import { favoriteService } from '../services/favoriteService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getCurrentUser())
  const [favorites, setFavorites] = useState(() => (user ? favoriteService.getCodes(user.id) : []))

  const login = async (credentials) => {
    const u = await authService.login(credentials)
    setUser(u)
    setFavorites(favoriteService.getCodes(u.id))
    return u
  }

  const register = async (data) => {
    const u = await authService.register(data)
    setUser(u)
    setFavorites([])
    return u
  }

  const logout = async () => {
    await authService.logout()
    setUser(null)
    setFavorites([])
  }

  const updateProfile = async (data) => {
    const u = await authService.updateProfile(user.id, data)
    setUser(u)
    return u
  }

  const toggleFavorite = async (code) => {
    if (!user) return
    setFavorites(await favoriteService.toggle(user.id, code))
  }

  const value = { user, favorites, login, register, logout, updateProfile, toggleFavorite }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth doit être utilisé dans <AuthProvider>')
  return ctx
}
