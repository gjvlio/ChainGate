const Redis = require('ioredis');

// Redis connection configuration
const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
  password: process.env.REDIS_PASSWORD || undefined,
  retryStrategy(times) {
    const delay = Math.min(times * 50, 2000);
    return delay;
  },
  maxRetriesPerRequest: 3,
  enableReadyCheck: true,
  lazyConnect: false,
});

redis.on('connect', () => {
  console.log('✅ Redis connected successfully');
});

redis.on('error', (err) => {
  console.error('❌ Redis connection error:', err.message);
});

redis.on('reconnecting', () => {
  console.log('🔄 Redis reconnecting...');
});

/**
 * Cache helpers
 */
const cache = {
  /**
   * Get cached data
   */
  async get(key) {
    try {
      const data = await redis.get(key);
      return data ? JSON.parse(data) : null;
    } catch (err) {
      console.error(`Redis GET error for key ${key}:`, err);
      return null;
    }
  },

  /**
   * Set cached data with TTL
   */
  async set(key, value, ttlSeconds = 3600) {
    try {
      await redis.setex(key, ttlSeconds, JSON.stringify(value));
      return true;
    } catch (err) {
      console.error(`Redis SET error for key ${key}:`, err);
      return false;
    }
  },

  /**
   * Delete cached data
   */
  async del(key) {
    try {
      await redis.del(key);
      return true;
    } catch (err) {
      console.error(`Redis DEL error for key ${key}:`, err);
      return false;
    }
  },

  /**
   * Increment counter with TTL
   */
  async increment(key, ttlSeconds = 3600) {
    try {
      const value = await redis.incr(key);
      // Set TTL only on first increment
      if (value === 1) {
        await redis.expire(key, ttlSeconds);
      }
      return value;
    } catch (err) {
      console.error(`Redis INCR error for key ${key}:`, err);
      return 0;
    }
  },

  /**
   * Check if key exists
   */
  async exists(key) {
    try {
      return (await redis.exists(key)) === 1;
    } catch (err) {
      console.error(`Redis EXISTS error for key ${key}:`, err);
      return false;
    }
  },

  /**
   * Get remaining TTL
   */
  async ttl(key) {
    try {
      return await redis.ttl(key);
    } catch (err) {
      console.error(`Redis TTL error for key ${key}:`, err);
      return -1;
    }
  },

  /**
   * Add to sorted set (for tracking patterns)
   */
  async zadd(key, score, member, ttlSeconds = 86400) {
    try {
      await redis.zadd(key, score, member);
      await redis.expire(key, ttlSeconds);
      return true;
    } catch (err) {
      console.error(`Redis ZADD error for key ${key}:`, err);
      return false;
    }
  },

  /**
   * Get sorted set range
   */
  async zrange(key, start = 0, end = -1) {
    try {
      return await redis.zrange(key, start, end);
    } catch (err) {
      console.error(`Redis ZRANGE error for key ${key}:`, err);
      return [];
    }
  },

  /**
   * Count items in sorted set within score range
   */
  async zcount(key, min, max) {
    try {
      return await redis.zcount(key, min, max);
    } catch (err) {
      console.error(`Redis ZCOUNT error for key ${key}:`, err);
      return 0;
    }
  },

  /**
   * Add to set
   */
  async sadd(key, ...members) {
    try {
      await redis.sadd(key, ...members);
      return true;
    } catch (err) {
      console.error(`Redis SADD error for key ${key}:`, err);
      return false;
    }
  },

  /**
   * Check if member exists in set
   */
  async sismember(key, member) {
    try {
      return (await redis.sismember(key, member)) === 1;
    } catch (err) {
      console.error(`Redis SISMEMBER error for key ${key}:`, err);
      return false;
    }
  },

  /**
   * Get all members of set
   */
  async smembers(key) {
    try {
      return await redis.smembers(key);
    } catch (err) {
      console.error(`Redis SMEMBERS error for key ${key}:`, err);
      return [];
    }
  },
};

/**
 * Rate limiting helper
 */
const rateLimit = {
  /**
   * Check if rate limit is exceeded
   * @param {string} key - Rate limit key
   * @param {number} maxAttempts - Maximum attempts allowed
   * @param {number} windowSeconds - Time window in seconds
   * @returns {Promise<{allowed: boolean, remaining: number, resetIn: number}>}
   */
  async check(key, maxAttempts, windowSeconds) {
    try {
      const current = await cache.increment(key, windowSeconds);
      const ttl = await cache.ttl(key);
      
      return {
        allowed: current <= maxAttempts,
        remaining: Math.max(0, maxAttempts - current),
        resetIn: ttl > 0 ? ttl : windowSeconds,
        current,
      };
    } catch (err) {
      console.error(`Rate limit check error for key ${key}:`, err);
      return { allowed: true, remaining: maxAttempts, resetIn: windowSeconds, current: 0 };
    }
  },

  /**
   * Reset rate limit for a key
   */
  async reset(key) {
    return cache.del(key);
  },
};

module.exports = { redis, cache, rateLimit };
