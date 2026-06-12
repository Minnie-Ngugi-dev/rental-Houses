import { parseNaturalLanguageSearch, generateListingDescription, detectScamSignals, analyzePriceAnomaly, scorePropertyMatch } from '../services/ai/aiService.js'
import { searchProperties } from '../services/search/searchService.js'
import { Property } from '../models/Property.model.js'
import { HouseRequest } from '../models/index.js'
import { ApiError, ApiResponse } from '../utils/ApiResponse.js'
import { cacheGet, cacheSet } from '../config/redis.js'
import { SearchQuery } from '../models/Analytics.model.js'

// POST /ai/search — Natural language property search
export const naturalLanguageSearch = async (req, res) => {
  const { query, page = 1, limit = 12 } = req.body
  if (!query?.trim()) throw new ApiError(400, 'Search query required')

  // Parse NL query into structured filters
  const parsedFilters = await parseNaturalLanguageSearch(query)

  // Track search for analytics
  SearchQuery.create({
    user: req.user?._id,
    query,
    filters: parsedFilters,
  }).catch(() => {})

  // Execute search with parsed filters
  const results = await searchProperties({
    ...parsedFilters,
    q: parsedFilters.confidence < 0.5 ? query : undefined, // fallback to text search if low confidence
    page,
    limit,
  })

  res.json(new ApiResponse(200, {
    ...results,
    parsed: parsedFilters,
    aiPowered: true,
  }))
}

// POST /ai/generate-description — Generate listing description for landlords
export const generateDescription = async (req, res) => {
  const propertyData = req.body
  if (!propertyData.title || !propertyData.propertyType) {
    throw new ApiError(400, 'Property title and type required')
  }

  const description = await generateListingDescription(propertyData)
  if (!description) throw new ApiError(503, 'AI service temporarily unavailable')

  res.json(new ApiResponse(200, { description, wordCount: description.split(' ').length }))
}

// POST /ai/match-properties — Smart property matching for tenant requests
export const matchPropertiesForRequest = async (req, res) => {
  const { requestId, limit = 10 } = req.body

  const request = await HouseRequest.findById(requestId)
  if (!request) throw new ApiError(404, 'House request not found')
  if (request.tenant.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Not your request')
  }

  const cacheKey = `match:${requestId}`
  const cached = await cacheGet(cacheKey)
  if (cached) return res.json(new ApiResponse(200, { matches: cached, cached: true }))

  // Get candidate properties
  const candidates = await Property.find({
    moderationStatus: 'approved',
    status: 'vacant',
    'price.amount': { $gte: request.budget.min, $lte: request.budget.max },
  }).populate('owner', 'firstName lastName profileImage rating').limit(100).lean()

  // Score each property
  const scored = candidates
    .map(p => ({
      property: p,
      ...scorePropertyMatch(p, {
        budget: request.budget,
        propertyTypes: request.propertyTypes,
        preferredLocations: request.preferredLocations,
        bedrooms: request.bedrooms,
        requiredAmenities: request.requiredAmenities,
      }),
    }))
    .filter(m => m.score > 20)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)

  await cacheSet(cacheKey, scored, 1800) // 30-min cache

  res.json(new ApiResponse(200, {
    matches: scored,
    totalCandidates: candidates.length,
    requestId,
  }))
}

