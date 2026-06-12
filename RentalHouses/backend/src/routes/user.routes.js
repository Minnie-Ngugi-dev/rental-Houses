import { Router } from 'express'
import { getPublicProfile, updateProfile, changePassword, submitVerificationRequest, getVerificationStatus } from '../controllers/user.controller.js'
import { protect, authorize } from '../middleware/auth.middleware.js'
const router = Router()
router.get('/:id', getPublicProfile)
router.put('/profile', protect, updateProfile)
router.patch('/change-password', protect, changePassword)
router.post('/agents/verification-request', protect, authorize('agent'), submitVerificationRequest)
router.get('/agents/verification-status', protect, authorize('agent'), getVerificationStatus)
export default router
