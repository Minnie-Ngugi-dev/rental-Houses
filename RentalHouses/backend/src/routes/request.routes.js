import { Router } from 'express'
import { getRequests, getMyRequests, getRequest, createRequest, respondToRequest, updateRequestStatus } from '../controllers/request.controller.js'
import { protect, authorize } from '../middleware/auth.middleware.js'
const router = Router()
router.get('/', protect, authorize('agent','landlord','admin'), getRequests)
router.get('/my-requests', protect, authorize('tenant'), getMyRequests)
router.get('/:id', protect, getRequest)
router.post('/', protect, authorize('tenant'), createRequest)
router.post('/:id/respond', protect, authorize('agent','landlord'), respondToRequest)
router.patch('/:id/status', protect, authorize('tenant','admin'), updateRequestStatus)
export default router
