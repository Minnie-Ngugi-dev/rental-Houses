import { RateLimiterRedis, RateLimiterMemory } from 'rate-limiter-flexible'
import { getRedis } from '../config/redis.js'
import { ApiError } from '../utils/ApiResponse.js'

const getStore = () => {
  try { return getRedis() } catch { return null }
}

const createLimiter = (opts) => {
  const store = getStore()
  return store
    ? new RateLimiterRedis({ storeClient: store, ...opts })
    : new RateLimiterMemory(opts)
}

// Different limiters for different purposes
const limiters = {
  global:   createLimiter({ keyPrefix: 'rl:global', points: 200, duration: 60 }),
  auth:     createLimiter({ keyPrefix: 'rl:auth', points: 10, duration: 900, blockDuration: 900 }),
  search:   createLimiter({ keyPrefix: 'rl:search', points: 60, duration: 60 }),
  upload:   createLimiter({ keyPrefix: 'rl:upload', points: 10, duration: 60 }),
  mpesa:    createLimiter({ keyPrefix: 'rl:mpesa', points: 5, duration: 60 }),
  ai:       createLimiter({ keyPrefix: 'rl:ai', points: 20, duration: 60 }),
  messages: createLimiter({ keyPrefix: 'rl:msg', points: 30, duration: 60 }),
}

const applyLimit = (limiter) => async (req, res, next) => {
  const key = req.user?._id?.toString() || req.ip
  try {
    await limiter.consume(key)
    next()
  } catch (rej) {
    const retryAfter = Math.ceil(rej.msBeforeNext / 1000) || 60
    res.setHeader('Retry-After', retryAfter)
    res.setHeader('X-RateLimit-Reset', new Date(Date.now() + rej.msBeforeNext).toUTCString())
    throw new ApiError(429, `Too many requests. Try again in ${retryAfter} seconds.`)
  }
}

export const globalLimiter    = applyLimit(limiters.global)
export const authLimiter      = applyLimit(limiters.auth)
export const searchLimiter    = applyLimit(limiters.search)
export const uploadLimiter    = applyLimit(limiters.upload)
export const mpesaLimiter     = applyLimit(limiters.mpesa)
export const aiLimiter        = applyLimit(limiters.ai)
export const messagesLimiter  = applyLimit(limiters.messages)
