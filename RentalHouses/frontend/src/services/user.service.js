import api from './api.js'
export const userService = {
  getPublicProfile: (id) => api.get(`/users/${id}`),
  updateProfile: (data) => api.put('/users/profile', data),
  changePassword: (data) => api.patch('/users/change-password', data),
  submitVerification: (data) => api.post('/users/agents/verification-request', data),
  getVerificationStatus: () => api.get('/users/agents/verification-status'),
}
