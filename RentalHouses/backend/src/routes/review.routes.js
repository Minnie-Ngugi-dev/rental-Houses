import { Router } from 'express'
import { getReviews, createReview, respondToReview } from '../controllers/review.controller.js'
import { protect, authorize } from '../middleware/auth.middleware.js'
const router = Router()
router.get('/:targetType/:targetId', getReviews)
router.post('/:targetType/:targetId', protect, authorize('tenant'), createReview)
router.post('/:reviewId/respond', protect, respondToReview)
export default router
