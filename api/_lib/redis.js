import { Redis } from '@upstash/redis'
import { seedLinks } from './seed.js'

const KEY = 'friend_links_v1'
let client = null

function getClient() {
  if (client) return client
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN
  if (!url || !token) return null
  client = new Redis({ url, token })
  return client
}

export function hasDb() {
  return !!getClient()
}

export async function getLinks() {
  const c = getClient()
  if (!c) return seedLinks()
  let data
  try {
    data = await c.get(KEY)
  } catch (e) {
    return seedLinks()
  }
  if (!data) return seedLinks()
  if (typeof data === 'string') {
    try {
      data = JSON.parse(data)
    } catch (e) {
      return seedLinks()
    }
  }
  return Array.isArray(data) ? data : seedLinks()
}

export async function saveLinks(list) {
  const c = getClient()
  if (!c) throw new Error('未配置数据库')
  await c.set(KEY, list)
  return list
}

// 简单限流：固定窗口，返回 true 表示放行
export async function rateLimit(bucket, limit, windowSec) {
  const c = getClient()
  if (!c) return true
  const key = 'rl:' + bucket
  try {
    const n = await c.incr(key)
    if (n === 1) await c.expire(key, windowSec)
    return n <= limit
  } catch (e) {
    return true
  }
}
