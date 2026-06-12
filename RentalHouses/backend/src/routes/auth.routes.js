import { Router } from 'express'
import { register, login, logout, getMe, forgotPassword, resetPassword, refreshToken } from '../controllers/auth.controller.js'
import { protect } from '../middleware/auth.middleware.js'
import { authLimiter } from '../middleware/rateLimiter.middleware.js'

const router = Router()
router.post('/register', authLimiter, register)
router.post('/login',    authLimiter, login)
router.post('/refresh',  refreshToken)
router.post('/logout',   protect, logout)
router.get('/me',        protect, getMe)
router.post('/forgot-password', authLimiter, forgotPassword)
router.post('/reset-password/:token', resetPassword)
export default router
