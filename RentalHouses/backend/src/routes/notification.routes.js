import { Router } from 'express'
import { getNotifications, markNotificationRead, markAllRead } from '../controllers/notification.controller.js'
import { protect } from '../middleware/auth.middleware.js'
const router = Router()
router.get('/', protect, getNotifications)
router.patch('/read-all', protect, markAllRead)
router.patch('/:id/read', protect, markNotificationRead)
export default router
