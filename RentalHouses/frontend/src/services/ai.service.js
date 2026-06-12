import api from './api.js'
export const aiService = {
  naturalLanguageSearch:  (data)         => api.post('/ai/search', data),
  generateDescription:    (data)         => api.post('/ai/generate-description', data),
  matchProperties:        (data)         => api.post('/ai/match-properties', data),
  getRecommendations:     (params)       => api.get('/ai/recommendations', { params }),
  getPriceInsights:       (town, type)   => api.get(`/ai/price-insights/${encodeURIComponent(town)}/${type}`),
  analyzeScam:            (id)           => api.post(`/ai/analyze-scam/${id}`),
}
