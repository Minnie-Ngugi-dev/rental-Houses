import { Router } from 'express'
import { getConversations, getMessages, getOrCreateConversation, sendMessage, deleteMessage } from '../controllers/chat.controller.js'
import { protect } from '../middleware/auth.middleware.js'
import { messagesLimiter } from '../middleware/rateLimiter.middleware.js'

const router = Router()
router.use(protect)
router.get('/',                           getConversations)
router.post('/',                          getOrCreateConversation)
router.get('/:id/messages',               getMessages)
router.post('/:id/messages', messagesLimiter, sendMessage)
router.delete('/messages/:id',            deleteMessage)
export default router
