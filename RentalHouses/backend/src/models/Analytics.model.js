import mongoose from 'mongoose'

// Property view events
const propertyViewSchema = new mongoose.Schema({
  property:   { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true },
  viewer:     { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  sessionId:  String,
  ip:         String,
  source:     { type: String, enum: ['search', 'direct', 'recommendation', 'featured', 'share'] },
  duration:   Number, // seconds
  referrer:   String,
  device:     String,
  createdAt:  { type: Date, default: Date.now, expires: 7776000 }, // 90-day TTL
}, { timestamps: false })

propertyViewSchema.index({ property: 1, createdAt: -1 })
propertyViewSchema.index({ viewer: 1, createdAt: -1 })

export const PropertyView = mongoose.model('PropertyView', propertyViewSchema)

// Search queries — for AI training
const searchQuerySchema = new mongoose.Schema({
  user:       { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  sessionId:  String,
  query:      String,
  filters:    mongoose.Schema.Types.Mixed,
  results:    Number,
  clicked:    [{ type: mongoose.Schema.Types.ObjectId, ref: 'Property' }],
  createdAt:  { type: Date, default: Date.now, expires: 2592000 }, // 30-day TTL
}, { timestamps: false })

searchQuerySchema.index({ user: 1 })
searchQuerySchema.index({ createdAt: -1 })

export const SearchQuery = mongoose.model('SearchQuery', searchQuerySchema)

// Agent performance
const agentScoreSchema = new mongoose.Schema({
  agent:              { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  overallScore:       { type: Number, default: 0, min: 0, max: 100 },
  responseRate:       { type: Number, default: 0 },
  avgResponseTime:    { type: Number, default: 0 }, // minutes
  successfulMatches:  { type: Number, default: 0 },
  totalResponses:     { type: Number, default: 0 },
  reviewScore:        { type: Number, default: 0 },
  verificationScore:  { type: Number, default: 0 },
  activityScore:      { type: Number, default: 0 },
  rank:               { type: String, enum: ['bronze', 'silver', 'gold', 'platinum'], default: 'bronze' },
  lastCalculated:     { type: Date, default: Date.now },
}, { timestamps: true })

agentScoreSchema.index({ overallScore: -1 })
agentScoreSchema.index({ agent: 1 })

export const AgentScore = mongoose.model('AgentScore', agentScoreSchema)
