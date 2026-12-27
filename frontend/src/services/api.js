// Client HTTP vers l'API Spring Boot.
// L'adresse se règle dans .env : VITE_API_URL=http://localhost:8080/api
import i18n from '../i18n'
import fr from '../i18n/locales/fr.json'
import { load, save, remove } from '../utils/storage'

export const API_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api').replace(/\/$/, '')

export const getToken = () => load('token', null)
export const setToken = (token) => save('token', token)
export const clearSession = () => {
  remove('token')
  remove('user')
}

// Le serveur répond en français : on retrouve la clé de traduction du message pour l'afficher dans la langue choisie
const serverKeys = Object.fromEntries(Object.entries(fr.errors.server).map(([key, text]) => [text, key]))
export function translateServerMessage(message) {
  const key = serverKeys[message]
  return key ? i18n.t(`errors.server.${key}`) : message
}

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.status = status
  }
}

export async function http(path, { method = 'GET', body } = {}) {
  const headers = { Accept: 'application/json', 'Accept-Language': i18n.resolvedLanguage ?? 'fr' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`

  let res
  try {
    res = await fetch(API_URL + path, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined })
  } catch {
    throw new ApiError(i18n.t('errors.network'), 0)
  }

  // Jeton expiré ou compte supprimé : on déconnecte l'utilisateur
  if (res.status === 401 && token) {
    clearSession()
    window.dispatchEvent(new Event('certiprep:logout'))
  }

  if (res.status === 204) return null
  const data = await res.json().catch(() => null)
  if (!res.ok) {
    throw new ApiError(data?.message ? translateServerMessage(data.message) : i18n.t('errors.status', { status: res.status }), res.status)
  }
  return data
}
