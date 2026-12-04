import { load, save } from '../utils/storage'
import { fakeRequest, uid } from './api'
import { exams } from '../data/exams'

// Tentatives (Attempt) stockées dans le localStorage, par utilisateur
const all = () => load('attempts', [])

export const attemptService = {
  save(attempt) {
    const record = { id: uid('att'), ...attempt }
    save('attempts', [record, ...all()])
    return fakeRequest(record)
  },

  getById(id) {
    return fakeRequest(all().find((a) => a.id === id) ?? null)
  },

  getByUser(userId) {
    const list = all()
      .filter((a) => a.userId === userId)
      .map((a) => ({ ...a, examTitle: exams.find((e) => e.code === a.examCode)?.title ?? a.examCode }))
    return fakeRequest(list)
  },

  // BF11 : statistiques du tableau de bord
  getStats(userId) {
    const list = all().filter((a) => a.userId === userId)
    const count = list.length
    const average = count ? Math.round(list.reduce((s, a) => s + a.score, 0) / count) : 0
    const best = count ? Math.max(...list.map((a) => a.score)) : 0
    const passRate = count ? Math.round((list.filter((a) => a.passed).length / count) * 100) : 0
    const timeSpent = list.reduce((s, a) => s + (a.timeSpentSec ?? 0), 0)
    const examsTried = new Set(list.map((a) => a.examCode)).size
    return fakeRequest({ count, average, best, passRate, timeSpent, examsTried })
  },
}