// POST /ai/analyze-scam — Run scam analysis on a property
export const analyzeScamRisk = async (req, res) => {
  const property = await Property.findById(req.params.id).populate('owner', 'phone createdAt')
  if (!property) throw new ApiError(404, 'Property not found')

  // Only admin or owner can request analysis
  if (req.user.role !== 'admin' && property.owner._id.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Not authorized')
  }

  const scamResult = detectScamSignals(property.toObject())

  // Get market data for price analysis
  const marketData = await Property.aggregate([
    {
      $match: {
        'location.town': property.location.town,
        propertyType: property.propertyType,
        moderationStatus: 'approved',
        _id: { $ne: property._id },
      },
    },
    {
      $group: {
        _id: null,
        avgPrice: { $avg: '$price.amount' },
        minPrice: { $min: '$price.amount' },
        maxPrice: { $max: '$price.amount' },
        sampleSize: { $sum: 1 },
      },
    },
  ])

  const priceAnalysis = analyzePriceAnomaly(property.toObject(), marketData[0] || null)

  if (priceAnalysis.isAnomaly) {
    scamResult.signals.push({ type: 'price_anomaly', severity: 'high', detail: priceAnalysis.reason })
    scamResult.riskScore = Math.min(100, scamResult.riskScore + 20)
  }

  // Auto-flag high-risk listings
  if (scamResult.autoFlag && req.user.role === 'admin') {
    await Property.findByIdAndUpdate(req.params.id, { moderationStatus: 'flagged' })
  }

  res.json(new ApiResponse(200, { scamAnalysis: scamResult, priceAnalysis }))
}

// GET /ai/price-insights/:town/:type — Price intelligence for a location+type
export const getPriceInsights = async (req, res) => {
  const { town, type } = req.params
  const cacheKey = `price:${town}:${type}`
  const cached = await cacheGet(cacheKey)
  if (cached) return res.json(new ApiResponse(200, cached))

  const stats = await Property.aggregate([
    {
      $match: {
        'location.town': { $regex: town, $options: 'i' },
        propertyType: type,
        moderationStatus: 'approved',
        status: { $in: ['vacant', 'occupied'] },
      },
    },
    {
      $group: {
        _id: null,
        avg:    { $avg: '$price.amount' },
        min:    { $min: '$price.amount' },
        max:    { $max: '$price.amount' },
        median: { $avg: '$price.amount' }, // approximation
        count:  { $sum: 1 },
      },
    },
  ])

  const result = {
    town, type,
    stats: stats[0] ? {
      average:    Math.round(stats[0].avg),
      minimum:    stats[0].min,
      maximum:    stats[0].max,
      sampleSize: stats[0].count,
      priceRange: { low: Math.round(stats[0].avg * 0.8), high: Math.round(stats[0].avg * 1.2) },
    } : null,
  }

  if (result.stats) await cacheSet(cacheKey, result, 3600)
  res.json(new ApiResponse(200, result))
}

// GET /ai/recommendations — Personalized property recommendations
export const getRecommendations = async (req, res) => {
  const { limit = 8 } = req.query

  // Get user's recent activity for personalization
  const { SearchQuery: SQ } = await import('../models/Analytics.model.js')
  const recentSearches = await SQ.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(5).lean()

  let baseFilters = { moderationStatus: 'approved', status: 'vacant' }

  // Extract preferences from recent searches
  if (recentSearches.length > 0) {
    const locations = recentSearches.flatMap(s => s.filters?.town ? [s.filters.town] : [])
    const types = recentSearches.flatMap(s => s.filters?.propertyType ? [s.filters.propertyType] : [])
    const maxPrices = recentSearches.flatMap(s => s.filters?.maxPrice ? [s.filters.maxPrice] : [])

    if (locations.length) baseFilters['location.town'] = { $in: [...new Set(locations)] }
    if (types.length) baseFilters.propertyType = { $in: [...new Set(types)] }
    if (maxPrices.length) baseFilters['price.amount'] = { $lte: Math.max(...maxPrices) }
  }

  const properties = await Property.find(baseFilters)
    .sort({ isFeatured: -1, 'rating.average': -1, createdAt: -1 })
    .limit(parseInt(limit))
    .populate('owner', 'firstName lastName profileImage rating')
    .lean()

  res.json(new ApiResponse(200, {
    recommendations: properties,
    personalized: recentSearches.length > 0,
    basedOn: recentSearches.length > 0 ? 'your recent searches' : 'featured properties',
  }))
}
