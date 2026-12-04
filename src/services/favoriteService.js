import { load, save } from '../utils/storage'
import { fakeRequest } from './api'
import { exams } from '../data/exams'
import { vendors } from '../data/vendors'

// Favoris : { [userId]: ['AZ-900', ...] }
const all = () => load('favorites', {})

export const favoriteService = {
  getCodes(userId) {
    return all()[userId] ?? []
  },

  getExams(userId) {
    const codes = all()[userId] ?? []
    return fakeRequest(
      codes
        .map((code) => exams.find((e) => e.code === code))
        .filter(Boolean)
        .map((e) => ({ ...e, vendor: vendors.find((v) => v.id === e.vendorId) })),
    )
  },

  toggle(userId, code) {
    const map = all()
    const list = map[userId] ?? []
    const next = list.includes(code) ? list.filter((c) => c !== code) : [...list, code]
    save('favorites', { ...map, [userId]: next })
    return fakeRequest(next, 50)
  },
}
