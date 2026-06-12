import api from './api.js'
export const requestService = {
  getRequests: (params) => api.get('/requests', { params }),
  getMyRequests: (params) => api.get('/requests/my-requests', { params }),
  getRequest: (id) => api.get(`/requests/${id}`),
  createRequest: (data) => api.post('/requests', data),
  respondToRequest: (id, data) => api.post(`/requests/${id}/respond`, data),
  updateStatus: (id, status) => api.patch(`/requests/${id}/status`, { status }),
}
