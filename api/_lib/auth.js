import crypto from 'node:crypto'
import { createClient } from '@supabase/supabase-js'

export const SESSION_COOKIE_NAME = 'klikcuti_session'
const SESSION_TTL_SECONDS = 60 * 60 * 12 // 12 jam
const DEFAULT_HASH_123456 = '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92'

// Rate limiter sederhana per instance serverless (brute-force protection)
const rateBuckets = new Map()

export function checkRateLimit(bucketKey, maxAttempts = 10, windowMs = 5 * 60 * 1000) {
  const now = Date.now()
  const entry = rateBuckets.get(bucketKey)
  if (!entry || now > entry.resetAt) {
    rateBuckets.set(bucketKey, { count: 1, resetAt: now + windowMs })
    return { allowed: true, remaining: maxAttempts - 1 }
  }
  if (entry.count >= maxAttempts) {
    const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000))
    return { allowed: false, retryAfterSec }
  }
  entry.count += 1
  return { allowed: true, remaining: Math.max(0, maxAttempts - entry.count) }
}

export function getClientIp(req) {
  const fwd = String(req?.headers?.['x-forwarded-for'] || '').split(',')[0].trim()
  return fwd || String(req?.headers?.['x-real-ip'] || req?.socket?.remoteAddress || 'unknown')
}

export function parseJsonBody(req) {
  let body = req?.body
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body)
    } catch {
      body = {}
    }
  }
  return body && typeof body === 'object' ? body : {}
}

export function cleanNipServer(val) {
  if (val === undefined || val === null || val === '') return ''
  let str = String(val)
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\s+/g, '')
    .replace(/^'+/, '')
    .trim()
  if (str.toLowerCase() === 'admin') return 'admin'
  return str.replace(/[^a-zA-Z0-9]/g, '')
}

export function getSupabaseServerClient() {
  const url = String(process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim()
  const serviceKey = String(process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim()
  const fallbackKey = String(
    process.env.VITE_SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY || ''
  ).trim()
  const key = serviceKey || fallbackKey
  if (!url || !key) return { sb: null, hasServiceRole: false }
  return {
    sb: createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }),
    hasServiceRole: Boolean(serviceKey)
  }
}

export function getSessionSecret() {
  const seed = String(
    process.env.AUTH_SESSION_SECRET ||
      process.env.FONNTE_CONFIG_SECRET ||
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      ''
  ).trim()
  if (!seed) return null
  return crypto.createHash('sha256').update(`klikcuti-session:${seed}`, 'utf8').digest()
}

export function hashPinServer(plainPin) {
  const clean = String(plainPin || '').trim()
  const salt = crypto.randomBytes(16).toString('hex')
  const derived = crypto.scryptSync(clean, salt, 32).toString('hex')
  return `scrypt$v1$${salt}$${derived}`
}

export function verifyPinServer(storedPassword, plainPin) {
  const stored = String(storedPassword || '')
  const clean = String(plainPin || '').trim()
  if (!clean || !stored) return { ok: false, needsUpgrade: false }

  if (stored.startsWith('scrypt$v1$')) {
    const parts = stored.split('$')
    if (parts.length !== 4) return { ok: false, needsUpgrade: false }
    const [, , salt, hexHash] = parts
    try {
      const expected = Buffer.from(hexHash, 'hex')
      const actual = crypto.scryptSync(clean, salt, 32)
      if (expected.length !== actual.length) return { ok: false, needsUpgrade: false }
      return { ok: crypto.timingSafeEqual(expected, actual), needsUpgrade: false }
    } catch {
      return { ok: false, needsUpgrade: false }
    }
  }

  // Kompatibilitas hash SHA-256 lama -> auto-upgrade ke scrypt saat login sukses
  const sha = crypto.createHash('sha256').update(clean, 'utf8').digest('hex')
  if (stored === sha || (clean === '123456' && stored === DEFAULT_HASH_123456)) {
    return { ok: true, needsUpgrade: true }
  }
  if (stored === clean) {
    return { ok: true, needsUpgrade: true }
  }
  return { ok: false, needsUpgrade: false }
}

function parseCookies(req) {
  const raw = String(req?.headers?.cookie || '')
  const out = {}
  if (!raw) return out
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=')
    if (idx === -1) continue
    const k = part.slice(0, idx).trim()
    const v = part.slice(idx + 1).trim()
    if (k) out[k] = decodeURIComponent(v)
  }
  return out
}

export function createSessionToken(userPayload) {
  const secret = getSessionSecret()
  if (!secret) return null
  const nowSec = Math.floor(Date.now() / 1000)
  const payload = {
    username: String(userPayload.username || ''),
    role: userPayload.role === 'admin' ? 'admin' : 'pegawai',
    nip: String(userPayload.nip || userPayload.username || ''),
    iat: nowSec,
    exp: nowSec + SESSION_TTL_SECONDS
  }
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url')
  const sig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url')
  return `${encoded}.${sig}`
}

export function verifySessionToken(token) {
  if (!token || typeof token !== 'string') return null
  const secret = getSessionSecret()
  if (!secret) return null
  const dot = token.indexOf('.')
  if (dot <= 0) return null
  const encoded = token.slice(0, dot)
  const sig = token.slice(dot + 1)
  const expectedSig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url')
  const sigBuf = Buffer.from(sig, 'utf8')
  const expBuf = Buffer.from(expectedSig, 'utf8')
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null
  }
  try {
    const data = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'))
    if (!data?.username || !data?.exp || Math.floor(Date.now() / 1000) > Number(data.exp)) {
      return null
    }
    return data
  } catch {
    return null
  }
}

export function setSessionCookie(res, token) {
  const isProd = process.env.VERCEL === '1' || process.env.NODE_ENV === 'production'
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'HttpOnly',
    'Path=/',
    'SameSite=Lax',
    `Max-Age=${SESSION_TTL_SECONDS}`
  ]
  if (isProd) parts.push('Secure')
  res.setHeader('Set-Cookie', parts.join('; '))
}

export function clearSessionCookie(res) {
  const isProd = process.env.VERCEL === '1' || process.env.NODE_ENV === 'production'
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    'HttpOnly',
    'Path=/',
    'SameSite=Lax',
    'Max-Age=0'
  ]
  if (isProd) parts.push('Secure')
  res.setHeader('Set-Cookie', parts.join('; '))
}

export function readSessionFromRequest(req) {
  const cookies = parseCookies(req)
  const token = cookies[SESSION_COOKIE_NAME]
  return verifySessionToken(token)
}

export function requireSession(req, res) {
  const session = readSessionFromRequest(req)
  if (!session) {
    res.status(401).json({ status: false, success: false, reason: 'Sesi tidak valid atau telah berakhir. Silakan login ulang.' })
    return null
  }
  return session
}

export function requireAdmin(req, res) {
  const session = requireSession(req, res)
  if (!session) return null
  if (session.role !== 'admin') {
    res.status(403).json({ status: false, success: false, reason: 'Akses ditolak: Khusus Administrator Sistem.' })
    return null
  }
  return session
}
