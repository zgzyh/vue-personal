export function normalizeDomain(input) {
  let raw = String(input || '').trim()
  if (!raw) return null
  if (!/^https?:\/\//i.test(raw)) raw = 'https://' + raw
  try {
    const u = new URL(raw)
    if (!/^https?:$/.test(u.protocol)) return null
    const host = u.hostname.toLowerCase()
    if (!host.includes('.')) return null
    return {
      url: `${u.protocol}//${u.host}${u.pathname === '/' ? '' : u.pathname}`.replace(/\/$/, ''),
      host: host.replace(/^www\./, ''),
      origin: `${u.protocol}//${u.host}`,
    }
  } catch (e) {
    return null
  }
}

export function isPrivateHost(host) {
  const h = String(host || '').toLowerCase()
  if (!h) return true
  if (h === 'localhost' || h.endsWith('.localhost')) return true
  if (/^(127\.|10\.|192\.168\.|169\.254\.|0\.)/.test(h)) return true
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(h)) return true
  if (/^\[?::1\]?$/.test(h) || h === '::') return true
  return false
}

export function cleanText(value, max = 200) {
  return String(value == null ? '' : value)
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
}

export function parseHtmlMeta(html, pageUrl) {
  const src = String(html || '')
  const titleTag = src.match(/<title[^>]*>([\s\S]*?)<\/title>/i)
  const rawTitle = titleTag ? titleTag[1].trim() : ''

  const getMeta = (names) => {
    for (const name of names) {
      const re = new RegExp(
        '<meta[^>]+(?:name|property)=["\']' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '["\'][^>]*>',
        'i'
      )
      const tag = src.match(re)
      if (tag) {
        const content = tag[0].match(/content=["']([^"']*)["']/i)
        if (content) return content[1].trim()
      }
    }
    return ''
  }

  let name = getMeta(['og:site_name', 'application-name'])
  let description = getMeta(['description', 'og:description', 'twitter:description'])
  const title = name || rawTitle

  let logo = ''
  const iconRe = /<link[^>]+rel=["'][^"']*icon[^"']*["'][^>]*>/gi
  let m
  while ((m = iconRe.exec(src))) {
    const href = m[0].match(/href=["']([^"']+)["']/i)
    if (href && href[1]) {
      logo = href[1]
      break
    }
  }
  if (logo && pageUrl) {
    try {
      logo = new URL(logo, pageUrl).href
    } catch (e) {
      logo = ''
    }
  }

  return { title: cleanText(title, 120), description: cleanText(description, 300), logo }
}
