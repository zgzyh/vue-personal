import { requireAdmin } from '../_lib/auth.js'
import { getLinks, saveLinks } from '../_lib/redis.js'
import { normalizeDomain, cleanText } from '../_lib/validate.js'

export default async function handler(req, res) {
  const admin = await requireAdmin(req, res)
  if (!admin) return

  const id = req.query.id
  const list = await getLinks()
  const idx = list.findIndex((l) => l.id === id)
  if (idx < 0) return res.status(404).json({ error: '友链不存在' })

  if (req.method === 'PATCH') {
    const body = req.body || {}
    const item = list[idx]
    if (body.status && ['pending', 'approved', 'rejected'].includes(body.status)) item.status = body.status
    if (body.alive && ['online', 'offline', 'unknown'].includes(body.alive)) item.alive = body.alive
    if (body.name !== undefined) item.name = cleanText(body.name, 80)
    if (body.description !== undefined) item.description = cleanText(body.description, 300)
    if (body.category !== undefined) item.category = cleanText(body.category, 20)
    if (body.logo !== undefined) item.logo = cleanText(body.logo, 300)
    if (body.linkedBack !== undefined) item.linkedBack = !!body.linkedBack
    if (body.url !== undefined) {
      const info = normalizeDomain(body.url)
      if (info) item.url = info.url
    }
    item.updatedAt = Date.now()
    list[idx] = item
    await saveLinks(list)
    return res.status(200).json({ ok: true, item })
  }

  if (req.method === 'DELETE') {
    list.splice(idx, 1)
    await saveLinks(list)
    return res.status(200).json({ ok: true })
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
