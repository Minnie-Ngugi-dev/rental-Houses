import { getES, PROPERTY_INDEX } from '../../config/elasticsearch.js'
import { cacheGet, cacheSet } from '../../config/redis.js'
import { logger } from '../../config/logger.js'
import { Property } from '../../models/Property.model.js'

// Index a single property into Elasticsearch
export const indexProperty = async (property) => {
  const es = getES()
  try {
    await es.index({
      index: PROPERTY_INDEX,
      id: property._id.toString(),
      document: {
        id:           property._id.toString(),
        title:        property.title,
        description:  property.description,
        propertyType: property.propertyType,
        price:        property.price?.amount,
        bedrooms:     property.bedrooms,
        bathrooms:    property.bathrooms,
        status:       property.status,
        isVerified:   property.moderationStatus === 'approved',
        isFeatured:   property.isFeatured,
        amenities:    property.amenities,
        county:       property.location?.county,
        town:         property.location?.town,
        estate:       property.location?.estate,
        location:     property.location?.coordinates?.coordinates
          ? { lat: property.location.coordinates.coordinates[1], lon: property.location.coordinates.coordinates[0] }
          : undefined,
        score:        property.rating?.average || 0,
        viewCount:    property.viewCount || 0,
        saveCount:    property.saveCount || 0,
        createdAt:    property.createdAt,
        updatedAt:    property.updatedAt,
      },
    })
  } catch (err) {
    logger.warn('ES index failed for property:', property._id, err.message)
  }
}

// Remove property from index
export const removeFromIndex = async (propertyId) => {
  const es = getES()
  try {
    await es.delete({ index: PROPERTY_INDEX, id: propertyId.toString() })
  } catch (err) {
    logger.warn('ES delete failed:', err.message)
  }
}

// Advanced search with Elasticsearch
export const searchProperties = async (filters = {}, options = {}) => {
  const {
    q, county, town, propertyType, minPrice, maxPrice,
    bedrooms, amenities, status = 'vacant', sortBy = 'relevance',
    lat, lng, radiusKm = 10, page = 1, limit = 12,
  } = filters

  const cacheKey = `search:${JSON.stringify({ ...filters, page, limit })}`
  const cached = await cacheGet(cacheKey)
  if (cached && !options.skipCache) return cached

  const es = getES()
  const from = (page - 1) * limit

  // Build query
  const must = []
  const filter = []

  // Full-text search
  if (q) {
    must.push({
      multi_match: {
        query: q,
        fields: ['title^3', 'description', 'town^2', 'estate^2'],
        type: 'best_fields',
        fuzziness: 'AUTO',
      },
    })
  }

  // Status filter
  if (status) filter.push({ term: { status } })

  // Only approved listings
  filter.push({ term: { isVerified: true } })

  // Location filters
  if (county) filter.push({ term: { county } })
  if (town) filter.push({ term: { 'town.keyword': town } })

  // Property type
  if (propertyType) filter.push({ term: { propertyType } })

  // Bedrooms
  if (bedrooms !== undefined) filter.push({ term: { bedrooms: parseInt(bedrooms) } })

  // Price range
  if (minPrice || maxPrice) {
    const range = {}
    if (minPrice) range.gte = Number(minPrice)
    if (maxPrice) range.lte = Number(maxPrice)
    filter.push({ range: { price: range } })
  }

  // Amenities
  if (amenities?.length) {
    const amenityList = Array.isArray(amenities) ? amenities : amenities.split(',')
    filter.push({ terms_set: { amenities: { terms: amenityList, minimum_should_match_script: { source: 'params.num_terms', params: { num_terms: 1 } } } } })
  }

  // Geo search
  let geoQuery = {}
  if (lat && lng) {
    geoQuery = {
      filter: {
        geo_distance: {
          distance: `${radiusKm}km`,
          location: { lat: parseFloat(lat), lon: parseFloat(lng) },
        },
      },
    }
  }

  // Sort
  const sortOptions = {
    relevance: must.length ? [{ _score: 'desc' }] : [{ createdAt: 'desc' }],
    newest: [{ createdAt: 'desc' }],
    oldest: [{ createdAt: 'asc' }],
    price_asc:  [{ price: 'asc' }],
    price_desc: [{ price: 'desc' }],
    rating:     [{ score: 'desc' }],
    popular:    [{ viewCount: 'desc' }],
  }

  // Boost verified and featured listings
  const functionScore = {
    functions: [
      { filter: { term: { isFeatured: true } }, weight: 2 },
      { filter: { term: { isVerified: true } }, weight: 1.5 },
      { field_value_factor: { field: 'score', factor: 0.3, missing: 0 } },
    ],
    score_mode: 'multiply',
    boost_mode: 'multiply',
  }

  try {
    const response = await es.search({
      index: PROPERTY_INDEX,
      from,
      size: limit,
      query: {
        function_score: {
          query: {
            bool: {
              must: must.length ? must : [{ match_all: {} }],
              filter,
              ...geoQuery,
            },
          },
          ...functionScore,
        },
      },
      sort: sortBy !== 'relevance' ? sortOptions[sortBy] : undefined,
      highlight: q ? {
        fields: {
          title:       { number_of_fragments: 0 },
          description: { fragment_size: 150, number_of_fragments: 1 },
        },
      } : undefined,
      aggs: {
        price_stats:   { stats: { field: 'price' } },
        type_counts:   { terms: { field: 'propertyType', size: 10 } },
        county_counts: { terms: { field: 'county', size: 10 } },
      },
    })

    const hits = response.hits.hits
    const propertyIds = hits.map(h => h._id)

    // Fetch full docs from MongoDB (ES has partial data)
    const properties = await Property.find({ _id: { $in: propertyIds } })
      .populate('owner', 'firstName lastName profileImage rating phone agentProfile.verificationStatus')
      .lean()

    // Preserve ES ranking order
    const propertyMap = new Map(properties.map(p => [p._id.toString(), p]))
    const orderedProperties = propertyIds
      .map(id => propertyMap.get(id))
      .filter(Boolean)
      .map((p, i) => ({
        ...p,
        _searchScore: hits[i]?._score,
        _highlights: hits[i]?.highlight,
      }))

    const result = {
      properties: orderedProperties,
      pagination: {
        total: response.hits.total.value,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(response.hits.total.value / limit),
      },
      aggregations: {
        priceRange: response.aggregations?.price_stats,
        typeBreakdown: response.aggregations?.type_counts?.buckets,
        countyBreakdown: response.aggregations?.county_counts?.buckets,
      },
    }

    await cacheSet(cacheKey, result, 120) // 2-min cache
    return result
  } catch (err) {
    logger.error('ES search failed, falling back to MongoDB:', err.message)
    return mongoFallbackSearch(filters, page, limit)
  }
}

