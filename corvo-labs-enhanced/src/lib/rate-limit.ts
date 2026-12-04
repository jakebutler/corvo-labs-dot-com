/**
 * In-memory fixed-window rate limiter, keyed by client IP.
 *
 * Single-instance only: state lives in the server process. On serverless
 * platforms each isolate has its own map, so this throttles bursts per
 * isolate rather than globally — acceptable for a low-traffic form, and
 * it keeps the contact endpoint free of external dependencies.
 */

const WINDOW_MS = 10 * 60 * 1000
const MAX_REQUESTS_PER_WINDOW = 5

export type RateLimitResult = {
    allowed: boolean
    /** Seconds until the current window closes; 0 when allowed. */
    retryAfterSeconds: number
}

type Bucket = { count: number; windowStart: number }

const buckets = new Map<string, Bucket>()

/** Buckets older than the window are pruned once the map grows past this. */
const PRUNE_THRESHOLD = 1000

export function checkRateLimit(key: string, now: number = Date.now()): RateLimitResult {
    const bucket = buckets.get(key)

    if (!bucket || now - bucket.windowStart >= WINDOW_MS) {
        if (buckets.size > PRUNE_THRESHOLD) {
            pruneExpiredBuckets(now)
        }
        buckets.set(key, { count: 1, windowStart: now })
        return { allowed: true, retryAfterSeconds: 0 }
    }

    bucket.count += 1
    if (bucket.count > MAX_REQUESTS_PER_WINDOW) {
        return {
            allowed: false,
            retryAfterSeconds: Math.ceil((bucket.windowStart + WINDOW_MS - now) / 1000),
        }
    }
    return { allowed: true, retryAfterSeconds: 0 }
}

/** Test hook: clears all buckets between tests. */
export function resetRateLimits(): void {
    buckets.clear()
}

function pruneExpiredBuckets(now: number): void {
    for (const [key, bucket] of buckets) {
        if (now - bucket.windowStart >= WINDOW_MS) {
            buckets.delete(key)
        }
    }
}
