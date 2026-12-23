import { signToken, setCookie } from '../_lib/auth.js'
import { rateLimit } from '../_lib/redis.js'

function clientIp(req) {
  return ((req.headers['x-forwarded-for'] || '').split(',')[0] || '').trim() || (req.socket && req.socket.remoteAddress) || 'unknown'
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const ok = await rateLimit('login:' + clientIp(req), 10, 60)
  if (!ok) return res.status(429).json({ error: '尝试过于频繁，请稍后再试' })

  const { username, password } = req.body || {}
  const valid = username && password && username === process.env.ADMIN_USER && password === process.env.ADMIN_PASS
  if (!valid) return res.status(401).json({ error: '账号或密码错误' })

  const token = await signToken({ u: username, exp: Date.now() + 7 * 24 * 3600 * 1000 })
  setCookie(res, token)
  return res.status(200).json({ ok: true, user: username })
}
