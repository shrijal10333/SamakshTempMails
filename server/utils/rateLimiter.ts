import { Request, Response, NextFunction } from 'express';

interface RateLimitRecord {
  count: number;
  resetTime: number;
  lastRequestTime: number;
}

class MemoryRateLimiter {
  private store: Map<string, RateLimitRecord> = new Map();
  private totalHits: number = 0;
  private blockedIps: Set<string> = new Set();

  constructor() {
    // Periodic cleanup every 5 minutes
    setInterval(() => this.cleanup(), 5 * 60 * 1000);
  }

  public getStats() {
    return {
      ipCount: this.store.size,
      blockedIps: this.blockedIps.size,
      totalHits: this.totalHits,
    };
  }

  public middleware(options: {
    windowMs: number;
    maxRequests: number;
    actionName: string;
  }) {
    return (req: Request, res: Response, next: NextFunction) => {
      const clientIp = this.getClientIp(req);
      const key = `${options.actionName}:${clientIp}`;
      const now = Date.now();

      let record = this.store.get(key);

      if (!record || now > record.resetTime) {
        record = {
          count: 1,
          resetTime: now + options.windowMs,
          lastRequestTime: now,
        };
        this.store.set(key, record);
        return next();
      }

      record.count += 1;
      record.lastRequestTime = now;

      if (record.count > options.maxRequests) {
        this.totalHits += 1;
        this.blockedIps.add(clientIp);
        const retryAfterSec = Math.ceil((record.resetTime - now) / 1000);
        res.set('Retry-After', String(retryAfterSec));
        return res.status(429).json({
          success: false,
          error: `Too many requests for ${options.actionName}. Please wait ${retryAfterSec}s and try again.`,
          retryAfter: retryAfterSec,
        });
      }

      next();
    };
  }

  private getClientIp(req: Request): string {
    const forwarded = req.headers['x-forwarded-for'];
    if (typeof forwarded === 'string') {
      return forwarded.split(',')[0].trim();
    }
    return req.ip || req.socket.remoteAddress || '127.0.0.1';
  }

  private cleanup() {
    const now = Date.now();
    for (const [key, record] of this.store.entries()) {
      if (now > record.resetTime + 60000) {
        this.store.delete(key);
      }
    }
  }
}

export const rateLimiter = new MemoryRateLimiter();
