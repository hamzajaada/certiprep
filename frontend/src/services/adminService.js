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

  getQuestionBotStatus: () => http('/admin/question-bot/status'),
  generateQuestions: (data) => http('/admin/question-bot/generate', { method: 'POST', body: data }),
  getQuestionDrafts: (examCode) => http(`/admin/question-bot/drafts?exam=${enc(examCode)}`),
  publishDraft: (id) => http(`/admin/question-bot/drafts/${id}/publish`, { method: 'POST' }),
  deleteDraft: (id) => http(`/admin/question-bot/drafts/${id}`, { method: 'DELETE' }),

  getAgentStatus: () => http('/admin/agent'),
  getConversations: () => http('/admin/agent/conversations'),
  getConversation: (id) => http(`/admin/agent/conversations/${id}`),
  deleteConversation: (id) => http(`/admin/agent/conversations/${id}`, { method: 'DELETE' }),
  sendToAgent: (conversationId, task) => http('/admin/agent/messages', { method: 'POST', body: { conversationId, task } }),
  applyChanges: (id) => http(`/admin/agent/messages/${id}/apply`, { method: 'POST' }),
  undoChanges: (id) => http(`/admin/agent/messages/${id}/undo`, { method: 'POST' }),

  getUsers: () => http('/admin/users'),
  changeRole: (id, role) => http(`/admin/users/${id}/role`, { method: 'PUT', body: { role } }),
  deleteUser: (id) => http(`/admin/users/${id}`, { method: 'DELETE' }),
}
