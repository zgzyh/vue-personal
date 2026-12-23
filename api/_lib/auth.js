const COOKIE = 'fl_admin'
const encoder = new TextEncoder()

function b64url(buf) {
  return Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}
function fromB64url(str) {
  return Buffer.from(String(str).replace(/-/g, '+').replace(/_/g, '/'), 'base64')
}
async function hmacKey() {
  const secret = process.env.AUTH_SECRET || 'dev-insecure-secret-change-me'
  return crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify'])
}

export async function signToken(payload) {
  const body = b64url(encoder.encode(JSON.stringify(payload)))
  const sig = await crypto.subtle.sign('HMAC', await hmacKey(), encoder.encode(body))
  return body + '.' + b64url(new Uint8Array(sig))
}

export async function verifyToken(token) {
  if (!token || !token.includes('.')) return null
  const [body, sig] = token.split('.')
  try {
    const ok = await crypto.subtle.verify('HMAC', await hmacKey(), fromB64url(sig), encoder.encode(body))
    if (!ok) return null
    const payload = JSON.parse(Buffer.from(fromB64url(body)).toString('utf8'))
    if (payload.exp && Date.now() > payload.exp) return null
    return payload
  } catch (e) {
    return null
  }
}

export function parseCookies(req) {
  const raw = (req.headers && req.headers.cookie) || ''
  const out = {}
  raw.split(';').forEach((part) => {
    const idx = part.indexOf('=')
    if (idx > -1) out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim())
  })
  return out
}

export async function getAdmin(req) {
  const token = parseCookies(req)[COOKIE]
  return verifyToken(token)
}

export async function requireAdmin(req, res) {
  const admin = await getAdmin(req)
  if (!admin) {
    res.status(401).json({ error: '未登录或登录已过期' })
    return null
  }
  return admin
}

export function setCookie(res, token) {
  res.setHeader('Set-Cookie', `${COOKIE}=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${7 * 24 * 3600}`)
}

export function clearCookie(res) {
  res.setHeader('Set-Cookie', `${COOKIE}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`)
}
