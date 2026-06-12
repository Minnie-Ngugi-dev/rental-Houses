import api from './api.js'
export const chatService = {
  getConversations: ()           => api.get('/conversations'),
  getOrCreate: (data)            => api.post('/conversations', data),
  getMessages: (id, params)      => api.get(`/conversations/${id}/messages`, { params }),
  sendMessage: (id, data)        => api.post(`/conversations/${id}/messages`, data),
  deleteMessage: (msgId)         => api.delete(`/conversations/messages/${msgId}`),
}
