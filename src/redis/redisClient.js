/**
 * redis/redisClient.js — Redis Connection
 * ─────────────────────────────────────────────────
 * Uses ioredis to connect to Redis.
 * Exports:
 *  - redisClient  → the connected ioredis instance
 *  - connectRedis → async function to establish connection (called at startup)
 *  - cacheSet     → helper: set a key with optional TTL (seconds)
 *  - cacheGet     → helper: get a key (returns null if missing)
 *  - cacheDel     → helper: delete a key
 */

import Redis from 'ioredis';
import config from '../config/index.js';

// Create the Redis client with config values
const redisClient = config.redis.enabled 
  ? new Redis({
      host:     config.redis.host,
      port:     config.redis.port,
      password: config.redis.password || undefined,
      db:       config.redis.db,
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
      retryStrategy: () => null,
    })
  : null;

let redisAvailable = false;

// ─── Event Listeners ─────────────────────────
if (redisClient) {
  redisClient.on('connect',      ()    => { redisAvailable = true;  console.log('✅ Redis connected'); });
  redisClient.on('error',        (err) => { redisAvailable = false; console.error('❌ Redis error:', err.message); });
  redisClient.on('close',        ()    => { redisAvailable = false; });
  redisClient.on('reconnecting', ()    => console.log('🔄 Redis reconnecting...'));
}

/**
 * Called at app startup.
 */
export const connectRedis = async () => {
  if (!config.redis.enabled) {
    console.log('ℹ️  Redis is disabled. Skipping connection.');
    return;
  }
  try {
    await redisClient.connect();
    console.log('✅ Redis connected');
  } catch (err) {
    console.warn('⚠️  Redis unavailable — caching disabled:', err.message);
  }
};

// ─── Cache Helper Utilities ──────────────────
// Each helper silently skips when Redis is not available.

/**
 * Set a value in Redis.
 * @param {string} key
 * @param {*}      value  - Will be JSON-stringified
 * @param {number} ttl    - Expiry in seconds (default: 1 hour)
 */
export const cacheSet = async (key, value, ttl = 3600) => {
  if (!redisAvailable) return;
  try {
    await redisClient.set(key, JSON.stringify(value), 'EX', ttl);
  } catch (err) {
    console.error('Redis cacheSet error:', err.message);
  }
};

/**
 * Get a value from Redis.
 * @param {string} key
 * @returns {Promise<*|null>} — Parsed JSON value, or null if not found
 */
export const cacheGet = async (key) => {
  if (!redisAvailable) return null;
  try {
    const data = await redisClient.get(key);
    return data ? JSON.parse(data) : null;
  } catch (err) {
    console.error('Redis cacheGet error:', err.message);
    return null;
  }
};

/**
 * Delete a key from Redis.
 * @param {string} key
 */
export const cacheDel = async (key) => {
  if (!redisAvailable) return;
  try {
    await redisClient.del(key);
  } catch (err) {
    console.error('Redis cacheDel error:', err.message);
  }
};

export { redisClient };
