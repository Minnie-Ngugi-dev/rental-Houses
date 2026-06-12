import { Router } from 'express'
import { getFavorites, addFavorite, removeFavorite, checkFavorite } from '../controllers/favorite.controller.js'
import { protect, authorize } from '../middleware/auth.middleware.js'
const router = Router()
router.get('/', protect, authorize('tenant'), getFavorites)
router.get('/check/:propertyId', protect, checkFavorite)
router.post('/:propertyId', protect, authorize('tenant'), addFavorite)
router.delete('/:propertyId', protect, authorize('tenant'), removeFavorite)
export default router
