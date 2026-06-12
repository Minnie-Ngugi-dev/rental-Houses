import api from './api.js'
export const reviewService = {
  getReviews: (targetType, targetId, params) => api.get(`/reviews/${targetType}/${targetId}`, { params }),
  createReview: (targetType, targetId, data) => api.post(`/reviews/${targetType}/${targetId}`, data),
  respondToReview: (reviewId, body) => api.post(`/reviews/${reviewId}/respond`, { body }),
}
