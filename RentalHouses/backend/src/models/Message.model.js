import mongoose from 'mongoose'

const messageSchema = new mongoose.Schema({
  conversationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation', required: true },
  sender:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type:           { type: String, enum: ['text', 'image', 'property_card', 'system'], default: 'text' },
  content:        { type: String, required: true, maxlength: 2000 },
  attachments: [{
    url: String, publicId: String, type: { type: String, enum: ['image', 'document'] },
  }],
  propertyRef:    { type: mongoose.Schema.Types.ObjectId, ref: 'Property' },
  isRead:         { type: Boolean, default: false },
  readAt:         Date,
  isDeleted:      { type: Boolean, default: false },
  metadata:       mongoose.Schema.Types.Mixed,
}, { timestamps: true })

messageSchema.index({ conversationId: 1, createdAt: -1 })
messageSchema.index({ sender: 1 })

export const Message = mongoose.model('Message', messageSchema)


const conversationSchema = new mongoose.Schema({
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }],
  property:     { type: mongoose.Schema.Types.ObjectId, ref: 'Property' },
  lastMessage:  { type: mongoose.Schema.Types.ObjectId, ref: 'Message' },
  lastActivity: { type: Date, default: Date.now },
  unreadCounts: mongoose.Schema.Types.Mixed, // { userId: count }
  isActive:     { type: Boolean, default: true },
  type:         { type: String, enum: ['direct', 'inquiry'], default: 'inquiry' },
}, { timestamps: true })

conversationSchema.index({ participants: 1 })
conversationSchema.index({ lastActivity: -1 })
conversationSchema.index({ participants: 1, property: 1 }, { unique: true, sparse: true })

export const Conversation = mongoose.model('Conversation', conversationSchema)
