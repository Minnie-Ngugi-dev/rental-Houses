import jwt from 'jsonwebtoken'
import { User } from '../models/User.model.js'
import { ApiError } from '../utils/ApiResponse.js'
import { cacheGet, cacheSet, cacheDel } from '../config/redis.js'

// ─── Access token verification ────────────────────────────────────────────────
export const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization
  const token = authHeader?.startsWith('Bearer ') ? authHeader.split(' ')[1] : null
  if (!token) throw new ApiError(401, 'Authentication required')

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    // Check token blacklist (for logout)
    const isBlacklisted = await cacheGet(`blacklist:${token.slice(-20)}`)
    if (isBlacklisted) throw new ApiError(401, 'Token revoked')

    // Try user cache first
    let user = await cacheGet(`user:${decoded.userId}`)
    if (!user) {
      user = await User.findById(decoded.userId).select('-password -passwordResetToken -passwordResetExpires').lean()
      if (user) await cacheSet(`user:${decoded.userId}`, user, 300) // 5-min cache
    }

    if (!user) throw new ApiError(401, 'User not found')
    if (user.isSuspended) throw new ApiError(403, `Account suspended: ${user.suspendedReason || 'Contact support'}`)
    if (!user.isActive) throw new ApiError(403, 'Account deactivated')

    req.user = user
    next()
  } catch (err) {
    if (err.name === 'TokenExpiredError') throw new ApiError(401, 'Session expired. Please log in again.')
    if (err.name === 'JsonWebTokenError') throw new ApiError(401, 'Invalid token')
    throw err
  }
}

// ─── Role authorization ───────────────────────────────────────────────────────
export const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    throw new ApiError(403, `Access denied. Required: ${roles.join(' or ')}`)
  }
  next()
}

// ─── Optional auth (public routes that benefit from user context) ─────────────
export const optionalAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization
  const token = authHeader?.startsWith('Bearer ') ? authHeader.split(' ')[1] : null
  if (!token) return next()
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    const user = await cacheGet(`user:${decoded.userId}`) ||
      await User.findById(decoded.userId).select('-password').lean()
    req.user = user
  } catch { /* ignore */ }
  next()
}

// ─── Refresh token flow ───────────────────────────────────────────────────────
export const verifyRefreshToken = async (refreshToken) => {
  if (!refreshToken) throw new ApiError(401, 'Refresh token required')

  let decoded
  try {
    decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET)
  } catch {
    throw new ApiError(401, 'Invalid or expired refresh token')
  }

  // Verify stored refresh token
  const stored = await cacheGet(`refresh:${decoded.userId}`)
  if (!stored || stored !== refreshToken) throw new ApiError(401, 'Refresh token revoked')

  const user = await User.findById(decoded.userId).select('-password').lean()
  if (!user || user.isSuspended) throw new ApiError(401, 'User not found or suspended')

  return user
}

// ─── Blacklist a token on logout ──────────────────────────────────────────────
export const blacklistToken = async (token) => {
  // Store last 20 chars as key (tokens are unique enough)
  await cacheSet(`blacklist:${token.slice(-20)}`, '1', 900) // 15-min TTL matches token expiry
}

// Invalidate user cache when updated
export const invalidateUserCache = (userId) => cacheDel(`user:${userId}`)
