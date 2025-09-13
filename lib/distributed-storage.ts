// Distributed storage interface for rate limiting and DDoS protection
// This provides a Redis-like interface that can be implemented with actual Redis in production

interface StorageItem {
  value: any;
  expiry?: number;
}

class InMemoryDistributedStorage {
  private storage: Map<string, StorageItem> = new Map();
  private cleanupInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.startCleanup();
  }

  async get(key: string): Promise<any> {
    const item = this.storage.get(key);

    if (!item) return null;

    if (item.expiry && Date.now() > item.expiry) {
      this.storage.delete(key);
      return null;
    }

    return item.value;
  }

  async set(key: string, value: any, ttlSeconds?: number): Promise<void> {
    const item: StorageItem = {
      value,
      expiry: ttlSeconds ? Date.now() + (ttlSeconds * 1000) : undefined
    };

    this.storage.set(key, item);
  }

  async incr(key: string, ttlSeconds?: number): Promise<number> {
    const current = await this.get(key);
    const newValue = (current || 0) + 1;
    await this.set(key, newValue, ttlSeconds);
    return newValue;
  }

  async del(key: string): Promise<boolean> {
    return this.storage.delete(key);
  }

  async exists(key: string): Promise<boolean> {
    const item = await this.get(key);
    return item !== null;
  }

  async zadd(key: string, score: number, member: string, ttlSeconds?: number): Promise<void> {
    let sortedSet = await this.get(key) || [];
    sortedSet = sortedSet.filter((item: any) => item.member !== member);
    sortedSet.push({ score, member });
    sortedSet.sort((a: any, b: any) => a.score - b.score);
    await this.set(key, sortedSet, ttlSeconds);
  }

  async zrange(key: string, start: number, stop: number): Promise<string[]> {
    const sortedSet = await this.get(key) || [];
    return sortedSet.slice(start, stop + 1).map((item: any) => item.member);
  }

  async zremrangebyscore(key: string, min: number, max: number): Promise<number> {
    const sortedSet = await this.get(key) || [];
    const filtered = sortedSet.filter((item: any) => item.score < min || item.score > max);
    await this.set(key, filtered);
    return sortedSet.length - filtered.length;
  }

  private startCleanup(): void {
    if (typeof setInterval !== 'undefined') {
      this.cleanupInterval = setInterval(() => {
        const now = Date.now();
        for (const [key, item] of this.storage.entries()) {
          if (item.expiry && now > item.expiry) {
            this.storage.delete(key);
          }
        }
      }, 60 * 1000); // Cleanup every minute
    }
  }

  disconnect(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }
  }
}

// Redis-compatible storage for production
class RedisDistributedStorage {
  private redis: any;

  constructor(redisClient: any) {
    this.redis = redisClient;
  }

  async get(key: string): Promise<any> {
    const value = await this.redis.get(key);
    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  }

  async set(key: string, value: any, ttlSeconds?: number): Promise<void> {
    const serialized = typeof value === 'string' ? value : JSON.stringify(value);
    if (ttlSeconds) {
      await this.redis.setex(key, ttlSeconds, serialized);
    } else {
      await this.redis.set(key, serialized);
    }
  }

  async incr(key: string, ttlSeconds?: number): Promise<number> {
    const result = await this.redis.incr(key);
    if (ttlSeconds && result === 1) {
      await this.redis.expire(key, ttlSeconds);
    }
    return result;
  }

  async del(key: string): Promise<boolean> {
    const result = await this.redis.del(key);
    return result > 0;
  }

  async exists(key: string): Promise<boolean> {
    const result = await this.redis.exists(key);
    return result > 0;
  }

  async zadd(key: string, score: number, member: string, ttlSeconds?: number): Promise<void> {
    await this.redis.zadd(key, score, member);
    if (ttlSeconds) {
      await this.redis.expire(key, ttlSeconds);
    }
  }

  async zrange(key: string, start: number, stop: number): Promise<string[]> {
    return await this.redis.zrange(key, start, stop);
  }

  async zremrangebyscore(key: string, min: number, max: number): Promise<number> {
    return await this.redis.zremrangebyscore(key, min, max);
  }

  disconnect(): void {
    if (this.redis && this.redis.disconnect) {
      this.redis.disconnect();
    }
  }
}

// Factory function to create appropriate storage
export function createDistributedStorage() {
  // In production, you would initialize Redis here:
  // const redis = new Redis(process.env.REDIS_URL);
  // return new RedisDistributedStorage(redis);

  return new InMemoryDistributedStorage();
}

export const distributedStorage = createDistributedStorage();