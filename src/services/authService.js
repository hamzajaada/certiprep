import { load, save, remove } from '../utils/storage'
import { fakeRequest, fakeError, uid } from './api'

// ⚠️ Authentification simulée pour le PFA : mots de passe stockés en clair
// dans le localStorage. À remplacer par une API (JWT + hash bcrypt) en production.

const DEMO_USER = {
  id: 'u_demo',
  fullName: 'Utilisateur Démo',
  email: 'demo@certiprep.ma',
  password: 'demo123',
  createdAt: '2026-11-01T09:00:00.000Z',
}

function getUsers() {
  const users = load('users', null)
  if (users) return users
  save('users', [DEMO_USER])
  return [DEMO_USER]
}

const publicUser = ({ password: _password, ...user }) => user

export const authService = {
  register({ fullName, email, password }) {
    const users = getUsers()
    const mail = email.trim().toLowerCase()
    if (!fullName.trim()) return fakeError('Le nom est obligatoire.')
    if (!/^\S+@\S+\.\S+$/.test(mail)) return fakeError('Adresse email invalide.')
    if (password.length < 6) return fakeError('Le mot de passe doit contenir au moins 6 caractères.')
    if (users.some((u) => u.email === mail)) return fakeError('Un compte existe déjà avec cet email.')

    const user = { id: uid('u'), fullName: fullName.trim(), email: mail, password, createdAt: new Date().toISOString() }
    save('users', [...users, user])
    save('session', user.id)
    return fakeRequest(publicUser(user))
  },

  login({ email, password }) {
    const user = getUsers().find((u) => u.email === email.trim().toLowerCase() && u.password === password)
    if (!user) return fakeError('Email ou mot de passe incorrect.')
    save('session', user.id)
    return fakeRequest(publicUser(user))
  },

  logout() {
    remove('session')
    return fakeRequest(true, 50)
  },

  getCurrentUser() {
    const id = load('session', null)
    const user = getUsers().find((u) => u.id === id)
    return user ? publicUser(user) : null
  },

  updateProfile(userId, { fullName, email, currentPassword, newPassword }) {
    const users = getUsers()
    const user = users.find((u) => u.id === userId)
    if (!user) return fakeError('Utilisateur introuvable.')
    const mail = email.trim().toLowerCase()
    if (!fullName.trim()) return fakeError('Le nom est obligatoire.')
    if (!/^\S+@\S+\.\S+$/.test(mail)) return fakeError('Adresse email invalide.')
    if (users.some((u) => u.email === mail && u.id !== userId)) return fakeError('Cet email est déjà utilisé.')

    const updated = { ...user, fullName: fullName.trim(), email: mail }
    if (newPassword) {
      if (currentPassword !== user.password) return fakeError('Le mot de passe actuel est incorrect.')
      if (newPassword.length < 6) return fakeError('Le nouveau mot de passe doit contenir au moins 6 caractères.')
      updated.password = newPassword
    }
    save('users', users.map((u) => (u.id === userId ? updated : u)))
    return fakeRequest(publicUser(updated))
  },
}
