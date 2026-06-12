import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import compression from 'compression'
import mongoSanitize from 'express-mongo-sanitize'
import 'express-async-errors'

import { httpLogger } from './config/logger.js'
import { globalLimiter } from './middleware/rateLimiter.middleware.js'
import { errorHandler } from './middleware/errorHandler.middleware.js'
import { notFound } from './middleware/notFound.middleware.js'
import { optionalAuth } from './middleware/auth.middleware.js'

// Routes
import authRoutes         from './routes/auth.routes.js'
import propertyRoutes     from './routes/property.routes.js'
import requestRoutes      from './routes/request.routes.js'
import reviewRoutes       from './routes/review.routes.js'
import notificationRoutes from './routes/notification.routes.js'
import favoriteRoutes     from './routes/favorite.routes.js'
import userRoutes         from './routes/user.routes.js'
import adminRoutes        from './routes/admin.routes.js'
import chatRoutes         from './routes/chat.routes.js'
import paymentRoutes      from './routes/payment.routes.js'
import aiRoutes           from './routes/ai.routes.js'

const app = express()

// ─── Security ──────────────────────────────────────────────────────────────────
app.use(helmet({
  contentSecurityPolicy: false, // Handle via Nginx in production
  crossOriginEmbedderPolicy: false,
}))
app.use(mongoSanitize())

// ─── CORS ─────────────────────────────────────────────────────────────────────
app.use(cors({
  origin: (origin, cb) => {
    const allowed = [process.env.FRONTEND_URL, 'http://localhost:5173', 'http://localhost:3000']
    if (!origin || allowed.includes(origin)) cb(null, true)
    else cb(new Error('Not allowed by CORS'))
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
}))

// ─── Body & compression ────────────────────────────────────────────────────────
app.use(compression())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// ─── Logging & tracking ───────────────────────────────────────────────────────
app.use(httpLogger)
app.use((req, res, next) => {
  req.requestId = req.headers['x-request-id'] || `req_${Date.now()}`
  res.setHeader('X-Request-ID', req.requestId)
  next()
})

// ─── Rate limiting ─────────────────────────────────────────────────────────────
app.use('/api', globalLimiter)

// ─── Health & readiness ────────────────────────────────────────────────────────
app.get('/health', (req, res) => res.json({
  status: 'ok', app: 'Nyumba API v2.0', timestamp: new Date().toISOString(),
}))
app.get('/ready', async (req, res) => {
  // Check dependencies
  const checks = {}
  try {
    const { getRedis } = await import('./config/redis.js')
    await getRedis().ping()
    checks.redis = 'ok'
  } catch { checks.redis = 'error' }
  const allOk = Object.values(checks).every(v => v === 'ok')
  res.status(allOk ? 200 : 503).json({ status: allOk ? 'ready' : 'degraded', checks })
})

// ─── API Routes ───────────────────────────────────────────────────────────────
const v1 = '/api/v1'
app.use(`${v1}/auth`,          authRoutes)
app.use(`${v1}/properties`,    propertyRoutes)
app.use(`${v1}/requests`,      requestRoutes)
app.use(`${v1}/reviews`,       reviewRoutes)
app.use(`${v1}/notifications`, notificationRoutes)
app.use(`${v1}/favorites`,     favoriteRoutes)
app.use(`${v1}/users`,         userRoutes)
app.use(`${v1}/admin`,         adminRoutes)
app.use(`${v1}/conversations`, chatRoutes)
app.use(`${v1}/payments`,      paymentRoutes)
app.use(`${v1}/ai`,            aiRoutes)

// ─── Error handling ────────────────────────────────────────────────────────────
app.use(notFound)
app.use(errorHandler)

export default app
