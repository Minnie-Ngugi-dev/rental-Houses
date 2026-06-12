import { Router } from 'express'
import { getProperties, getProperty, createProperty, updateProperty, deleteProperty, updateStatus, getMyListings, getPropertyAnalytics } from '../controllers/property.controller.js'
import { createReport } from '../controllers/admin.controller.js'
import { protect, authorize, optionalAuth } from '../middleware/auth.middleware.js'
import { searchLimiter } from '../middleware/rateLimiter.middleware.js'
const router = Router()
router.get('/', optionalAuth, searchLimiter, getProperties)
router.get('/my-listings', protect, authorize('landlord','agent'), getMyListings)
router.get('/:id', optionalAuth, getProperty)
router.get('/:id/analytics', protect, authorize('landlord','agent'), getPropertyAnalytics)
router.post('/', protect, authorize('landlord','agent'), createProperty)
router.put('/:id', protect, authorize('landlord','agent','admin'), updateProperty)
router.delete('/:id', protect, deleteProperty)
router.patch('/:id/status', protect, authorize('landlord','agent'), updateStatus)
router.post('/:id/report', protect, createReport)
export default router
