import api from './api.js'
export const adminService = {
  getDashboard: () => api.get('/admin/dashboard'),
  getUsers: (params) => api.get('/admin/users', { params }),
  suspendUser: (id, reason) => api.patch(`/admin/users/${id}/suspend`, { reason }),
  unsuspendUser: (id) => api.patch(`/admin/users/${id}/unsuspend`),
  getPendingListings: (params) => api.get('/admin/properties/pending', { params }),
  moderateListing: (id, status, notes) => api.patch(`/admin/properties/${id}/moderate`, { status, notes }),
  getVerifications: (params) => api.get('/admin/verifications', { params }),
  reviewVerification: (id, status, notes) => api.patch(`/admin/verifications/${id}/review`, { status, notes }),
  getReports: (params) => api.get('/admin/reports', { params }),
  resolveReport: (id, resolution) => api.patch(`/admin/reports/${id}/resolve`, { resolution }),
}
