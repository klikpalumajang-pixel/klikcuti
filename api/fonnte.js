import crypto from 'node:crypto'
import {
  checkRateLimit,
  getClientIp,
  getSupabaseServerClient as getServerSb,
  parseJsonBody,
  requireAdmin,
  requireSession,
  verifyPinServer
} from './_lib/auth.js'

const CFG_FONNTE_USERNAME = '__cfg_fonnte_token'

function getEncryptionKey() {
  const seed = String(
    process.env.FONNTE_CONFIG_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || ''
  ).trim()
  if (!seed) return null
  return crypto.createHash('sha256').update(seed, 'utf8').digest()
}

function encryptToken(plainToken) {
  const key = getEncryptionKey()
  if (!key) return null
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv)
  const encrypted = Buffer.concat([cipher.update(plainToken, 'utf8'), cipher.final()])
  const authTag = cipher.getAuthTag()
  return `enc:v1:${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted.toString('hex')}`
}

function decryptToken(storedValue) {
  if (!storedValue || typeof storedValue !== 'string' || !storedValue.startsWith('enc:v1:')) {
    return null
  }
  const key = getEncryptionKey()
  if (!key) return null
  try {
    const parts = storedValue.split(':')
    if (parts.length !== 5) return null
    const [, , ivHex, tagHex, dataHex] = parts
    const iv = Buffer.from(ivHex, 'hex')
    const authTag = Buffer.from(tagHex, 'hex')
    const encrypted = Buffer.from(dataHex, 'hex')
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv)
    decipher.setAuthTag(authTag)
    const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()])
    return decrypted.toString('utf8').trim()
  } catch {
    return null
  }
}

function maskToken(token) {
  const s = String(token || '').trim()
  if (!s) return ''
  if (s.length <= 4) return '••••'
  return `${'•'.repeat(Math.min(12, s.length - 4))}${s.slice(-4)}`
}

async function verifyAdminCredentials(sb, adminUsername, adminPin) {
  if (!sb) return { ok: false, reason: 'Koneksi Supabase server belum terkonfigurasi.' }
  const cleanUser = String(adminUsername || '').trim().toLowerCase()
  const cleanPin = String(adminPin || '').trim()
  if (!cleanUser || !cleanPin) {
    return { ok: false, reason: 'Username dan PIN Administrator wajib diisi untuk verifikasi.' }
  }

  const { data: userRow, error } = await sb
    .from('users')
    .select('username, password, role')
    .ilike('username', cleanUser)
    .maybeSingle()

  if (error || !userRow || userRow.role !== 'admin') {
    return { ok: false, reason: 'Akun Administrator tidak ditemukan atau tidak berwenang.' }
  }

  const pinCheck = verifyPinServer(userRow.password, cleanPin)
  if (!pinCheck.ok) {
    return { ok: false, reason: 'PIN Administrator salah. Perubahan token ditolak.' }
  }
  return { ok: true, username: userRow.username }
}

