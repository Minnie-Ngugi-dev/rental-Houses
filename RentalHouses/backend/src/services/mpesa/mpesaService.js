import axios from 'axios'
import { v4 as uuidv4 } from 'uuid'
import { logger } from '../../config/logger.js'
import { Payment } from '../../models/Payment.model.js'
import { getRedis } from '../../config/redis.js'

const MPESA_BASE = process.env.MPESA_ENV === 'production'
  ? 'https://api.safaricom.co.ke'
  : 'https://sandbox.safaricom.co.ke'

// Get OAuth token (cached 55 minutes)
export const getMpesaToken = async () => {
  const redis = getRedis()
  const cached = await redis.get('mpesa:token').catch(() => null)
  if (cached) return cached

  const credentials = Buffer.from(
    `${process.env.MPESA_CONSUMER_KEY}:${process.env.MPESA_CONSUMER_SECRET}`
  ).toString('base64')

  const res = await axios.get(`${MPESA_BASE}/oauth/v1/generate?grant_type=client_credentials`, {
    headers: { Authorization: `Basic ${credentials}` },
  })

  const token = res.data.access_token
  await redis.setex('mpesa:token', 3300, token)
  return token
}

// Format phone for M-Pesa: 0712345678 -> 254712345678
const formatPhone = (phone) => {
  const clean = phone.replace(/\D/g, '')
  if (clean.startsWith('254')) return clean
  if (clean.startsWith('0')) return `254${clean.slice(1)}`
  if (clean.startsWith('7') || clean.startsWith('1')) return `254${clean}`
  return clean
}

// Generate password for STK push
const generatePassword = () => {
  const timestamp = new Date().toISOString().replace(/[^0-9]/g, '').slice(0, 14)
  const raw = `${process.env.MPESA_SHORTCODE}${process.env.MPESA_PASSKEY}${timestamp}`
  return { password: Buffer.from(raw).toString('base64'), timestamp }
}

// STK Push — initiates payment prompt on user's phone
export const initiateStkPush = async ({ phone, amount, reference, description, payerId, propertyId, type }) => {
  const token = await getMpesaToken()
  const { password, timestamp } = generatePassword()
  const formattedPhone = formatPhone(phone)

  const payload = {
    BusinessShortCode: process.env.MPESA_SHORTCODE,
    Password: password,
    Timestamp: timestamp,
    TransactionType: 'CustomerPayBillOnline',
    Amount: Math.round(amount),
    PartyA: formattedPhone,
    PartyB: process.env.MPESA_SHORTCODE,
    PhoneNumber: formattedPhone,
    CallBackURL: process.env.MPESA_CALLBACK_URL,
    AccountReference: reference || 'NYUMBA',
    TransactionDesc: description || 'Nyumba Payment',
  }

  const res = await axios.post(
    `${MPESA_BASE}/mpesa/stkpush/v1/processrequest`,
    payload,
    { headers: { Authorization: `Bearer ${token}` } }
  )

  // Store payment record
  const payment = await Payment.create({
    reference: uuidv4(),
    type: type || 'deposit',
    status: 'pending',
    payer: payerId,
    amount,
    property: propertyId,
    description,
    mpesa: {
      phone: formattedPhone,
      checkoutRequestId: res.data.CheckoutRequestID,
      merchantRequestId: res.data.MerchantRequestID,
    },
  })

  // Track checkout ID → payment ID in Redis (15 min TTL)
  const redis = getRedis()
  await redis.setex(
    `mpesa:checkout:${res.data.CheckoutRequestID}`,
    900,
    payment._id.toString()
  )

  logger.info('STK Push initiated', { checkoutRequestId: res.data.CheckoutRequestID, amount, phone: formattedPhone })

  return {
    success: true,
    checkoutRequestId: res.data.CheckoutRequestID,
    paymentId: payment._id,
    message: 'Payment prompt sent to your phone. Enter your M-Pesa PIN to complete.',
  }
}

// Handle M-Pesa callback
export const handleMpesaCallback = async (callbackData) => {
  const { Body: { stkCallback } } = callbackData
  const { CheckoutRequestID, ResultCode, ResultDesc, CallbackMetadata } = stkCallback

  const redis = getRedis()
  const paymentId = await redis.get(`mpesa:checkout:${CheckoutRequestID}`).catch(() => null)

  if (!paymentId) {
    logger.warn('Payment not found for checkout:', CheckoutRequestID)
    return
  }

  const isSuccess = ResultCode === 0
  const update = {
    status: isSuccess ? 'completed' : 'failed',
    'mpesa.resultCode': ResultCode,
    'mpesa.resultDesc': ResultDesc,
    completedAt: isSuccess ? new Date() : undefined,
    failureReason: isSuccess ? undefined : ResultDesc,
  }

  if (isSuccess && CallbackMetadata?.Item) {
    const items = CallbackMetadata.Item
    const get = (name) => items.find(i => i.Name === name)?.Value
    update['mpesa.mpesaReceiptNumber'] = get('MpesaReceiptNumber')
    update['mpesa.transactionDate'] = get('TransactionDate')?.toString()
  }

  const payment = await Payment.findByIdAndUpdate(paymentId, update, { new: true })
  logger.info('M-Pesa callback processed', { paymentId, isSuccess, resultCode: ResultCode })

  // Clean up Redis
  await redis.del(`mpesa:checkout:${CheckoutRequestID}`)

  return payment
}

// Check payment status (polling fallback)
export const queryMpesaStatus = async (checkoutRequestId) => {
  const token = await getMpesaToken()
  const { password, timestamp } = generatePassword()

  const res = await axios.post(
    `${MPESA_BASE}/mpesa/stkpushquery/v1/query`,
    {
      BusinessShortCode: process.env.MPESA_SHORTCODE,
      Password: password,
      Timestamp: timestamp,
      CheckoutRequestID: checkoutRequestId,
    },
    { headers: { Authorization: `Bearer ${token}` } }
  )
  return res.data
}
