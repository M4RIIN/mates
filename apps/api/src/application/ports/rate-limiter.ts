export type RateLimit = {
  max: number;
  windowMs: number;
};

export interface RateLimiter {
  retryAfterSeconds(key: string, limit: RateLimit): number | null;
  record(key: string, limit: RateLimit): void;
  reset(key: string): void;
}
