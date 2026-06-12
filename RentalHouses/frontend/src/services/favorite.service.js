import api from './api.js'
export const favoriteService = {
  getFavorites: (params) => api.get('/favorites', { params }),
  addFavorite: (propertyId, notes) => api.post(`/favorites/${propertyId}`, { notes }),
  removeFavorite: (propertyId) => api.delete(`/favorites/${propertyId}`),
  checkFavorite: (propertyId) => api.get(`/favorites/check/${propertyId}`),
}
