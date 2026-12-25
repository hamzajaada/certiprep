import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { authService } from '../services/authService'
import { favoriteService } from '../services/favoriteService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getCurrentUser())
  const [favorites, setFavorites] = useState([])

  // Au chargement : vérifie le jeton et récupère les favoris
  useEffect(() => {
    if (!authService.getCurrentUser()) return
    authService
      .me()
      .then((u) => {
        setUser(u)
        return favoriteService.getCodes().then(setFavorites)
      })
      .catch(() => {})
  }, [])

  // Le client HTTP émet cet événement quand le serveur répond 401 (jeton expiré)
  useEffect(() => {
    const onLogout = () => {
      setUser(null)
      setFavorites([])
    }
    window.addEventListener('certiprep:logout', onLogout)
    return () => window.removeEventListener('certiprep:logout', onLogout)
  }, [])

  const login = async (credentials) => {
    const u = await authService.login(credentials)
    setUser(u)
    favoriteService.getCodes().then(setFavorites).catch(() => {})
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
    const u = await authService.updateProfile(data)
    setUser(u)
    return u
  }

  const toggleFavorite = useCallback(
    async (code) => {
      if (!user) return
      const next = favorites.includes(code) ? await favoriteService.remove(code) : await favoriteService.add(code)
      setFavorites(next)
    },
    [user, favorites],
  )

  const isAdmin = user?.role === 'ADMIN'
  const value = { user, isAdmin, favorites, login, register, logout, updateProfile, toggleFavorite }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth doit être utilisé dans <AuthProvider>')
  return ctx
}
