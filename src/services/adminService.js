import { http } from './api'

const enc = encodeURIComponent

// Routes /api/admin/** (rôle ADMIN obligatoire côté serveur)
export const adminService = {
  getStats: () => http('/admin/stats'),

  createVendor: (data) => http('/admin/vendors', { method: 'POST', body: data }),
  updateVendor: (id, data) => http(`/admin/vendors/${enc(id)}`, { method: 'PUT', body: data }),
  deleteVendor: (id) => http(`/admin/vendors/${enc(id)}`, { method: 'DELETE' }),

  createCertification: (data) => http('/admin/certifications', { method: 'POST', body: data }),
  updateCertification: (id, data) => http(`/admin/certifications/${enc(id)}`, { method: 'PUT', body: data }),
  deleteCertification: (id) => http(`/admin/certifications/${enc(id)}`, { method: 'DELETE' }),

  createExam: (data) => http('/admin/exams', { method: 'POST', body: data }),
  updateExam: (code, data) => http(`/admin/exams/${enc(code)}`, { method: 'PUT', body: data }),
  deleteExam: (code) => http(`/admin/exams/${enc(code)}`, { method: 'DELETE' }),

  getQuestions: (examCode) => http(`/admin/questions?exam=${enc(examCode)}`),
  createQuestion: (data) => http('/admin/questions', { method: 'POST', body: data }),
  updateQuestion: (id, data) => http(`/admin/questions/${id}`, { method: 'PUT', body: data }),
  deleteQuestion: (id) => http(`/admin/questions/${id}`, { method: 'DELETE' }),

  getUsers: () => http('/admin/users'),
  changeRole: (id, role) => http(`/admin/users/${id}/role`, { method: 'PUT', body: { role } }),
  deleteUser: (id) => http(`/admin/users/${id}`, { method: 'DELETE' }),
}
