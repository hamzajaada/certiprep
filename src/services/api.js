// Client HTTP vers l'API Spring Boot.
// L'adresse se règle dans .env : VITE_API_URL=http://localhost:8080/api
import { load, save, remove } from '../utils/storage'

export const API_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api').replace(/\/$/, '')

export const getToken = () => load('token', null)
export const setToken = (token) => save('token', token)
export const clearSession = () => {
  remove('token')
  remove('user')
}

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.status = status
  }
}

export async function http(path, { method = 'GET', body } = {}) {
  const headers = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`

  let res
  try {
    res = await fetch(API_URL + path, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined })
  } catch {
    throw new ApiError("Impossible de joindre le serveur. Vérifiez que le backend Spring Boot est démarré.", 0)
  }

  // Jeton expiré ou compte supprimé : on déconnecte l'utilisateur
  if (res.status === 401 && token) {
    clearSession()
    window.dispatchEvent(new Event('certiprep:logout'))
  }

  if (res.status === 204) return null
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new ApiError(data?.message ?? `Erreur ${res.status}`, res.status)
  return data
}
