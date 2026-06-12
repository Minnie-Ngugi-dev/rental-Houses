import { Message, Conversation } from '../models/Message.model.js'
import { User } from '../models/User.model.js'
import { ApiError, ApiResponse, paginate, paginationMeta } from '../utils/ApiResponse.js'
import { getIO } from '../services/socket/socketService.js'

// GET /conversations
export const getConversations = async (req, res) => {
  const conversations = await Conversation.find({
    participants: req.user._id,
    isActive: true,
  })
    .sort({ lastActivity: -1 })
    .populate('participants', 'firstName lastName profileImage role agentProfile.verificationStatus')
    .populate('lastMessage')
    .populate('property', 'title images price location status')
    .lean()

  // Add unread count for current user
  const withUnread = conversations.map(c => ({
    ...c,
    unreadCount: c.unreadCounts?.[req.user._id.toString()] || 0,
    otherParticipant: c.participants.find(p => p._id.toString() !== req.user._id.toString()),
  }))

  res.json(new ApiResponse(200, { conversations: withUnread }))
}

// GET /conversations/:id/messages
export const getMessages = async (req, res) => {
  const { id } = req.params
  const { page = 1, limit = 30 } = req.query
  const { skip, limit: l, page: p } = paginate(page, limit)

  const conv = await Conversation.findOne({ _id: id, participants: req.user._id })
  if (!conv) throw new ApiError(404, 'Conversation not found')

  const [messages, total] = await Promise.all([
    Message.find({ conversationId: id, isDeleted: false })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(l)
      .populate('sender', 'firstName lastName profileImage')
      .populate('propertyRef', 'title images price location status')
      .lean(),
    Message.countDocuments({ conversationId: id, isDeleted: false }),
  ])

  // Mark as read
  await Message.updateMany(
    { conversationId: id, sender: { $ne: req.user._id }, isRead: false },
    { isRead: true, readAt: new Date() }
  )

  // Reset unread counter
  await Conversation.findByIdAndUpdate(id, {
    $set: { [`unreadCounts.${req.user._id}`]: 0 },
  })

  res.json(new ApiResponse(200, {
    messages: messages.reverse(), // chronological order
    pagination: paginationMeta(total, p, l),
  }))
}

// POST /conversations — start or get existing conversation
export const getOrCreateConversation = async (req, res) => {
  const { participantId, propertyId } = req.body

  // Validate participant exists
  const participant = await User.findById(participantId)
  if (!participant) throw new ApiError(404, 'User not found')
  if (participantId === req.user._id.toString()) throw new ApiError(400, 'Cannot message yourself')

  // Look for existing conversation
  let conv = await Conversation.findOne({
    participants: { $all: [req.user._id, participantId] },
    ...(propertyId ? { property: propertyId } : {}),
  })
    .populate('participants', 'firstName lastName profileImage role agentProfile.verificationStatus')
    .populate('property', 'title images price location status')

  if (!conv) {
    conv = await Conversation.create({
      participants: [req.user._id, participantId],
      property: propertyId || undefined,
      type: propertyId ? 'inquiry' : 'direct',
    })
    conv = await conv.populate([
      { path: 'participants', select: 'firstName lastName profileImage role' },
      { path: 'property', select: 'title images price location status' },
    ])
  }

  res.status(201).json(new ApiResponse(201, { conversation: conv }))
}

// POST /conversations/:id/messages (REST fallback for Socket.IO)
export const sendMessage = async (req, res) => {
  const { id } = req.params
  const { content, type = 'text', propertyRef } = req.body

  const conv = await Conversation.findOne({ _id: id, participants: req.user._id })
  if (!conv) throw new ApiError(404, 'Conversation not found')

  const message = await Message.create({
    conversationId: id,
    sender: req.user._id,
    content: content.trim().slice(0, 2000),
    type, propertyRef,
  })

  await message.populate('sender', 'firstName lastName profileImage')

  await Conversation.findByIdAndUpdate(id, {
    lastMessage: message._id,
    lastActivity: new Date(),
    $inc: Object.fromEntries(
      conv.participants
        .filter(p => p.toString() !== req.user._id.toString())
        .map(p => [`unreadCounts.${p}`, 1])
    ),
  })

  // Broadcast via Socket.IO if available
  const io = getIO()
  if (io) io.to(`conv:${id}`).emit('new_message', message)

  res.status(201).json(new ApiResponse(201, { message }))
}

// DELETE /messages/:id
export const deleteMessage = async (req, res) => {
  const message = await Message.findOne({
    _id: req.params.id,
    sender: req.user._id,
  })
  if (!message) throw new ApiError(404, 'Message not found or not yours')

  message.isDeleted = true
  message.content = 'This message was deleted'
  await message.save()

  const io = getIO()
  if (io) io.to(`conv:${message.conversationId}`).emit('message_deleted', { messageId: message._id })

  res.json(new ApiResponse(200, null, 'Message deleted'))
}
