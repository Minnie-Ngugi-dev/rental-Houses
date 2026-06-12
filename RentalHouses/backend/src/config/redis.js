import Redis from 'ioredis'

let redisClient = null;

export const getRedis = () => {
  if (!redisClient) {
    console.warn("⚠️ Redis disabled (running in no-cache mode)");
    redisClient = {
      get: async () => null,
      setex: async () => {},
      del: async () => {},
      keys: async () => [],
      pipeline: () => ({
        incr: () => {},
        expire: () => {},
        exec: async () => [[null, 1]],
      }),
    };
  }
  return redisClient;
};

// Cache helpers
export const cacheGet = async (key) => {
  const redis = getRedis()
  try {
    const val = await redis.get(key)
    return val ? JSON.parse(val) : null
  } catch { return null }
}

export const cacheSet = async (key, value, ttlSeconds = 300) => {
  const redis = getRedis()
  try {
    await redis.setex(key, ttlSeconds, JSON.stringify(value))
  } catch (err) {
    console.warn('Cache set failed:', err.message)
  }
}

export const cacheDel = async (...keys) => {
  const redis = getRedis()
  try { await redis.del(...keys) } catch {}
}

export const cacheDelPattern = async (pattern) => {
  const redis = getRedis()
  try {
    const keys = await redis.keys(pattern)
    if (keys.length) await redis.del(...keys)
  } catch {}
}

// Session management
export const setSession = (userId, data, ttl = 86400 * 30) =>
  cacheSet(`session:${userId}`, data, ttl)

export const getSession = (userId) => cacheGet(`session:${userId}`)

export const deleteSession = (userId) => cacheDel(`session:${userId}`)

// Rate limiting helpers
export const incrWithExpiry = async (key, ttl = 60) => {
  const redis = getRedis()
  const pipe = redis.pipeline()
  pipe.incr(key)
  pipe.expire(key, ttl)
  const results = await pipe.exec()
  return results[0][1]
}
