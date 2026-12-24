// 友链相关工具：域名规范化、站点信息检测、favicon 兜底、本地存储。
// 纯前端项目无法直连任意站点（CORS 限制），因此检测走公共 CORS 代理，
// 并预留 detectApi 以便接入自己的后端接口。检测失败时优雅降级，由用户手动填写。

const STORE_KEY = 'leleo_friend_links_v1'
const CLICK_KEY = 'leleo_friend_link_clicks_v1'

export function today() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

export function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch (e) {
    return ''
  }
}

// 把用户输入（可能只是域名）规范化为可用的 URL / host。
export function normalizeDomain(input) {
  let raw = (input || '').trim()
  if (!raw) return null
  if (!/^https?:\/\//i.test(raw)) raw = 'https://' + raw
  try {
    const u = new URL(raw)
    if (!/^https?:$/.test(u.protocol)) return null
    const host = u.hostname.toLowerCase()
    if (!host.includes('.')) return null
    const cleanHost = host.replace(/^www\./, '')
    return {
      url: `${u.protocol}//${u.host}${u.pathname === '/' ? '' : u.pathname}`.replace(/\/$/, ''),
      host: cleanHost,
      origin: `${u.protocol}//${u.host}`,
    }
  } catch (e) {
    return null
  }
}

export function faviconFor(host) {
  if (!host) return ''
  return `https://favicon.im/${host}?larger=true`
}

export function fallbackFavicon(host) {
  if (!host) return ''
  return `https://icons.duckduckgo.com/ip3/${host}.ico`
}

// 依次尝试的公共 CORS 代理，统一返回 { text, httpStatus }。
const PROXIES = [
  async (u) => {
    const res = await fetch(`https://api.allorigins.win/get?url=${encodeURIComponent(u)}`)
    if (!res.ok) throw new Error('proxy ' + res.status)
    const data = await res.json()
    if (!data || typeof data.contents !== 'string' || !data.contents) throw new Error('empty')
    return { text: data.contents, httpStatus: (data.status && data.status.http_code) || 200 }
  },
  async (u) => {
    const res = await fetch(`https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(u)}`)
    if (!res.ok) throw new Error('proxy ' + res.status)
    return { text: await res.text(), httpStatus: res.status }
  },
  async (u) => {
    const res = await fetch(`https://corsproxy.io/?url=${encodeURIComponent(u)}`)
    if (!res.ok) throw new Error('proxy ' + res.status)
    return { text: await res.text(), httpStatus: res.status }
  },
]

function withTimeout(promise, ms, controller) {
  const timer = setTimeout(() => controller.abort(), ms)
  return promise.finally(() => clearTimeout(timer))
}

async function fetchViaProxy(url) {
  let lastError
  for (const proxy of PROXIES) {
    const controller = new AbortController()
    try {
      const result = await withTimeout(proxy(url), 9000, controller)
      if (result && result.text && result.text.length > 20) return result
      lastError = new Error('empty response')
    } catch (e) {
      lastError = e
    }
  }
  throw lastError || new Error('检测失败')
}

// Microlink：CORS 友好、直接返回站点标题/描述/Logo，优先尝试。
async function fetchViaMicrolink(url) {
  const controller = new AbortController()
  const endpoint = `https://api.microlink.io/?url=${encodeURIComponent(url)}`
  const res = await withTimeout(fetch(endpoint, { signal: controller.signal }), 9000, controller)
  if (!res.ok) throw new Error('microlink ' + res.status)
  const json = await res.json()
  if (!json || json.status !== 'success' || !json.data) throw new Error('microlink empty')
  const d = json.data
  const logo =
    (d.logo && (typeof d.logo === 'string' ? d.logo : d.logo.url)) ||
    (d.image && (typeof d.image === 'string' ? d.image : d.image.url)) ||
    ''
  return {
    meta: {
      name: d.title || d.publisher || '',
      description: d.description || '',
      icon: logo,
    },
    httpStatus: 200,
  }
}

function absoluteUrl(maybeRelative, pageUrl) {
  if (!maybeRelative) return ''
  try {
    return new URL(maybeRelative, pageUrl).href
  } catch (e) {
    return ''
  }
}

function parseHtml(html, pageUrl) {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  const pick = (selector) => {
    const el = doc.querySelector(selector)
    return el ? (el.getAttribute('content') || el.getAttribute('href') || '').trim() : ''
  }

  const rawTitle = (doc.querySelector('title') ? doc.querySelector('title').textContent : '').trim()
  let name = pick('meta[property="og:site_name"]') || pick('meta[name="application-name"]') || rawTitle
  // 去掉常见标题尾巴，例如「 - 首页」「 | 某某的博客」
  name = name.replace(/\s*[-|–—_·]\s*[^-|–—_·]{0,24}$/, '').trim() || rawTitle

  const description =
    pick('meta[name="description"]') ||
    pick('meta[property="og:description"]') ||
    pick('meta[name="twitter:description"]')

  let icon = ''
  const iconSelectors = [
    'link[rel="icon"]',
    'link[rel="shortcut icon"]',
    'link[rel="apple-touch-icon"]',
    'link[rel="apple-touch-icon-precomposed"]',
  ]
  for (const selector of iconSelectors) {
    const href = pick(selector)
    if (href) {
      icon = absoluteUrl(href, pageUrl)
      if (icon) break
    }
  }

  return { name, description, icon }
}

/**
 * 检测一个站点：返回 { ok, status, url, host, name, description, logo, httpStatus, error }
 * - status: 'online' | 'offline' | 'unknown'
 */
export async function detectFriendLink(input, options = {}) {
  const info = normalizeDomain(input)
  if (!info) {
    return {
      ok: false,
      status: 'unknown',
      url: '',
      host: '',
      name: '',
      description: '',
      logo: '',
      httpStatus: 0,
      error: '域名格式不正确',
    }
  }

  const base = {
    ok: false,
    status: 'unknown',
    url: info.url,
    host: info.host,
    name: '',
    description: '',
    logo: faviconFor(info.host),
    httpStatus: 0,
    error: '',
  }

  try {
    const api = options.detectApi
    let meta = null
    let httpStatus = 0
    let alive = null

    // 1) 优先走服务端检测接口
    if (api) {
      try {
        const res = await fetch(api, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ domain: info.host }),
        })
        if (res.ok) {
          const data = await res.json()
          if (data && (data.alive || data.online !== undefined || data.ok)) {
            meta = {
              name: data.title || data.name || '',
              description: data.description || '',
              icon: data.logo || '',
            }
            alive = data.alive || (data.online === false ? 'offline' : 'online')
            httpStatus = data.status || (alive === 'online' ? 200 : 0)
          }
        }
      } catch (e) {
        alive = null
      }
    }

    // 2) 服务端失败时，浏览器端公共接口兜底
    if (!meta || !alive) {
      try {
        const r = await fetchViaMicrolink(info.url)
        meta = r.meta
        httpStatus = r.httpStatus
        alive = 'online'
      } catch (e) {
        const r = await fetchViaProxy(info.url)
        meta = parseHtml(r.text, info.url)
        httpStatus = r.httpStatus
        alive = httpStatus > 0 ? 'online' : 'offline'
      }
    }

    return {
      ...base,
      ok: true,
      status: alive,
      httpStatus,
      name: (meta && meta.name) || info.host,
      description: (meta && meta.description) || '',
      logo: (meta && meta.icon) || faviconFor(info.host),
    }
  } catch (e) {
    return {
      ...base,
      ok: false,
      status: 'unknown',
      error: '自动检测失败，请手动填写',
    }
  }
}

/* ---------------- localStorage 持久化 ---------------- */

export function loadUserLinks() {
  try {
    const raw = localStorage.getItem(STORE_KEY)
    const arr = raw ? JSON.parse(raw) : []
    return Array.isArray(arr) ? arr : []
  } catch (e) {
    return []
  }
}

export function saveUserLinks(list) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(list))
  } catch (e) {
    /* ignore */
  }
}

export function addUserLink(link) {
  const list = loadUserLinks()
  list.unshift(link)
  saveUserLinks(list)
  return list
}

export function getClickMap() {
  try {
    const raw = localStorage.getItem(CLICK_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch (e) {
    return {}
  }
}

export function addClick(url) {
  const map = getClickMap()
  map[url] = (map[url] || 0) + 1
  try {
    localStorage.setItem(CLICK_KEY, JSON.stringify(map))
  } catch (e) {
    /* ignore */
  }
  return map
}
