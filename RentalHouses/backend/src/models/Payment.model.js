import mongoose from 'mongoose'

const paymentSchema = new mongoose.Schema({
  reference:    { type: String, unique: true, required: true },
  type:         { type: String, enum: ['deposit', 'subscription', 'featured_listing', 'commission'], required: true },
  status:       { type: String, enum: ['pending', 'processing', 'completed', 'failed', 'refunded', 'cancelled'], default: 'pending' },

  payer:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  payee:        { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

  amount:       { type: Number, required: true, min: 1 },
  currency:     { type: String, default: 'KES' },

  property:     { type: mongoose.Schema.Types.ObjectId, ref: 'Property' },
  description:  { type: String },

  // M-Pesa specific
  mpesa: {
    phone:           String,
    checkoutRequestId: String,
    merchantRequestId: String,
    mpesaReceiptNumber: String,
    transactionDate:   String,
    resultCode:        Number,
    resultDesc:        String,
  },

  // Escrow
  escrow: {
    heldAt:     Date,
    releasedAt: Date,
    releasedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },

  // Splits (platform commission)
  splits: [{
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    amount:    Number,
    percentage: Number,
    status:    { type: String, enum: ['pending', 'paid'], default: 'pending' },
  }],

  retries:      { type: Number, default: 0 },
  failureReason: String,
  completedAt:  Date,
  metadata:     mongoose.Schema.Types.Mixed,
}, { timestamps: true })

paymentSchema.index({ payer: 1, status: 1 })
paymentSchema.index({ reference: 1 })
paymentSchema.index({ 'mpesa.checkoutRequestId': 1 })
paymentSchema.index({ property: 1 })
paymentSchema.index({ createdAt: -1 })

export const Payment = mongoose.model('Payment', paymentSchema)


const subscriptionSchema = new mongoose.Schema({
  user:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  plan:     { type: String, enum: ['basic', 'professional', 'enterprise'], required: true },
  status:   { type: String, enum: ['active', 'expired', 'cancelled', 'trial'], default: 'trial' },
  features: {
    maxListings:     { type: Number, default: 5 },
    featuredBoosts:  { type: Number, default: 0 },
    priorityRequests:{ type: Boolean, default: false },
    analyticsAccess: { type: Boolean, default: false },
    verifiedBadge:   { type: Boolean, default: false },
  },
  startDate:   Date,
  endDate:     Date,
  payment:     { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
  autoRenew:   { type: Boolean, default: true },
}, { timestamps: true })

subscriptionSchema.index({ user: 1, status: 1 })

export const Subscription = mongoose.model('Subscription', subscriptionSchema)
