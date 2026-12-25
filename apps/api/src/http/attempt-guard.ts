import type { Context } from "hono";
import type { RateLimit, RateLimiter } from "../application/ports/rate-limiter.js";
import { AppErrors } from "../domain/shared/app-error.js";

export type AttemptRule = { key: string; limit: RateLimit };

const fifteenMinutes = 15 * 60_000;
const oneHour = 60 * 60_000;

export const loginRules = (address: string, identifier: string): AttemptRule[] => [
  { key: `login:ip:${address}`, limit: { max: 30, windowMs: fifteenMinutes } },
  { key: `login:account:${identifier.trim().toLowerCase()}`, limit: { max: 5, windowMs: fifteenMinutes } }
];

export const registrationRules = (address: string): AttemptRule[] => [
  { key: `registration:ip:${address}`, limit: { max: 10, windowMs: oneHour } }
];

export function clientAddress(context: Context): string {
  const forwarded = context.req.header("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || context.req.header("x-real-ip") || "unknown";
}

export class AttemptGuard {
  constructor(private readonly limiter: RateLimiter) {}

  assertAllowed(rules: AttemptRule[]): void {
    const waits = rules.map((rule) => this.limiter.retryAfterSeconds(rule.key, rule.limit)).filter((wait): wait is number => wait !== null);
    if (waits.length > 0) throw AppErrors.tooManyAttempts(Math.max(...waits));
  }

  record(rules: AttemptRule[]): void {
    for (const rule of rules) this.limiter.record(rule.key, rule.limit);
  }

  reset(rules: AttemptRule[]): void {
    for (const rule of rules) this.limiter.reset(rule.key);
  }
}
