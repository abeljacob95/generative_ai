import { NextResponse } from "next/server";
import { apiErrorResponse, USER_MESSAGES } from "@/lib/error-handler";
import { logger } from "@/lib/logger";

export type RateLimitAction =
  | "generate-content"
  | "generate-poster"
  | "add-text-overlay"
  | "history-read"
  | "history-delete";

interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
}

interface Bucket {
  count: number;
  resetAt: number;
}

const LIMITS: Record<RateLimitAction, RateLimitConfig> = {
  "generate-content": { windowMs: 60_000, maxRequests: 10 },
  "generate-poster": { windowMs: 60_000, maxRequests: 5 },
  "add-text-overlay": { windowMs: 60_000, maxRequests: 20 },
  "history-read": { windowMs: 60_000, maxRequests: 120 },
  "history-delete": { windowMs: 60_000, maxRequests: 30 },
};

const store = new Map<string, Bucket>();

function getKey(userId: string, action: RateLimitAction): string {
  return `${userId}:${action}`;
}

export function checkRateLimit(
  userId: string,
  action: RateLimitAction
): { allowed: true } | { allowed: false; retryAfterSec: number } {
  const config = LIMITS[action];
  const key = getKey(userId, action);
  const now = Date.now();

  let bucket = store.get(key);

  if (!bucket || now >= bucket.resetAt) {
    bucket = { count: 0, resetAt: now + config.windowMs };
    store.set(key, bucket);
  }

  if (bucket.count >= config.maxRequests) {
    const retryAfterSec = Math.ceil((bucket.resetAt - now) / 1000);
    logger.warn("Rate limit exceeded", "rate-limiter", {
      userId,
      action,
      retryAfterSec,
    });
    return { allowed: false, retryAfterSec };
  }

  bucket.count += 1;
  return { allowed: true };
}

export function rateLimitResponse(
  retryAfterSec: number
): NextResponse {
  return apiErrorResponse(
    USER_MESSAGES.rate_limit,
    429,
    `Retry after ${retryAfterSec} seconds`,
    USER_MESSAGES.rate_limit
  );
}

export function enforceRateLimit(
  userId: string,
  action: RateLimitAction
): NextResponse | null {
  const result = checkRateLimit(userId, action);
  if (!result.allowed) {
    const response = rateLimitResponse(result.retryAfterSec);
    response.headers.set("Retry-After", String(result.retryAfterSec));
    return response;
  }
  return null;
}
