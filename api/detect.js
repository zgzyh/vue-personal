import { normalizeDomain, isPrivateHost, parseHtmlMeta } from './_lib/validate.js'

const BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36'

async function fetchText(url, ms) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), ms)
  try {
    const resp = await fetch(url, {
      signal: controller.signal,
      redirect: 'follow',
      headers: {
        'User-Agent': BROWSER_UA,
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
      },
    })
    let html = await resp.text()
    if (html.length > 1500000) html = html.slice(0, 1500000)
    return { resp, html }
  } finally {
    clearTimeout(timer)
  }
}

// 直连失败时，用公共 CORS 代理再试一次（代理从别的网络出口抓取）
async function fetchViaProxy(url) {
  const endpoint = 'https://api.allorigins.win/raw?url=' + encodeURIComponent(url)
  const { resp, html } = await fetchText(endpoint, 12000)
  if (!resp.ok) throw new Error('proxy ' + resp.status)
  return html
}

function buildResult(info, meta, httpStatus, alive, via) {
  return {
    ok: alive === 'online',
    alive,
    online: alive === 'online',
    status: httpStatus,
    url: info.url,
    host: info.host,
    title: (meta && meta.title) || '',
    description: (meta && meta.description) || '',
    logo: (meta && meta.logo) || `https://favicon.im/${info.host}?larger=true`,
    via,
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const info = normalizeDomain((req.body || {}).domain)
  if (!info) return res.status(400).json({ error: '域名格式不正确' })
  if (isPrivateHost(info.host)) return res.status(400).json({ error: '不允许的地址' })

  // 1) 直连：只要拿到任何 HTTP 响应就算「在线/可达」（含 403/429 防抓取页面）
  try {
    const { resp, html } = await fetchText(info.url, 12000)
    const meta = parseHtmlMeta(html, info.url)
    return res.status(200).json(buildResult(info, meta, resp.status, 'online', 'direct'))
  } catch (e) {
    /* 直连失败，尝试代理 */
  }

  // 2) 代理兜底
  try {
    const html = await fetchViaProxy(info.url)
    const meta = parseHtmlMeta(html, info.url)
    return res.status(200).json(buildResult(info, meta, 200, 'online', 'proxy'))
  } catch (e) {
    /* 代理也失败 */
  }

  // 3) 都连不上：判为离线
  return res.status(200).json({
    ok: false,
    alive: 'offline',
    online: false,
    status: 0,
    url: info.url,
    host: info.host,
    title: '',
    description: '',
    logo: `https://favicon.im/${info.host}?larger=true`,
    error: '无法访问（可能离线或被拦截）',
    via: 'none',
  })
}
