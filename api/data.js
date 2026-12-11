import {
  cleanNipServer,
  getSupabaseServerClient,
  hashPinServer,
  parseJsonBody,
  requireSession
} from './_lib/auth.js'

const ALLOWED_TABLES = new Set([
  'users',
  'pegawai',
  'masa_kerja',
  'master_cuti',
  'master_libur',
  'pengajuan_cuti',
  'petugas_cuti',
  'atasan_pns',
  'atasan_pppk',
  'pemberi_cuti',
  'master_kgb',
  'penerima_notifikasi',
  'izin_keluar'
])

const PUBLIC_REFERENCE_READ_TABLES = new Set([
  'master_libur',
  'petugas_cuti',
  'atasan_pns',
  'atasan_pppk',
  'pemberi_cuti',
  'penerima_notifikasi'
])

const OWN_NIP_READ_TABLES = new Set([
  'pegawai',
  'masa_kerja',
  'master_cuti',
  'master_kgb'
])

function applyFilters(query, filters = []) {
  let q = query
  for (const f of filters) {
    if (!f || !f.type || !f.col) continue
    if (f.type === 'eq') q = q.eq(f.col, f.val)
    else if (f.type === 'ilike') q = q.ilike(f.col, f.val)
    else if (f.type === 'in' && Array.isArray(f.val)) q = q.in(f.col, f.val)
  }
  return q
}

