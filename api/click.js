import { getLinks, saveLinks } from './_lib/redis.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const id = (req.body || {}).id
  if (!id) return res.status(400).json({ error: 'missing id' })
  const list = await getLinks()
  const item = list.find((l) => l.id === id)
  if (item) {
    item.clicks = (item.clicks || 0) + 1
    try {
      await saveLinks(list)
    } catch (e) {
      /* 无数据库时忽略 */
    }
  }
  return res.status(200).json({ ok: true, clicks: item ? item.clicks : 0 })
}
