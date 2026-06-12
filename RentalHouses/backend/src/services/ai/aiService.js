import OpenAI from 'openai'
import { cacheGet, cacheSet } from '../../config/redis.js'
import { logger } from '../../config/logger.js'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

// NLP Search Parser
export const parseNaturalLanguageSearch = async (query) => {
  const cacheKey = `nlp:${Buffer.from(query).toString('base64').slice(0, 40)}`
  const cached = await cacheGet(cacheKey)
  if (cached) return cached

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are a Kenyan property search assistant. Parse queries into JSON filters.
Kenyan areas: Westlands, Kilimani, Karen, Lavington, South B, Runda, Parklands, Kasarani, Ruaka, Nyali, Bamburi.
Property types: bedsitter, studio, 1br, 2br, 3br, 4br+, townhouse, maisonette.
Currency: KES. Return ONLY valid JSON with optional fields:
{ "propertyType": string, "county": string, "town": string, "minPrice": number, "maxPrice": number, "bedrooms": number, "amenities": string[], "interpretation": string, "confidence": number }`,
        },
        { role: 'user', content: query },
      ],
      temperature: 0.1,
      max_tokens: 300,
      response_format: { type: 'json_object' },
    })
    const result = JSON.parse(response.choices[0].message.content)
    await cacheSet(cacheKey, result, 3600)
    return result
  } catch (err) {
    logger.warn('NLP parse failed:', err.message)
    return { interpretation: query, confidence: 0 }
  }
}

// AI Listing Description Generator
export const generateListingDescription = async (propertyData) => {
  const { title, propertyType, bedrooms, bathrooms, amenities, location, price } = propertyData
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a professional Kenyan property listing copywriter. Write compelling 100-150 word descriptions. Highlight key features and location benefits for a Kenyan audience.',
        },
        {
          role: 'user',
          content: `Property: ${title}\nType: ${propertyType}, ${bedrooms || 0}bd/${bathrooms || 0}ba\nLocation: ${location?.estate || ''}, ${location?.town}, ${location?.county}\nPrice: KES ${price?.amount?.toLocaleString()}/mo\nAmenities: ${amenities?.join(', ') || 'none'}`,
        },
      ],
      temperature: 0.7,
      max_tokens: 250,
    })
    return response.choices[0].message.content.trim()
  } catch (err) {
    logger.warn('AI description failed:', err.message)
    return null
  }
}

// Price Anomaly Detection
export const analyzePriceAnomaly = (property, marketData) => {
  if (!marketData || marketData.sampleSize < 5) return { isAnomaly: false, confidence: 0 }
  const { amount } = property.price
  const { avgPrice } = marketData
  const lowerBound = avgPrice * 0.3
  const upperBound = avgPrice * 3.0
  const isAnomaly = amount < lowerBound || amount > upperBound
  const deviation = Math.abs(amount - avgPrice) / avgPrice
  return {
    isAnomaly,
    deviation: Math.round(deviation * 100),
    marketAvg: avgPrice,
    reason: amount < lowerBound
      ? `Price KES ${amount.toLocaleString()} is unusually low (avg KES ${avgPrice.toLocaleString()})`
      : amount > upperBound
      ? `Price KES ${amount.toLocaleString()} is unusually high (avg KES ${avgPrice.toLocaleString()})`
      : null,
    confidence: marketData.sampleSize > 20 ? 0.9 : 0.6,
    autoFlag: isAnomaly && marketData.sampleSize > 10,
  }
}

// Scam Signal Detection
export const detectScamSignals = (listing) => {
  const signals = []
  let riskScore = 0
  const text = `${listing.title} ${listing.description}`

  const patterns = [
    [/pay.{0,20}deposit.{0,20}first/i, 'upfront_payment_request', 30],
    [/send.{0,10}money/i, 'money_transfer_request', 25],
    [/western\s*union/i, 'western_union', 40],
    [/wire\s*transfer/i, 'wire_transfer', 35],
    [/owner.{0,20}abroad/i, 'owner_abroad_claim', 20],
    [/military.{0,20}service/i, 'military_claim', 20],
    [/contact.{0,10}whatsapp.{0,10}only/i, 'off_platform_redirect', 15],
  ]

  for (const [regex, type, score] of patterns) {
    if (regex.test(text)) { signals.push({ type, severity: score > 25 ? 'high' : 'medium' }); riskScore += score }
  }

  if (!listing.images?.length) { signals.push({ type: 'no_images', severity: 'medium' }); riskScore += 15 }
  if (!listing.owner?.phone) { signals.push({ type: 'no_contact', severity: 'medium' }); riskScore += 10 }

  const accountAgeDays = listing.owner?.createdAt
    ? (Date.now() - new Date(listing.owner.createdAt)) / 86400000
    : 999
  if (accountAgeDays < 2) { signals.push({ type: 'very_new_account', ageDays: accountAgeDays, severity: 'medium' }); riskScore += 15 }

  return {
    riskScore: Math.min(100, riskScore),
    riskLevel: riskScore >= 50 ? 'high' : riskScore >= 25 ? 'medium' : 'low',
    signals,
    autoFlag: riskScore >= 50,
    requiresReview: riskScore >= 25,
  }
}

// Property Match Scorer
export const scorePropertyMatch = (property, preferences) => {
  let score = 0
  const reasons = []

  if (preferences.budget) {
    const { min = 0, max = Infinity } = preferences.budget
    const price = property.price?.amount || 0
    if (price < min || price > max) return { score: 0, reasons: ['outside budget'] }
    const closeness = 1 - Math.abs(price - (min + max) / 2) / (max - min + 1)
    score += Math.round(30 * closeness); reasons.push('within budget')
  }

  if (preferences.propertyTypes?.includes(property.propertyType)) { score += 25; reasons.push('type match') }
  else if (preferences.propertyTypes?.length) { /* no points */ } else { score += 15 }

  for (const loc of (preferences.preferredLocations || [])) {
    if (loc.town && property.location?.town?.toLowerCase() === loc.town.toLowerCase()) { score += 20; reasons.push('location match'); break }
    if (loc.county && property.location?.county === loc.county) { score += 10; reasons.push('county match'); break }
  }

  if (preferences.bedrooms !== undefined) {
    const diff = Math.abs((property.bedrooms || 0) - preferences.bedrooms)
    if (diff === 0) { score += 15; reasons.push('bedrooms match') }
    else if (diff === 1) score += 8
  } else { score += 10 }

  if (preferences.requiredAmenities?.length) {
    const matched = (preferences.requiredAmenities).filter(a => property.amenities?.includes(a))
    score += Math.round(10 * matched.length / preferences.requiredAmenities.length)
    if (matched.length === preferences.requiredAmenities.length) reasons.push('all amenities')
  }

  if (property.moderationStatus === 'approved') { score += 5; reasons.push('verified') }

  return { score: Math.min(100, score), reasons }
}
