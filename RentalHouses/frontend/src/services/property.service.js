import api from './api.js'
export const propertyService = {
  getProperties: (params) => api.get('/properties', { params }),
  getProperty: (id) => api.get(`/properties/${id}`),
  createProperty: (data) => api.post('/properties', data),
  updateProperty: (id, data) => api.put(`/properties/${id}`, data),
  deleteProperty: (id) => api.delete(`/properties/${id}`),
  updateStatus: (id, status) => api.patch(`/properties/${id}/status`, { status }),
  getMyListings: (params) => api.get('/properties/my-listings', { params }),
  reportProperty: (id, data) => api.post(`/properties/${id}/report`, data),
}
