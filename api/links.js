import { getLinks } from './_lib/redis.js'

function publicFields(l) {
  return {
    id: l.id,
    name: l.name,
    url: l.url,
    logo: l.logo,
    description: l.description,
    category: l.category,
    linkedBack: l.linkedBack,
    clicks: l.clicks || 0,
    status: l.status,
    alive: l.alive || 'online',
    updatedAt: l.updatedAt,
  }
}

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })
  const all = await getLinks()
  const links = all.filter((l) => l.status === 'approved').map(publicFields)
  res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300')
  return res.status(200).json({ links })
}
