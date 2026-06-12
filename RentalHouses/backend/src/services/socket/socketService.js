import { Server } from 'socket.io'
import jwt from 'jsonwebtoken'
import { User } from '../../models/User.model.js'
import { Message, Conversation } from '../../models/Message.model.js'
import { getRedis } from '../../config/redis.js'
import { logger } from '../../config/logger.js'

let io

export const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL,
      methods: ['GET', 'POST'],
      credentials: true,
    },
    pingTimeout: 60000,
    pingInterval: 25000,
  })

  // Auth middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(' ')[1]
      if (!token) return next(new Error('Authentication required'))

      const decoded = jwt.verify(token, process.env.JWT_SECRET)
      const user = await User.findById(decoded.userId).select('firstName lastName role profileImage')
      if (!user) return next(new Error('User not found'))
      if (user.isSuspended) return next(new Error('Account suspended'))

      socket.userId = decoded.userId
      socket.user = user
      next()
    } catch (err) {
      next(new Error('Invalid token'))
    }
  })

  io.on('connection', (socket) => {
    logger.debug(`Socket connected: ${socket.userId}`)
    const redis = getRedis()

    // Track online users
    redis.sadd('online_users', socket.userId).catch(() => {})
    redis.hset('user_sockets', socket.userId, socket.id).catch(() => {})

    // Join user's personal room
    socket.join(`user:${socket.userId}`)

    // Emit online status to contacts
    socket.broadcast.emit('user_online', { userId: socket.userId })

    // ── Join conversation room ──────────────────────────────────────────────
    socket.on('join_conversation', async (conversationId) => {
      try {
        const conv = await Conversation.findOne({
          _id: conversationId,
          participants: socket.userId,
        })
        if (conv) {
          socket.join(`conv:${conversationId}`)
          // Mark messages as read
          await Message.updateMany(
            { conversationId, sender: { $ne: socket.userId }, isRead: false },
            { isRead: true, readAt: new Date() }
          )
          socket.to(`conv:${conversationId}`).emit('messages_read', {
            conversationId, readBy: socket.userId,
          })
        }
      } catch (err) {
        socket.emit('error', { message: 'Failed to join conversation' })
      }
    })

    // ── Send message ────────────────────────────────────────────────────────
    socket.on('send_message', async (data) => {
      try {
        const { conversationId, content, type = 'text', attachments, propertyRef } = data

        const conv = await Conversation.findOne({
          _id: conversationId, participants: socket.userId,
        })
        if (!conv) { socket.emit('error', { message: 'Conversation not found' }); return }

        const message = await Message.create({
          conversationId, sender: socket.userId,
          content: content.trim().slice(0, 2000),
          type, attachments, propertyRef,
        })

        await message.populate('sender', 'firstName lastName profileImage')

        // Update conversation
        await Conversation.findByIdAndUpdate(conversationId, {
          lastMessage: message._id,
          lastActivity: new Date(),
          $inc: Object.fromEntries(
            conv.participants
              .filter(p => p.toString() !== socket.userId)
              .map(p => [`unreadCounts.${p}`, 1])
          ),
        })

        // Broadcast to conversation
        io.to(`conv:${conversationId}`).emit('new_message', message)

        // Push notification to offline participants
        for (const participantId of conv.participants) {
          if (participantId.toString() !== socket.userId) {
            io.to(`user:${participantId}`).emit('notification', {
              type: 'new_message',
              conversationId,
              senderId: socket.userId,
              senderName: socket.user.firstName,
              preview: content.slice(0, 50),
            })
          }
        }
      } catch (err) {
        logger.error('Send message error:', err)
        socket.emit('error', { message: 'Failed to send message' })
      }
    })

    // ── Typing indicator ────────────────────────────────────────────────────
    socket.on('typing_start', ({ conversationId }) => {
      socket.to(`conv:${conversationId}`).emit('user_typing', {
        userId: socket.userId, name: socket.user.firstName,
      })
    })

    socket.on('typing_stop', ({ conversationId }) => {
      socket.to(`conv:${conversationId}`).emit('user_stopped_typing', { userId: socket.userId })
    })

    // ── Property availability broadcast ─────────────────────────────────────
    socket.on('subscribe_property', (propertyId) => {
      socket.join(`property:${propertyId}`)
    })

    // ── Disconnect ──────────────────────────────────────────────────────────
    socket.on('disconnect', () => {
      redis.srem('online_users', socket.userId).catch(() => {})
      redis.hdel('user_sockets', socket.userId).catch(() => {})
      socket.broadcast.emit('user_offline', { userId: socket.userId })
      logger.debug(`Socket disconnected: ${socket.userId}`)
    })
  })

  logger.info('🔌 Socket.IO initialized')
  return io
}

export const getIO = () => io

// Broadcast property status change to all subscribers
export const broadcastPropertyUpdate = (propertyId, update) => {
  if (io) io.to(`property:${propertyId}`).emit('property_updated', update)
}

// Send notification to specific user
export const sendUserNotification = (userId, notification) => {
  if (io) io.to(`user:${userId}`).emit('notification', notification)
}

export const isUserOnline = async (userId) => {
  const redis = getRedis()
  return !!(await redis.sismember('online_users', userId.toString()))
}
