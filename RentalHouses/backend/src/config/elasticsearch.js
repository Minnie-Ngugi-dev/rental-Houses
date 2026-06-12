import { Client } from '@elastic/elasticsearch'

let esClient

export const getES = () => {
  if (!esClient) {
    esClient = new Client({
      node: process.env.ELASTICSEARCH_URL || 'http://localhost:9200',
      auth: process.env.ELASTICSEARCH_USERNAME ? {
        username: process.env.ELASTICSEARCH_USERNAME,
        password: process.env.ELASTICSEARCH_PASSWORD,
      } : undefined,
      maxRetries: 3,
      requestTimeout: 30000,
    })
  }
  return esClient
}

export const PROPERTY_INDEX = 'nyumba_properties'

// Create index with mappings
export const ensurePropertyIndex = async () => {
  const es = getES()
  try {
    const exists = await es.indices.exists({ index: PROPERTY_INDEX })
    if (exists) return

    await es.indices.create({
      index: PROPERTY_INDEX,
      body: {
        settings: {
          number_of_shards: 3,
          number_of_replicas: 1,
          analysis: {
            analyzer: {
              kenyan_text: {
                type: 'custom',
                tokenizer: 'standard',
                filter: ['lowercase', 'stop', 'snowball'],
              },
            },
          },
        },
        mappings: {
          properties: {
            id:           { type: 'keyword' },
            title:        { type: 'text', analyzer: 'kenyan_text', boost: 3 },
            description:  { type: 'text', analyzer: 'kenyan_text' },
            propertyType: { type: 'keyword' },
            price:        { type: 'float' },
            bedrooms:     { type: 'integer' },
            bathrooms:    { type: 'integer' },
            status:       { type: 'keyword' },
            isVerified:   { type: 'boolean' },
            isFeatured:   { type: 'boolean' },
            amenities:    { type: 'keyword' },
            county:       { type: 'keyword' },
            town:         { type: 'text', fields: { keyword: { type: 'keyword' } } },
            estate:       { type: 'text', fields: { keyword: { type: 'keyword' } } },
            location: {
              type: 'geo_point',
            },
            score:        { type: 'float' },
            viewCount:    { type: 'integer' },
            saveCount:    { type: 'integer' },
            createdAt:    { type: 'date' },
            updatedAt:    { type: 'date' },
          },
        },
      },
    })
    console.log('✅ Elasticsearch property index created')
  } catch (err) {
    console.warn('⚠️  ES index setup:', err.message)
  }
}
