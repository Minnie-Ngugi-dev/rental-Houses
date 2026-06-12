import Joi from 'joi'
export const createRequestSchema = Joi.object({
  title:       Joi.string().trim().min(10).max(100).required(),
  description: Joi.string().max(1000).optional().allow(''),
  budget: Joi.object({ min: Joi.number().min(0).required(), max: Joi.number().greater(Joi.ref('min')).required(), currency: Joi.string().default('KES') }).required(),
  preferredLocations: Joi.array().items(Joi.object({ county: Joi.string().optional(), town: Joi.string().optional(), estate: Joi.string().optional().allow('') })).min(1).required(),
  propertyTypes: Joi.array().items(Joi.string().valid('bedsitter','1br','2br','3br','4br+','studio','townhouse','maisonette')).min(1).required(),
  bedrooms:          Joi.number().min(0).optional(),
  requiredAmenities: Joi.array().items(Joi.string()).optional(),
  moveInDate:        Joi.date().optional(),
  leaseDuration:     Joi.number().min(1).optional(),
  isPublic:          Joi.boolean().default(true),
})
export const respondToRequestSchema = Joi.object({
  propertyId: Joi.string().hex().length(24).optional().allow(''),
  message:    Joi.string().min(10).max(500).required(),
})
