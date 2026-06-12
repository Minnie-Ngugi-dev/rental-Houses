import { Property } from '../models/Property.model.js'
import { Favorite, Notification } from '../models/index.js'
import { ApiError, ApiResponse, paginate, paginationMeta } from '../utils/ApiResponse.js'
import { searchProperties } from '../services/search/searchService.js'
import { indexProperty, removeFromIndex } from '../services/search/searchService.js'
import { detectScamSignals, analyzePriceAnomaly } from '../services/ai/aiService.js'
import { broadcastPropertyUpdate } from '../services/socket/socketService.js'
import { cacheDelPattern } from '../config/redis.js'
import { PropertyView } from '../models/Analytics.model.js'
import { logger } from '../config/logger.js'

// GET /properties — Advanced search via Elasticsearch
export const getProperties = async (req, res) => {
  const result = await searchProperties(req.query, { userId: req.user?._id })
  res.json(new ApiResponse(200, result))
}

// GET /properties/:id
export const getProperty = async (req, res) => {
  const property = await Property.findById(req.params.id)
    .populate('owner', 'firstName lastName profileImage rating phone bio location createdAt agentProfile.verificationStatus')
    .populate('agent', 'firstName lastName profileImage agentProfile.verificationStatus rating')

  if (!property) throw new ApiError(404, 'Property not found')
  if (property.moderationStatus !== 'approved') {
    if (!req.user || (property.owner._id.toString() !== req.user._id.toString() && req.user.role !== 'admin')) {
      throw new ApiError(404, 'Property not found')
    }
  }

  // Track view (non-blocking)
  Property.findByIdAndUpdate(req.params.id, { $inc: { viewCount: 1 } }).exec()
  if (req.user) {
    PropertyView.create({
      property: property._id,
      viewer: req.user._id,
      source: req.query.source || 'direct',
      device: req.headers['user-agent']?.includes('Mobile') ? 'mobile' : 'desktop',
    }).catch(() => {})
  }

  let isSaved = false
  if (req.user) {
    const fav = await Favorite.findOne({ user: req.user._id, property: property._id })
    isSaved = !!fav
  }

  const similar = await Property.find({
    _id: { $ne: property._id },
    propertyType: property.propertyType,
    'location.town': property.location.town,
    moderationStatus: 'approved',
    status: 'vacant',
  }).limit(4).select('title images price location propertyType bedrooms rating status').lean()

  res.json(new ApiResponse(200, { property, isSaved, similar }))
}

// POST /properties
export const createProperty = async (req, res) => {
  const property = await Property.create({ ...req.body, owner: req.user._id })

  // Run AI scam check async
  setImmediate(async () => {
    try {
      const populatedProp = await Property.findById(property._id).populate('owner', 'phone createdAt').lean()
      const scamResult = detectScamSignals(populatedProp)

      if (scamResult.requiresReview) {
        await Property.findByIdAndUpdate(property._id, {
          'metadata.scamRisk': scamResult.riskLevel,
          'metadata.scamScore': scamResult.riskScore,
        })
        logger.info(`Scam check flagged property ${property._id}: score=${scamResult.riskScore}`)
      }

      // Price anomaly check
      const marketData = await Property.aggregate([
        { $match: { 'location.town': property.location?.town, propertyType: property.propertyType, moderationStatus: 'approved' } },
        { $group: { _id: null, avgPrice: { $avg: '$price.amount' }, sampleSize: { $sum: 1 } } },
      ])
      const priceResult = analyzePriceAnomaly(property, marketData[0])
      if (priceResult.autoFlag) {
        await Property.findByIdAndUpdate(property._id, { moderationStatus: 'flagged' })
        logger.warn(`Price anomaly auto-flagged property ${property._id}`)
      }
    } catch (err) {
      logger.warn('Background scam check failed:', err.message)
    }
  })

  res.status(201).json(new ApiResponse(201, { property }, 'Property submitted for review'))
}

// PUT /properties/:id
export const updateProperty = async (req, res) => {
  const property = await Property.findById(req.params.id)
  if (!property) throw new ApiError(404, 'Property not found')
  if (property.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new ApiError(403, 'Not authorized to edit this property')
  }

  Object.assign(property, req.body)
  if (req.user.role !== 'admin') property.moderationStatus = 'pending'
  await property.save()

  // Update search index
  indexProperty(property.toObject()).catch(() => {})
  cacheDelPattern('search:*').catch(() => {})

  res.json(new ApiResponse(200, { property }, 'Property updated'))
}

// DELETE /properties/:id
export const deleteProperty = async (req, res) => {
  const property = await Property.findById(req.params.id)
  if (!property) throw new ApiError(404, 'Property not found')
  if (property.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new ApiError(403, 'Not authorized')
  }
  await property.deleteOne()
  removeFromIndex(req.params.id).catch(() => {})
  res.json(new ApiResponse(200, null, 'Property deleted'))
}

// PATCH /properties/:id/status
export const updateStatus = async (req, res) => {
  const { status } = req.body
  const property = await Property.findOneAndUpdate(
    { _id: req.params.id, owner: req.user._id },
    { status },
    { new: true }
  )
  if (!property) throw new ApiError(404, 'Property not found or unauthorized')

  // Real-time broadcast
  broadcastPropertyUpdate(req.params.id, { status, propertyId: req.params.id })
  indexProperty(property.toObject()).catch(() => {})

  res.json(new ApiResponse(200, { status: property.status }, 'Status updated'))
}

// GET /properties/my-listings
export const getMyListings = async (req, res) => {
  const { page = 1, limit = 12, status, moderationStatus } = req.query
  const { skip, limit: l, page: p } = paginate(page, limit)
  const filter = { owner: req.user._id }
  if (status) filter.status = status
  if (moderationStatus) filter.moderationStatus = moderationStatus

  const [properties, total] = await Promise.all([
    Property.find(filter).sort({ createdAt: -1 }).skip(skip).limit(l).lean(),
    Property.countDocuments(filter),
  ])
  res.json(new ApiResponse(200, { properties, pagination: paginationMeta(total, p, l) }))
}

// GET /properties/:id/analytics
export const getPropertyAnalytics = async (req, res) => {
  const property = await Property.findOne({ _id: req.params.id, owner: req.user._id })
  if (!property) throw new ApiError(404, 'Property not found or unauthorized')

  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 3600000)
  const [dailyViews, deviceSplit, sourceSplit] = await Promise.all([
    PropertyView.aggregate([
      { $match: { property: property._id, createdAt: { $gte: sevenDaysAgo } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    PropertyView.aggregate([
      { $match: { property: property._id } },
      { $group: { _id: '$device', count: { $sum: 1 } } },
    ]),
    PropertyView.aggregate([
      { $match: { property: property._id } },
      { $group: { _id: '$source', count: { $sum: 1 } } },
    ]),
  ])

  res.json(new ApiResponse(200, {
    propertyId: req.params.id,
    totals: { views: property.viewCount, saves: property.saveCount, inquiries: property.inquiryCount },
    dailyViews,
    deviceSplit,
    sourceSplit,
  }))
}