// MongoDB fallback when ES is unavailable
const mongoFallbackSearch = async (filters, page, limit) => {
  const { q, county, town, propertyType, minPrice, maxPrice, bedrooms, status } = filters
  const query = { moderationStatus: 'approved' }

  if (status) query.status = status
  if (county) query['location.county'] = { $regex: county, $options: 'i' }
  if (town) query['location.town'] = { $regex: town, $options: 'i' }
  if (propertyType) query.propertyType = propertyType
  if (bedrooms) query.bedrooms = parseInt(bedrooms)
  if (q) query.$text = { $search: q }
  if (minPrice || maxPrice) {
    query['price.amount'] = {}
    if (minPrice) query['price.amount'].$gte = Number(minPrice)
    if (maxPrice) query['price.amount'].$lte = Number(maxPrice)
  }

  const skip = (page - 1) * limit
  const [properties, total] = await Promise.all([
    Property.find(query).sort({ isFeatured: -1, createdAt: -1 }).skip(skip).limit(limit)
      .populate('owner', 'firstName lastName profileImage rating phone').lean(),
    Property.countDocuments(query),
  ])
  return { properties, pagination: { total, page, limit, pages: Math.ceil(total / limit) }, fallback: true }
}

// Sync all approved properties to ES (run periodically)
export const reindexAll = async () => {
  const es = getES()
  const properties = await Property.find({ moderationStatus: 'approved' }).lean()
  const operations = properties.flatMap(p => [
    { index: { _index: PROPERTY_INDEX, _id: p._id.toString() } },
    {
      title: p.title, description: p.description, propertyType: p.propertyType,
      price: p.price?.amount, bedrooms: p.bedrooms, status: p.status,
      isVerified: true, isFeatured: p.isFeatured, amenities: p.amenities,
      county: p.location?.county, town: p.location?.town, estate: p.location?.estate,
      location: p.location?.coordinates?.coordinates
        ? { lat: p.location.coordinates.coordinates[1], lon: p.location.coordinates.coordinates[0] }
        : undefined,
      score: p.rating?.average || 0, viewCount: p.viewCount || 0,
      createdAt: p.createdAt, updatedAt: p.updatedAt,
    },
  ])

  if (operations.length) {
    const { errors } = await es.bulk({ operations })
    if (errors) logger.warn('Some ES bulk index operations failed')
  }
  logger.info(`Reindexed ${properties.length} properties in Elasticsearch`)
  return properties.length
}
