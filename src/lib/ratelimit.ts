import { NextRequest, NextResponse } from 'next/server'

interface RateLimitConfig {
  windowMs: number
  maxRequests: number
  keyPrefix?: string
}

interface RateLimitEntry {
  count: number
  resetTime: number
}

const memoryStore = new Map<string, RateLimitEntry>()

// Clean up expired entries periodically
setInterval(() => {
  const now = Date.now()
  for (const [key, entry] of memoryStore.entries()) {
    if (entry.resetTime < now) {
      memoryStore.delete(key)
    }
  }
}, 60000)

export function createRateLimiter(config: RateLimitConfig) {
  const { windowMs, maxRequests, keyPrefix = 'rl' } = config

  return async function rateLimit(
    request: NextRequest,
    identifier?: string
  ): Promise<{ success: boolean; remaining: number; resetTime: number } | NextResponse> {
    const ip = identifier || request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown'
    const key = `${keyPrefix}:${ip}`
    const now = Date.now()
    const resetTime = now + windowMs

    let entry = memoryStore.get(key)

    if (!entry || entry.resetTime < now) {
      entry = { count: 0, resetTime }
      memoryStore.set(key, entry)
    }

    entry.count++

    const remaining = Math.max(0, maxRequests - entry.count)

    const headers = new Headers()
    headers.set('X-RateLimit-Limit', maxRequests.toString())
    headers.set('X-RateLimit-Remaining', remaining.toString())
    headers.set('X-RateLimit-Reset', Math.ceil(entry.resetTime / 1000).toString())

    if (entry.count > maxRequests) {
      return NextResponse.json(
        { error: 'Too many requests', retryAfter: Math.ceil((entry.resetTime - now) / 1000) },
        { status: 429, headers }
      )
    }

    return { success: true, remaining, resetTime: entry.resetTime }
  }
}

// Pre-configured rate limiters
export const loginRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 5, // 5 attempts per 15 minutes
  keyPrefix: 'login',
})

export const contactRateLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  maxRequests: 3, // 3 messages per hour
  keyPrefix: 'contact',
})

export const orderRateLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  maxRequests: 10, // 10 orders per hour
  keyPrefix: 'order',
})

export const paymentRateLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  maxRequests: 5, // 5 payment attempts per hour
  keyPrefix: 'payment',
})

export const apiRateLimiter = createRateLimiter({
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 60, // 60 requests per minute
  keyPrefix: 'api',
})

export const trxIdRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 3, // 3 TrxID submissions per 15 minutes
  keyPrefix: 'trxid',
})