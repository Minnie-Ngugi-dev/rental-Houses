import { Router } from 'express'
import { initiateMpesaPayment, mpesaCallback, checkPaymentStatus, getMyPayments, createSubscription, getMySubscription, getAllPayments } from '../controllers/payment.controller.js'
import { protect, authorize } from '../middleware/auth.middleware.js'
import { mpesaLimiter } from '../middleware/rateLimiter.middleware.js'

const router = Router()
router.post('/mpesa/callback', mpesaCallback)               // No auth — Safaricom webhook
router.use(protect)
router.post('/mpesa/stk-push', mpesaLimiter, initiateMpesaPayment)
router.get('/mpesa/status/:checkoutId', checkPaymentStatus)
router.get('/my-payments', getMyPayments)
router.post('/subscriptions', createSubscription)
router.get('/subscription', getMySubscription)
router.get('/admin/all', authorize('admin'), getAllPayments)
export default router