async function resolveEffectiveToken(sb) {
  if (sb) {
    try {
      const { data } = await sb
        .from('users')
        .select('password')
        .eq('username', CFG_FONNTE_USERNAME)
        .eq('role', 'config')
        .maybeSingle()

      if (data?.password) {
        const plain = decryptToken(data.password)
        if (plain) {
          return {
            token: plain,
            source: 'panel_admin',
            maskedToken: maskToken(plain)
          }
        }
      }
    } catch {
      // fallback ke server env
    }
  }

  const envToken = String(process.env.FONNTE_TOKEN || '').trim()
  if (envToken) {
    return {
      token: envToken,
      source: 'server_env',
      maskedToken: maskToken(envToken)
    }
  }

  return { token: '', source: 'none', maskedToken: '' }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ status: false, reason: 'Method Not Allowed' })
  }

  const body = parseJsonBody(req)
  const action = String(body?.action || '').trim().toLowerCase()
  const { sb } = getServerSb()
  const ip = getClientIp(req)

  try {
    if (action === 'config_status') {
      const session = requireAdmin(req, res)
      if (!session) return
      const info = await resolveEffectiveToken(sb)
      return res.status(200).json({
        status: true,
        configured: Boolean(info.token),
        source: info.source,
        maskedToken: info.maskedToken,
        canManageInPanel: Boolean(getEncryptionKey() && sb)
      })
    }

    if (action === 'save_token') {
      const session = requireAdmin(req, res)
      if (!session) return
      const rl = checkRateLimit(`fonnte-admin:${ip}:${session.username}`, 6, 5 * 60 * 1000)
      if (!rl.allowed) {
        return res.status(429).json({
          status: false,
          reason: `Terlalu banyak percobaan. Coba lagi dalam ${rl.retryAfterSec} detik.`
        })
      }

      if (!getEncryptionKey()) {
        return res.status(400).json({
          status: false,
          reason:
            'Variabel server FONNTE_CONFIG_SECRET belum disetel di Vercel Environment Variables (Secret).'
        })
      }

      const auth = await verifyAdminCredentials(sb, body?.adminUsername, body?.adminPin)
      if (!auth.ok) {
        return res.status(401).json({ status: false, reason: auth.reason })
      }

      const cleanToken = String(body?.token || '').trim()
      if (cleanToken.length < 8) {
        return res.status(400).json({
          status: false,
          reason: 'Token Fonnte tidak valid (minimal 8 karakter).'
        })
      }

      const encrypted = encryptToken(cleanToken)
      if (!encrypted) {
        return res.status(500).json({ status: false, reason: 'Gagal mengenkripsi token di server.' })
      }

      const { error } = await sb.from('users').upsert(
        {
          username: CFG_FONNTE_USERNAME,
          password: encrypted,
          role: 'config',
          updated_at: new Date().toISOString()
        },
        { onConflict: 'username' }
      )
      if (error) {
        return res.status(500).json({ status: false, reason: `Gagal menyimpan ke database: ${error.message}` })
      }

      let deviceCheck = null
      try {
        const upstream = await fetch('https://api.fonnte.com/device', {
          method: 'POST',
          headers: { Authorization: cleanToken }
        })
        deviceCheck = await upstream.json()
      } catch {
        deviceCheck = null
      }

      return res.status(200).json({
        status: true,
        configured: true,
        source: 'panel_admin',
        maskedToken: maskToken(cleanToken),
        deviceCheck
      })
    }

    if (action === 'delete_token') {
      const session = requireAdmin(req, res)
      if (!session) return
      const rl = checkRateLimit(`fonnte-admin:${ip}:${session.username}`, 6, 5 * 60 * 1000)
      if (!rl.allowed) {
        return res.status(429).json({
          status: false,
          reason: `Terlalu banyak percobaan. Coba lagi dalam ${rl.retryAfterSec} detik.`
        })
      }

      const auth = await verifyAdminCredentials(sb, body?.adminUsername, body?.adminPin)
      if (!auth.ok) {
        return res.status(401).json({ status: false, reason: auth.reason })
      }

      const { error } = await sb
        .from('users')
        .delete()
        .eq('username', CFG_FONNTE_USERNAME)
        .eq('role', 'config')
      if (error) {
        return res.status(500).json({ status: false, reason: `Gagal menghapus token: ${error.message}` })
      }

      const nextInfo = await resolveEffectiveToken(sb)
      return res.status(200).json({
        status: true,
        configured: Boolean(nextInfo.token),
        source: nextInfo.source,
        maskedToken: nextInfo.maskedToken
      })
    }

    if (action === 'device') {
      const session = requireAdmin(req, res)
      if (!session) return
      const tokenInfo = await resolveEffectiveToken(sb)
      if (!tokenInfo.token) {
        return res.status(200).json({
          status: false,
          reason: 'Token Fonnte belum disetel (atur lewat Panel Admin → Pengaturan Notifikasi)'
        })
      }
      const upstream = await fetch('https://api.fonnte.com/device', {
        method: 'POST',
        headers: { Authorization: tokenInfo.token }
      })
      const data = await upstream.json()
      return res.status(200).json(data)
    }

    if (action === 'send') {
      const session = requireSession(req, res)
      if (!session) return
      const rl = checkRateLimit(`fonnte-send:${session.username}:${ip}`, 40, 60 * 1000)
      if (!rl.allowed) {
        return res.status(429).json({
          status: false,
          reason: `Batas pengiriman notifikasi tercapai. Coba lagi dalam ${rl.retryAfterSec} detik.`
        })
      }

      const target = String(body?.target || '').trim()
      const message = String(body?.message || '').trim()
      if (!target || !message) {
        return res.status(400).json({ status: false, reason: 'Nomor tujuan dan pesan wajib diisi' })
      }
      if (!/^[0-9+\-\s]{8,25}$/.test(target)) {
        return res.status(400).json({ status: false, reason: 'Format nomor tujuan tidak valid.' })
      }
      if (message.length > 4000) {
        return res.status(400).json({ status: false, reason: 'Pesan notifikasi melebihi batas panjang.' })
      }

      const tokenInfo = await resolveEffectiveToken(sb)
      if (!tokenInfo.token) {
        return res.status(200).json({
          status: false,
          reason: 'Token Fonnte belum disetel (atur lewat Panel Admin → Pengaturan Notifikasi)'
        })
      }

      const formData = new FormData()
      formData.append('target', target)
      formData.append('message', message)
      formData.append('countryCode', '62')

      const upstream = await fetch('https://api.fonnte.com/send', {
        method: 'POST',
        headers: { Authorization: tokenInfo.token },
        body: formData
      })
      const data = await upstream.json()
      return res.status(200).json(data)
    }

    return res.status(400).json({ status: false, reason: 'Aksi Fonnte tidak valid' })
  } catch (err) {
    return res.status(502).json({
      status: false,
      reason: err?.message || 'Gagal menghubungi server Fonnte'
    })
  }
}
