import { Payment, Subscription } from '../models/Payment.model.js'
import { initiateStkPush, handleMpesaCallback, queryMpesaStatus } from '../services/mpesa/mpesaService.js'
import { ApiError, ApiResponse, paginate, paginationMeta } from '../utils/ApiResponse.js'
import { sendUserNotification } from '../services/socket/socketService.js'
import { Notification } from '../models/index.js'
import { logger } from '../config/logger.js'

// POST /payments/mpesa/stk-push
export const initiateMpesaPayment = async (req, res) => {
  const { phone, amount, propertyId, type = 'deposit', description } = req.body

  if (!phone || !amount) throw new ApiError(400, 'Phone and amount are required')
  if (amount < 1) throw new ApiError(400, 'Amount must be at least KES 1')

  const result = await initiateStkPush({
    phone, amount, propertyId,
    reference: `NYUMBA-${Date.now()}`,
    description: description || 'Nyumba Property Payment',
    payerId: req.user._id,
    type,
  })

  res.status(201).json(new ApiResponse(201, result, 'Payment initiated. Check your phone for M-Pesa prompt.'))
}

// POST /payments/mpesa/callback (Safaricom webhook — no auth)
export const mpesaCallback = async (req, res) => {
  // Always respond 200 fast to Safaricom
  res.json({ ResultCode: 0, ResultDesc: 'Accepted' })

  try {
    const payment = await handleMpesaCallback(req.body)
    if (!payment) return

    if (payment.status === 'completed') {
      // Notify payer
      await Notification.create({
        recipient: payment.payer,
        type: 'system',
        title: '✅ Payment Successful',
        body: `Your payment of KES ${payment.amount.toLocaleString()} was received. M-Pesa receipt: ${payment.mpesa?.mpesaReceiptNumber}`,
      })
      sendUserNotification(payment.payer.toString(), {
        type: 'payment_completed',
        amount: payment.amount,
        receipt: payment.mpesa?.mpesaReceiptNumber,
      })
    } else if (payment.status === 'failed') {
      await Notification.create({
        recipient: payment.payer,
        type: 'system',
        title: '❌ Payment Failed',
        body: `Payment of KES ${payment.amount.toLocaleString()} failed. Reason: ${payment.failureReason}`,
      })
      sendUserNotification(payment.payer.toString(), {
        type: 'payment_failed',
        reason: payment.failureReason,
      })
    }
  } catch (err) {
    logger.error('Callback processing error:', err)
  }
}

// GET /payments/mpesa/status/:checkoutId
export const checkPaymentStatus = async (req, res) => {
  const payment = await Payment.findOne({
    'mpesa.checkoutRequestId': req.params.checkoutId,
    payer: req.user._id,
  })
  if (!payment) throw new ApiError(404, 'Payment not found')

  // If still pending after > 2 minutes, query Safaricom
  const age = (Date.now() - new Date(payment.createdAt)) / 1000
  if (payment.status === 'pending' && age > 120) {
    try {
      const result = await queryMpesaStatus(req.params.checkoutId)
      if (result.ResultCode === '0') {
        await Payment.findByIdAndUpdate(payment._id, { status: 'completed' })
      }
    } catch (err) {
      logger.warn('Status query failed:', err.message)
    }
  }

  res.json(new ApiResponse(200, { payment }))
}

// GET /payments/my-payments
export const getMyPayments = async (req, res) => {
  const { page = 1, limit = 20, status, type } = req.query
  const { skip, limit: l, page: p } = paginate(page, limit)
  const filter = { payer: req.user._id }
  if (status) filter.status = status
  if (type) filter.type = type

  const [payments, total] = await Promise.all([
    Payment.find(filter).sort({ createdAt: -1 }).skip(skip).limit(l)
      .populate('property', 'title location price').lean(),
    Payment.countDocuments(filter),
  ])
  res.json(new ApiResponse(200, { payments, pagination: paginationMeta(total, p, l) }))
}

// POST /payments/subscriptions — Subscribe agent to a plan
export const createSubscription = async (req, res) => {
  const { plan, phone } = req.body
  if (!['basic', 'professional', 'enterprise'].includes(plan)) throw new ApiError(400, 'Invalid plan')

  const planPrices = { basic: 999, professional: 2499, enterprise: 4999 }
  const planFeatures = {
    basic:        { maxListings: 5,  featuredBoosts: 0,  priorityRequests: false, analyticsAccess: false, verifiedBadge: false },
    professional: { maxListings: 20, featuredBoosts: 3,  priorityRequests: true,  analyticsAccess: true,  verifiedBadge: false },
    enterprise:   { maxListings: 100,featuredBoosts: 10, priorityRequests: true,  analyticsAccess: true,  verifiedBadge: true  },
  }

  const amount = planPrices[plan]
  const mpesaResult = await initiateStkPush({
    phone, amount,
    reference: `SUB-${Date.now()}`,
    description: `Nyumba ${plan} plan subscription`,
    payerId: req.user._id,
    type: 'subscription',
  })

  // Create pending subscription
  const sub = await Subscription.create({
    user: req.user._id,
    plan,
    status: 'trial',
    features: planFeatures[plan],
    startDate: new Date(),
    endDate: new Date(Date.now() + 30 * 24 * 3600000),
  })

  res.status(201).json(new ApiResponse(201, {
    subscription: sub,
    payment: mpesaResult,
  }, `${plan} subscription initiated. Complete M-Pesa payment to activate.`))
}

// GET /payments/subscription
export const getMySubscription = async (req, res) => {
  const sub = await Subscription.findOne({ user: req.user._id, status: { $in: ['active', 'trial'] } })
    .sort({ createdAt: -1 })
  res.json(new ApiResponse(200, { subscription: sub }))
}

// Admin: GET /admin/payments
export const getAllPayments = async (req, res) => {
  const { page = 1, limit = 20, status, type } = req.query
  const { skip, limit: l, page: p } = paginate(page, limit)
  const filter = {}
  if (status) filter.status = status
  if (type) filter.type = type

  const [payments, total, stats] = await Promise.all([
    Payment.find(filter).sort({ createdAt: -1 }).skip(skip).limit(l)
      .populate('payer', 'firstName lastName email')
      .populate('property', 'title location').lean(),
    Payment.countDocuments(filter),
    Payment.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
    ]),
  ])

  res.json(new ApiResponse(200, {
    payments,
    stats: stats[0] || { total: 0, count: 0 },
    pagination: paginationMeta(total, p, l),
  }))
}
