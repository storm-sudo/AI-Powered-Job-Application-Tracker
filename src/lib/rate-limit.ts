import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'

let ratelimit: Ratelimit | null = null

function getRatelimit(): Ratelimit | null {
  if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
    return null
  }
  if (!ratelimit) {
    ratelimit = new Ratelimit({
      redis: new Redis({
        url: process.env.UPSTASH_REDIS_REST_URL,
        token: process.env.UPSTASH_REDIS_REST_TOKEN,
      }),
      limiter: Ratelimit.slidingWindow(10, '24h'),
      analytics: true,
      prefix: 'job-tracker:ai',
    })
  }
  return ratelimit
}

export async function checkRateLimit(
  userId: string
): Promise<{ success: boolean; remaining: number; reset: number }> {
  const rl = getRatelimit()
  if (!rl) {
    // No Redis configured — allow all requests in development
    return { success: true, remaining: 999, reset: 0 }
  }
  const result = await rl.limit(userId)
  return {
    success: result.success,
    remaining: result.remaining,
    reset: result.reset,
  }
}
