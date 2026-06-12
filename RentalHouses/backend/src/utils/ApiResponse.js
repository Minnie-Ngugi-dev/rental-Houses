export class ApiError extends Error {
  constructor(statusCode, message, errors = []) {
    super(message)
    this.statusCode = statusCode
    this.success = false
    this.errors = errors
    Error.captureStackTrace(this, this.constructor)
  }
}

export class ApiResponse {
  constructor(statusCode, data, message = 'Success') {
    this.statusCode = statusCode
    this.success = statusCode < 400
    this.message = message
    this.data = data
  }
}

export const paginate = (page = 1, limit = 12) => {
  const p = Math.max(1, parseInt(page))
  const l = Math.min(50, Math.max(1, parseInt(limit)))
  return { skip: (p - 1) * l, limit: l, page: p }
}

export const paginationMeta = (total, page, limit) => ({
  total, page: parseInt(page), limit: parseInt(limit),
  pages: Math.ceil(total / limit),
  hasNext: page * limit < total,
  hasPrev: page > 1,
})
