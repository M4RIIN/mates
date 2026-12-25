import type { RateLimit, RateLimiter } from "../../application/ports/rate-limiter.js";

const sweepThreshold = 5_000;

export class InMemoryRateLimiter implements RateLimiter {
  private readonly attempts = new Map<string, number[]>();

  constructor(private readonly now: () => number = Date.now) {}

  retryAfterSeconds(key: string, limit: RateLimit): number | null {
    const recent = this.recentAttempts(key, limit.windowMs);
    if (recent.length < limit.max) return null;
    return Math.max(1, Math.ceil((recent[0]! + limit.windowMs - this.now()) / 1000));
  }

  record(key: string, limit: RateLimit): void {
    this.sweepWhenLarge(limit.windowMs);
    this.attempts.set(key, [...this.recentAttempts(key, limit.windowMs), this.now()]);
  }

  reset(key: string): void {
    this.attempts.delete(key);
  }

  private recentAttempts(key: string, windowMs: number): number[] {
    const threshold = this.now() - windowMs;
    return (this.attempts.get(key) ?? []).filter((timestamp) => timestamp > threshold);
  }

  private sweepWhenLarge(windowMs: number): void {
    if (this.attempts.size < sweepThreshold) return;
    for (const key of this.attempts.keys()) {
      if (this.recentAttempts(key, windowMs).length === 0) this.attempts.delete(key);
    }
  }
}
