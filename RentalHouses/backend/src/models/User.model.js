import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const userSchema = new mongoose.Schema({
  firstName:  { type: String, required: true, trim: true, maxlength: 50 },
  lastName:   { type: String, required: true, trim: true, maxlength: 50 },
  email:      { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone:      { type: String, trim: true },
  password:   { type: String, required: true, minlength: 8, select: false },

  role: {
    type: String,
    enum: ['tenant', 'landlord', 'agent', 'admin'],
    required: true,
  },

  isActive:    { type: Boolean, default: true },
  isVerified:  { type: Boolean, default: false },
  isSuspended: { type: Boolean, default: false },
  suspendedReason: String,

  profileImage: {
    url:      { type: String, default: '' },
    publicId: { type: String, default: '' },
  },
  bio:      { type: String, maxlength: 500 },
  location: { type: String },

  agentProfile: {
    verificationStatus: {
      type: String,
      enum: ['unverified', 'pending', 'verified', 'rejected'],
      default: 'unverified',
    },
    verificationDocuments: [{
      name: String, url: String, publicId: String,
    }],
    licenseNumber:    String,
    specializations:  [String],
    serviceAreas:     [String],
    totalMatched:     { type: Number, default: 0 },
  },

  rating: {
    average: { type: Number, default: 0, min: 0, max: 5 },
    count:   { type: Number, default: 0 },
  },

  passwordResetToken:   { type: String, select: false },
  passwordResetExpires: { type: Date,   select: false },
  emailVerifyToken:     { type: String, select: false },

}, { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } })

userSchema.index({ email: 1 })
userSchema.index({ role: 1 })
userSchema.index({ 'agentProfile.verificationStatus': 1 })
userSchema.index({ createdAt: -1 })

userSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`
})

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next()
  this.password = await bcrypt.hash(this.password, 12)
  next()
})

userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password)
}

userSchema.methods.toPublicJSON = function () {
  const obj = this.toObject()
  delete obj.password
  delete obj.passwordResetToken
  delete obj.passwordResetExpires
  delete obj.emailVerifyToken
  return obj
}

export const User = mongoose.model('User', userSchema)
