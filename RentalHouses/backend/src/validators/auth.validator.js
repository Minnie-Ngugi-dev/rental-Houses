import Joi from 'joi'
export const registerSchema = Joi.object({
  firstName: Joi.string().trim().min(2).max(50).required(),
  lastName:  Joi.string().trim().min(1).max(50).required(),
  email:     Joi.string().email().lowercase().required(),
  phone:     Joi.string().pattern(/^\+?[0-9]{9,15}$/).optional().allow(''),
  password:  Joi.string().min(8).max(72).required(),
  role:      Joi.string().valid('tenant','landlord','agent').required(),
})
export const loginSchema = Joi.object({
  email:    Joi.string().email().required(),
  password: Joi.string().required(),
})
export const forgotPasswordSchema = Joi.object({ email: Joi.string().email().required() })
export const resetPasswordSchema = Joi.object({ password: Joi.string().min(8).max(72).required() })
