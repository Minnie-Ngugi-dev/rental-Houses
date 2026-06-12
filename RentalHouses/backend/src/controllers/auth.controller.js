import jwt from 'jsonwebtoken'
import { User } from '../models/User.model.js'
import { ApiError, ApiResponse } from '../utils/ApiResponse.js'
import { generateToken, generateResetToken } from '../utils/generateToken.js'
import { sendEmail, emailTemplates } from '../services/email.service.js'
import { cacheSet, cacheDel, getRedis } from '../config/redis.js'
import { blacklistToken, verifyRefreshToken, invalidateUserCache } from '../middleware/auth.middleware.js'

const issueTokens = (userId, role) => {
  const access = jwt.sign({ userId, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
  })
  const refresh = jwt.sign({ userId, role }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
  })
  return { access, refresh }
}

// POST /auth/register
export const register = async (req, res) => {
  const { firstName, lastName, email, phone, password, role } = req.body
  if (role === 'admin') throw new ApiError(403, 'Cannot self-register as admin')

  const existing = await User.findOne({ email })
  if (existing) throw new ApiError(409, 'Email already registered')

  const user = await User.create({ firstName, lastName, email, phone, password, role })
  const { access, refresh } = issueTokens(user._id, user.role)

  // Store refresh token
  await cacheSet(`refresh:${user._id}`, refresh, 30 * 24 * 3600)

  const tpl = emailTemplates.welcome(user.firstName)
  sendEmail({ to: email, ...tpl }).catch(() => {}) // non-blocking

  res.status(201).json(new ApiResponse(201, {
    user: user.toPublicJSON(),
    token: access,
    refreshToken: refresh,
  }, 'Registration successful'))
}

// POST /auth/login
export const login = async (req, res) => {
  const { email, password } = req.body
  const user = await User.findOne({ email }).select('+password')
  if (!user) throw new ApiError(401, 'Invalid email or password')
  if (user.isSuspended) throw new ApiError(403, `Account suspended: ${user.suspendedReason || 'Contact support'}`)
  if (!user.isActive) throw new ApiError(403, 'Account deactivated')

  const isMatch = await user.comparePassword(password)
  if (!isMatch) throw new ApiError(401, 'Invalid email or password')

  const { access, refresh } = issueTokens(user._id, user.role)
  await cacheSet(`refresh:${user._id}`, refresh, 30 * 24 * 3600)

  res.json(new ApiResponse(200, {
    user: user.toPublicJSON(),
    token: access,
    refreshToken: refresh,
  }, 'Login successful'))
}

// POST /auth/refresh
export const refreshToken = async (req, res) => {
  const { refreshToken: rt } = req.body
  if (!rt) throw new ApiError(400, 'Refresh token required')

  const user = await verifyRefreshToken(rt)
  const { access, refresh } = issueTokens(user._id, user.role)

  // Rotate refresh token
  await cacheSet(`refresh:${user._id}`, refresh, 30 * 24 * 3600)

  res.json(new ApiResponse(200, { token: access, refreshToken: refresh }))
}

// POST /auth/logout
export const logout = async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1]
  if (token) await blacklistToken(token)
  await cacheDel(`refresh:${req.user._id}`)
  await invalidateUserCache(req.user._id)

  res.json(new ApiResponse(200, null, 'Logged out successfully'))
}

// GET /auth/me
export const getMe = async (req, res) => {
  const user = await User.findById(req.user._id)
  res.json(new ApiResponse(200, { user: user.toPublicJSON() }))
}

// POST /auth/forgot-password
export const forgotPassword = async (req, res) => {
  const { email } = req.body
  const user = await User.findOne({ email })
  // Always return 200 to prevent enumeration
  if (!user) return res.json(new ApiResponse(200, null, 'If that email exists, a reset link has been sent'))

  const { raw, hashed } = generateResetToken()
  user.passwordResetToken = hashed
  user.passwordResetExpires = new Date(Date.now() + 3600000) // 1 hour
  await user.save({ validateBeforeSave: false })

  const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${raw}`
  const tpl = emailTemplates.passwordReset(user.firstName, resetUrl)
  await sendEmail({ to: email, ...tpl })

  res.json(new ApiResponse(200, null, 'Password reset link sent to your email'))
}

// POST /auth/reset-password/:token
export const resetPassword = async (req, res) => {
  const { token } = req.params
  const { password } = req.body

  const hashed = Buffer.from(token).toString('base64')
  const user = await User.findOne({
    passwordResetToken: hashed,
    passwordResetExpires: { $gt: Date.now() },
  }).select('+password')

  if (!user) throw new ApiError(400, 'Invalid or expired reset link')

  user.password = password
  user.passwordResetToken = undefined
  user.passwordResetExpires = undefined
  await user.save()

  await invalidateUserCache(user._id)
  await cacheDel(`refresh:${user._id}`)

  const { access, refresh } = issueTokens(user._id, user.role)
  await cacheSet(`refresh:${user._id}`, refresh, 30 * 24 * 3600)

  res.json(new ApiResponse(200, { token: access, refreshToken: refresh }, 'Password reset successful'))
}
