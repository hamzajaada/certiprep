import { http } from './api'

// La liste des fournisseurs sert à chaque page (barre de navigation) : on la garde en cache 1 minute
let vendorsCache = null
let vendorsCacheTime = 0
const cachedVendors = () => {
  if (!vendorsCache || Date.now() - vendorsCacheTime > 60_000) {
    vendorsCacheTime = Date.now()
    vendorsCache = http('/vendors').catch((err) => {
      vendorsCache = null
      throw err
    })
  }
  return vendorsCache
}
export const clearCatalogCache = () => {
  vendorsCache = null
}

// Lecture du catalogue (routes publiques de l'API)
export const catalogService = {
  getVendors: () => cachedVendors(),
  getVendor: (vendorId) => http(`/vendors/${encodeURIComponent(vendorId)}`),
  getCertifications: () => http('/certifications'),
  getCertification: (certId) => http(`/certifications/${encodeURIComponent(certId)}`),
  getExams: () => http('/exams'),
  getExam: (code) => http(`/exams/${encodeURIComponent(code)}`),
  getQuestions: (code) => http(`/exams/${encodeURIComponent(code)}/questions`),
  getPopularExams: () => http('/exams/popular'),
  getStats: () => http('/stats'),
  search: (term) =>
    term.trim() ? http(`/search?q=${encodeURIComponent(term.trim())}`) : Promise.resolve({ exams: [], certifications: [] }),
}
