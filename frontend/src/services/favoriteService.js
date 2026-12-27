import { http } from './api'

export const favoriteService = {
  getExams: () => http('/users/me/favorites'),
  getCodes: async () => (await http('/users/me/favorites')).map((e) => e.code),
  add: (code) => http(`/users/me/favorites/${encodeURIComponent(code)}`, { method: 'POST' }),
  remove: (code) => http(`/users/me/favorites/${encodeURIComponent(code)}`, { method: 'DELETE' }),
}
