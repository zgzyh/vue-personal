import { getLinks, saveLinks, rateLimit } from './_lib/redis.js'
import { normalizeDomain, cleanText } from './_lib/validate.js'

function clientIp(req) {
  return ((req.headers['x-forwarded-for'] || '').split(',')[0] || '').trim() || (req.socket && req.socket.remoteAddress) || 'unknown'
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const ok = await rateLimit('submit:' + clientIp(req), 5, 60)
  if (!ok) return res.status(429).json({ error: '提交过于频繁，请稍后再试' })

  const body = req.body || {}
  if (body.website) return res.status(200).json({ ok: true }) // 蜜罐命中，静默丢弃

  const info = normalizeDomain(body.url)
  if (!info) return res.status(400).json({ error: '域名不正确' })
  const name = cleanText(body.name, 80)
  if (!name) return res.status(400).json({ error: '请填写网站标题' })

  const now = Date.now()
  const item = {
    id: 'fl_' + now.toString(36) + Math.random().toString(36).slice(2, 6),
    name,
    url: info.url,
    logo: cleanText(body.logo, 300),
    description: cleanText(body.description, 300),
    category: cleanText(body.category, 20) || '个人主页',
    status: 'pending',
    alive: ['online', 'offline', 'unknown'].includes(body.alive) ? body.alive : 'unknown',
    linkedBack: !!body.linkedBack,
    clicks: 0,
    createdAt: now,
    updatedAt: now,
  }
  const list = await getLinks()
  list.unshift(item)
  await saveLinks(list)
  return res.status(200).json({ ok: true })
}
