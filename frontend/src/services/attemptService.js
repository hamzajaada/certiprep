import { http } from './api'

// Tentatives : la correction et le score sont calculés par le serveur
export const attemptService = {
  save: (payload) => http('/attempts', { method: 'POST', body: payload }),
  getById: (id) => http(`/attempts/${id}`),
  getByUser: () => http('/attempts'),
  getStats: () => http('/attempts/stats'),
}
