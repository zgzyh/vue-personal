import { normalizeDomain, isPrivateHost, parseHtmlMeta } from './_lib/validate.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const info = normalizeDomain((req.body || {}).domain)
  if (!info) return res.status(400).json({ error: '域名格式不正确' })
  if (isPrivateHost(info.host)) return res.status(400).json({ error: '不允许的地址' })

  const fallbackLogo = `https://favicon.im/${info.host}?larger=true`
  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 8000)
    const resp = await fetch(info.url, {
      signal: controller.signal,
      redirect: 'follow',
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; friendlink-bot/1.0)' },
    })
    clearTimeout(timer)
    let html = await resp.text()
    if (html.length > 1500000) html = html.slice(0, 1500000)
    const meta = parseHtmlMeta(html, info.url)
    return res.status(200).json({
      ok: true,
      online: resp.ok,
      status: resp.status,
      url: info.url,
      host: info.host,
      title: meta.title || info.host,
      description: meta.description || '',
      logo: meta.logo || fallbackLogo,
    })
  } catch (e) {
    return res.status(200).json({
      ok: false,
      online: false,
      status: 0,
      url: info.url,
      host: info.host,
      title: '',
      description: '',
      logo: fallbackLogo,
      error: '抓取失败，请手动填写',
    })
  }
}
