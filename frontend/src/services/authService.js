import { http, setToken, clearSession } from './api'
import { load, save } from '../utils/storage'

// Authentification par JWT : le jeton est gardé dans le localStorage et envoyé à chaque requête
function storeSession({ token, user }) {
  setToken(token)
  save('user', user)
  return user
}

export const authService = {
  register: async ({ fullName, email, password }) =>
    storeSession(await http('/auth/register', { method: 'POST', body: { fullName, email, password } })),

  login: async ({ email, password }) => storeSession(await http('/auth/login', { method: 'POST', body: { email, password } })),

  logout: async () => clearSession(),

  // Utilisateur gardé en cache pour afficher l'en-tête immédiatement au chargement
  getCurrentUser: () => load('user', null),

  // Vérifie le jeton auprès du serveur et rafraîchit le rôle
  me: async () => {
    const user = await http('/auth/me')
    save('user', user)
    return user
  },

  updateProfile: async (data) => {
    const user = await http('/users/me', { method: 'PUT', body: data })
    save('user', user)
    return user
  },
}
