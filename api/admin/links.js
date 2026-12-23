import { requireAdmin } from '../_lib/auth.js'
import { getLinks, saveLinks } from '../_lib/redis.js'
import { normalizeDomain, cleanText } from '../_lib/validate.js'

export default async function handler(req, res) {
  const admin = await requireAdmin(req, res)
  if (!admin) return

  if (req.method === 'GET') {
    const links = await getLinks()
    return res.status(200).json({ links })
  }

  if (req.method === 'POST') {
    const body = req.body || {}
    const info = normalizeDomain(body.url)
    if (!info) return res.status(400).json({ error: '域名不正确' })
    const now = Date.now()
    const item = {
      id: 'fl_' + now.toString(36) + Math.random().toString(36).slice(2, 6),
      name: cleanText(body.name, 80) || info.host,
      url: info.url,
      logo: cleanText(body.logo, 300),
      description: cleanText(body.description, 300),
      category: cleanText(body.category, 20) || '个人主页',
      status: 'approved',
      alive: ['online', 'offline', 'unknown'].includes(body.alive) ? body.alive : 'online',
      linkedBack: !!body.linkedBack,
      clicks: 0,
      createdAt: now,
      updatedAt: now,
    }
    const list = await getLinks()
    list.unshift(item)
    await saveLinks(list)
    return res.status(200).json({ ok: true, item })
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
