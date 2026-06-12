import Joi from 'joi'
export const createReviewSchema = Joi.object({
  rating: Joi.number().min(1).max(5).required(),
  title:  Joi.string().max(100).optional().allow(''),
  body:   Joi.string().min(10).max(1000).required(),
  subRatings: Joi.object({ cleanliness: Joi.number().min(1).max(5).optional(), communication: Joi.number().min(1).max(5).optional(), accuracy: Joi.number().min(1).max(5).optional(), value: Joi.number().min(1).max(5).optional() }).optional(),
})
