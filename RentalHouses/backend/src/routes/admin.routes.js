import { Router } from 'express'
import { getAdminDashboard, getAdminUsers, suspendUser, unsuspendUser, getPendingListings, moderateListing, getVerificationRequests, reviewVerification, getReports, resolveReport } from '../controllers/admin.controller.js'
import { protect, authorize } from '../middleware/auth.middleware.js'
const router = Router()
router.use(protect, authorize('admin'))
router.get('/dashboard', getAdminDashboard)
router.get('/users', getAdminUsers)
router.patch('/users/:id/suspend', suspendUser)
router.patch('/users/:id/unsuspend', unsuspendUser)
router.get('/properties/pending', getPendingListings)
router.patch('/properties/:id/moderate', moderateListing)
router.get('/verifications', getVerificationRequests)
router.patch('/verifications/:id/review', reviewVerification)
router.get('/reports', getReports)
router.patch('/reports/:id/resolve', resolveReport)
export default router
