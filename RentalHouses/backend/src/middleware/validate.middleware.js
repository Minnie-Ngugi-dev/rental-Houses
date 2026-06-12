import { ApiError } from '../utils/ApiResponse.js'
export const validate = (schema, source = 'body') => (req, res, next) => {
  const { error, value } = schema.validate(req[source], { abortEarly: false, stripUnknown: true })
  if (error) {
    const errors = error.details.map(d => ({ field: d.path.join('.'), message: d.message.replace(/['"]/g, '') }))
    throw new ApiError(400, 'Validation failed', errors)
  }
  req[source] = value
  next()
}
