import 'dotenv/config'
import http from 'http'
import app from './src/app.js'
import { connectDB } from './src/config/db.js'
import { getRedis } from './src/config/redis.js'
import { ensurePropertyIndex } from './src/config/elasticsearch.js'
import { initSocket } from './src/services/socket/socketService.js'
import { logger } from './src/config/logger.js'

const PORT = process.env.PORT || 5000

const start = async () => {
  // Connect DB
  await connectDB()

  // Connect Redis (non-fatal)
  try {
    await getRedis().connect()
  } catch (err) {
    logger.warn('Redis unavailable, running without cache:', err.message)
  }

  // Initialize Elasticsearch index (non-fatal)
  ensurePropertyIndex().catch(err => logger.warn('ES index setup failed:', err.message))

  // Create HTTP server + attach Socket.IO
  const httpServer = http.createServer(app)
  initSocket(httpServer)

  httpServer.listen(PORT, () => {
    logger.info(`\n🏠 Nyumba API v2.0 running on port ${PORT}`)
    logger.info(`📍 Environment: ${process.env.NODE_ENV}`)
    logger.info(`🔗 http://localhost:${PORT}/health\n`)
  })

  // Graceful shutdown
  const shutdown = async (signal) => {
    logger.info(`${signal} received. Shutting down gracefully...`)
    httpServer.close(async () => {
      logger.info('HTTP server closed')
      process.exit(0)
    })
    setTimeout(() => process.exit(1), 30000)
  }
  process.on('SIGTERM', () => shutdown('SIGTERM'))
  process.on('SIGINT',  () => shutdown('SIGINT'))
}

start().catch(err => { logger.error('Startup failed:', err); process.exit(1) })
