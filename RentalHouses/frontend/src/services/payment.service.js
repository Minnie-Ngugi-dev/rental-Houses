import api from './api.js'
export const paymentService = {
  initiateMpesa:     (data)      => api.post('/payments/mpesa/stk-push', data),
  checkStatus:       (checkoutId)=> api.get(`/payments/mpesa/status/${checkoutId}`),
  getMyPayments:     (params)    => api.get('/payments/my-payments', { params }),
  createSubscription:(data)      => api.post('/payments/subscriptions', data),
  getSubscription:   ()          => api.get('/payments/subscription'),
}
