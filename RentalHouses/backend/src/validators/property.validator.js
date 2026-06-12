import Joi from 'joi'
export const createPropertySchema = Joi.object({
  title:       Joi.string().trim().min(10).max(100).required(),
  description: Joi.string().min(20).max(2000).required(),
  price: Joi.object({ amount: Joi.number().min(100).required(), currency: Joi.string().default('KES'), period: Joi.string().valid('monthly','weekly','yearly').default('monthly') }).required(),
  propertyType: Joi.string().valid('bedsitter','1br','2br','3br','4br+','studio','townhouse','maisonette','commercial').required(),
  bedrooms:  Joi.number().min(0).max(20).optional(),
  bathrooms: Joi.number().min(0).max(20).optional(),
  size:      Joi.number().min(0).optional(),
  location: Joi.object({ county: Joi.string().required(), town: Joi.string().required(), estate: Joi.string().optional().allow(''), address: Joi.string().optional().allow(''), coordinates: Joi.object({ type: Joi.string(), coordinates: Joi.array().items(Joi.number()).length(2) }).optional() }).required(),
  amenities:     Joi.array().items(Joi.string()).optional(),
  status:        Joi.string().valid('vacant','occupied','under_maintenance','coming_soon').default('vacant'),
  images:        Joi.array().items(Joi.object({ url: Joi.string().uri().required(), publicId: Joi.string().required(), isPrimary: Joi.boolean(), caption: Joi.string().optional() })).optional(),
  leaseTerms:    Joi.object({ minDuration: Joi.number().optional(), requiresDeposit: Joi.boolean(), depositMonths: Joi.number().min(1).max(12), noticePeriod: Joi.number().optional(), petsAllowed: Joi.boolean(), smokingAllowed: Joi.boolean() }).optional(),
  contactPreferences: Joi.object({ whatsapp: Joi.boolean(), call: Joi.boolean(), email: Joi.boolean() }).optional(),
})
export const updatePropertySchema = createPropertySchema.fork(['title','description','price','propertyType','location'], s => s.optional())
