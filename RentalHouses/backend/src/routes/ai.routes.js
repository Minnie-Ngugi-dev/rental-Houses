import { Router } from 'express'
import { naturalLanguageSearch, generateDescription, matchPropertiesForRequest, analyzeScamRisk, getPriceInsights, getRecommendations } from '../controllers/ai.controller.js'
import { protect, authorize, optionalAuth } from '../middleware/auth.middleware.js'
import { aiLimiter } from '../middleware/rateLimiter.middleware.js'

const router = Router()
router.post('/search', optionalAuth, aiLimiter, naturalLanguageSearch)
router.get('/recommendations', optionalAuth, getRecommendations)
router.get('/price-insights/:town/:type', getPriceInsights)
router.use(protect)
router.post('/generate-description', aiLimiter, generateDescription)
router.post('/match-properties', aiLimiter, matchPropertiesForRequest)
router.post('/analyze-scam/:id', aiLimiter, analyzeScamRisk)
export default router
