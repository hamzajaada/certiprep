import { vendors } from '../data/vendors'
import { certifications } from '../data/certifications'
import { exams } from '../data/exams'
import { getQuestionsByExam } from '../data/questions'
import { fakeRequest } from './api'

// Ajoute le nombre de questions à chaque examen
const withCount = (exam) => ({ ...exam, questionCount: getQuestionsByExam(exam.code).length })

export const catalogService = {
  getVendors() {
    const data = vendors.map((v) => ({
      ...v,
      certificationCount: certifications.filter((c) => c.vendorId === v.id).length,
      examCount: exams.filter((e) => e.vendorId === v.id).length,
    }))
    return fakeRequest(data)
  },

  getVendor(vendorId) {
    const vendor = vendors.find((v) => v.id === vendorId)
    if (!vendor) return fakeRequest(null)
    return fakeRequest({
      ...vendor,
      certifications: certifications.filter((c) => c.vendorId === vendorId),
      exams: exams.filter((e) => e.vendorId === vendorId).map(withCount),
    })
  },

  getCertification(certId) {
    const cert = certifications.find((c) => c.id === certId)
    if (!cert) return fakeRequest(null)
    return fakeRequest({
      ...cert,
      vendor: vendors.find((v) => v.id === cert.vendorId),
      exams: cert.examCodes.map((code) => exams.find((e) => e.code === code)).filter(Boolean).map(withCount),
    })
  },

  getCertificationsByExam(code) {
    return fakeRequest(certifications.filter((c) => c.examCodes.includes(code)))
  },

  getExam(code) {
    const exam = exams.find((e) => e.code.toLowerCase() === String(code).toLowerCase())
    if (!exam) return fakeRequest(null)
    return fakeRequest({
      ...withCount(exam),
      vendor: vendors.find((v) => v.id === exam.vendorId),
      certifications: certifications.filter((c) => c.examCodes.includes(exam.code)),
    })
  },

  getQuestions(code) {
    return fakeRequest(getQuestionsByExam(code))
  },

  getPopularExams() {
    return fakeRequest(
      exams
        .filter((e) => e.popular)
        .map((e) => ({ ...withCount(e), vendor: vendors.find((v) => v.id === e.vendorId) })),
    )
  },

  getStats() {
    const questionTotal = exams.reduce((sum, e) => sum + getQuestionsByExam(e.code).length, 0)
    return fakeRequest({
      vendors: vendors.length,
      certifications: certifications.length,
      exams: exams.length,
      questions: questionTotal,
    })
  },

  // BF06 : recherche par code ou mot du titre
  search(term) {
    const t = term.trim().toLowerCase()
    if (!t) return fakeRequest({ exams: [], certifications: [] })
    return fakeRequest({
      exams: exams
        .filter((e) => e.code.toLowerCase().includes(t) || e.title.toLowerCase().includes(t))
        .map((e) => ({ ...withCount(e), vendor: vendors.find((v) => v.id === e.vendorId) })),
      certifications: certifications
        .filter((c) => c.name.toLowerCase().includes(t))
        .map((c) => ({ ...c, vendor: vendors.find((v) => v.id === c.vendorId) })),
    })
  },
}
