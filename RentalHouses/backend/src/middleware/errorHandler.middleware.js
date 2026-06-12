import { ApiError } from '../utils/ApiResponse.js'
import { logger } from '../config/logger.js'

export const errorHandler = (err, req, res, next) => {
  let error = err
  if (err.name === 'CastError') error = new ApiError(404, 'Resource not found')
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field'
    error = new ApiError(409, `${field} already exists`)
  }
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(e => e.message)
    error = new ApiError(400, messages.join('. '))
  }
  if (err.name === 'JsonWebTokenError') error = new ApiError(401, 'Invalid token')
  if (err.name === 'TokenExpiredError') error = new ApiError(401, 'Token expired')

  const statusCode = error.statusCode || 500
  if (statusCode >= 500) logger.error(`${req.method} ${req.path}`, { error: err.message, stack: err.stack })

  res.status(statusCode).json({
    success: false,
    message: error.message || 'Internal server error',
    errors: error.errors || [],
    requestId: req.requestId,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  })
}

export const notFound = (req, res) =>
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` })