function sanitizeUserPayloadHashes(rows) {
  const arr = Array.isArray(rows) ? rows : [rows]
  return arr.map((r) => {
    if (!r || typeof r !== 'object') return r
    const copy = { ...r }
    if (
      copy.role !== 'config' &&
      !String(copy.username || '').startsWith('__cfg_') &&
      typeof copy.password === 'string' &&
      copy.password.trim() !== '' &&
      !copy.password.startsWith('scrypt$v1$') &&
      !/^[a-f0-9]{64}$/i.test(copy.password.trim())
    ) {
      copy.password = hashPinServer(copy.password)
    }
    return copy
  })
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: { message: 'Method Not Allowed' } })
  }

  const session = requireSession(req, res)
  if (!session) return

  const { sb } = getSupabaseServerClient()
  if (!sb) {
    return res.status(503).json({ error: { message: 'Database Supabase belum terkonfigurasi di server.' } })
  }

  const body = parseJsonBody(req)
  const table = String(body?.table || '').trim()
  const op = String(body?.op || 'select').trim().toLowerCase()
  const selectCols = String(body?.select || '*').trim() || '*'
  const filters = Array.isArray(body?.filters) ? body.filters : []
  const orders = Array.isArray(body?.orders) ? body.orders : []
  const limitNum = body?.limit ? Number(body.limit) : null
  const singleMode = body?.singleMode || null // 'single' | 'maybeSingle' | null
  const onConflict = body?.onConflict ? String(body.onConflict) : undefined
  let payload = body?.payload

  if (!ALLOWED_TABLES.has(table)) {
    return res.status(400).json({ error: { message: 'Nama tabel tidak valid.' } })
  }

  const isAdmin = session.role === 'admin'
  const sessionNip = cleanNipServer(session.nip || session.username)

  // Larang pembacaan atau modifikasi __cfg_fonnte_token lewat /api/data (wajib lewat /api/fonnte)
  if (table === 'users') {
    const isReadingNotifCfgOnly =
      op === 'select' &&
      filters.some((f) => f?.type === 'eq' && f?.col === 'username' && f?.val === '__cfg_penerima_notifikasi')

    if (!isAdmin && !isReadingNotifCfgOnly) {
      return res.status(403).json({ error: { message: 'Akses ditolak: Tabel akun hanya dapat diakses Administrator.' } })
    }
    const items = Array.isArray(payload) ? payload : payload ? [payload] : []
    if (items.some((r) => String(r?.username || '').trim() === '__cfg_fonnte_token')) {
      return res.status(403).json({ error: { message: 'Token Fonnte hanya dapat dikelola melalui /api/fonnte.' } })
    }
    if (op === 'insert' || op === 'update' || op === 'upsert') {
      const sanitized = sanitizeUserPayloadHashes(payload)
      payload = Array.isArray(payload) ? sanitized : sanitized[0]
    }
  }

  let pejabatLookupOnly = false

  // Otorisasi ketat untuk peran Pegawai
  if (!isAdmin) {
    if (table === 'users') {
      // Hanya diperbolehkan membaca __cfg_penerima_notifikasi (telah divalidasi di atas)
      filters.length = 0
      filters.push({ type: 'eq', col: 'username', val: '__cfg_penerima_notifikasi' })
      filters.push({ type: 'eq', col: 'role', val: 'config' })
    } else if (OWN_NIP_READ_TABLES.has(table)) {
      if (op !== 'select') {
        return res.status(403).json({ error: { message: `Akses ditolak: Pegawai tidak diizinkan mengubah tabel ${table}.` } })
      }
      const isPejabatDropdown =
        table === 'pegawai' &&
        selectCols.replace(/\s+/g, '') === 'nip,nama_pegawai,jabatan,status' &&
        !filters.some((f) => f?.col === 'nip')
      if (isPejabatDropdown) {
        pejabatLookupOnly = true
      } else {
        // Paksa filter hanya NIP sendiri
        filters.push({ type: 'eq', col: 'nip', val: sessionNip })
      }
    } else if (PUBLIC_REFERENCE_READ_TABLES.has(table)) {
      if (op !== 'select') {
        return res.status(403).json({ error: { message: `Akses ditolak: Pegawai tidak diizinkan mengubah tabel ${table}.` } })
      }
      if (table === 'penerima_notifikasi') {
        filters.push({ type: 'eq', col: 'is_active', val: true })
      }
    } else if (table === 'pengajuan_cuti' || table === 'izin_keluar') {
      if (op === 'select') {
        filters.push({ type: 'eq', col: 'nip', val: sessionNip })
      } else if (op === 'insert') {
        const rows = (Array.isArray(payload) ? payload : [payload]).map((r) => ({
          ...r,
          nip: sessionNip,
          status_approval: 'Menunggu',
          tgl_approval: null,
          catatan_approval: '',
          no_surat: ''
        }))
        payload = Array.isArray(payload) ? rows : rows[0]
      } else if (op === 'update') {
        filters.push({ type: 'eq', col: 'nip', val: sessionNip })
        filters.push({ type: 'eq', col: 'status_approval', val: 'Menunggu' })
        if (payload && typeof payload === 'object') {
          delete payload.status_approval
          delete payload.tgl_approval
          delete payload.catatan_approval
          delete payload.no_surat
          delete payload.nip
        }
      } else if (op === 'delete') {
        filters.push({ type: 'eq', col: 'nip', val: sessionNip })
        filters.push({ type: 'eq', col: 'status_approval', val: 'Menunggu' })
      } else {
        return res.status(403).json({ error: { message: 'Operasi tidak diizinkan untuk Pegawai.' } })
      }
    } else {
      return res.status(403).json({ error: { message: 'Akses ditolak.' } })
    }
  }

  try {
    let q = sb.from(table)
    if (op === 'select') {
      q = q.select(selectCols)
      q = applyFilters(q, filters)
      if (table === 'users') {
        q = q.neq('username', '__cfg_fonnte_token')
      }
      for (const o of orders) {
        if (o?.col) q = q.order(o.col, { ascending: o.ascending !== false })
      }
      if (limitNum && Number.isFinite(limitNum) && limitNum > 0) {
        q = q.limit(limitNum)
      }
      if (singleMode === 'single') q = q.single()
      else if (singleMode === 'maybeSingle') q = q.maybeSingle()
    } else if (op === 'insert') {
      q = q.insert(payload)
      if (body?.returning) q = q.select(selectCols)
    } else if (op === 'upsert') {
      q = q.upsert(payload, onConflict ? { onConflict } : undefined)
      if (body?.returning) q = q.select(selectCols)
    } else if (op === 'update') {
      q = q.update(payload)
      q = applyFilters(q, filters)
      if (table === 'users') {
        q = q.neq('username', '__cfg_fonnte_token')
      }
      if (body?.returning) q = q.select(selectCols)
    } else if (op === 'delete') {
      q = q.delete()
      q = applyFilters(q, filters)
      if (table === 'users') {
        q = q.neq('username', '__cfg_fonnte_token')
      }
    } else {
      return res.status(400).json({ error: { message: 'Operasi tidak dikenali.' } })
    }

    const result = await q
    if (pejabatLookupOnly && Array.isArray(result?.data)) {
      const filteredPejabat = result.data
        .filter((p) => {
          const j = String(p?.jabatan || '').toLowerCase()
          const st = String(p?.status || 'aktif').toLowerCase()
          if (st === 'non aktif' || st === 'mutasi') return false
          return /ketua/.test(j)
        })
        .map((p) => ({
          nip: p.nip,
          nama_pegawai: p.nama_pegawai,
          jabatan: p.jabatan,
          status: p.status
        }))
      return res.status(200).json({ data: filteredPejabat, error: result.error ?? null })
    }
    // Jangan pernah bocorkan hash password users bila tidak perlu
    if (op === 'select' && table === 'users' && result?.data) {
      const strip = (row) => (row && row.role !== 'config' ? { ...row, password: '' } : row)
      const cleaned = Array.isArray(result.data) ? result.data.map(strip) : strip(result.data)
      return res.status(200).json({ data: cleaned, error: result.error })
    }

    return res.status(200).json({ data: result.data ?? null, error: result.error ?? null })
  } catch (err) {
    return res.status(500).json({ error: { message: err?.message || 'Kesalahan query server' } })
  }
}
