import {
  checkRateLimit,
  cleanNipServer,
  clearSessionCookie,
  createSessionToken,
  getClientIp,
  getSessionSecret,
  getSupabaseServerClient,
  hashPinServer,
  parseJsonBody,
  readSessionFromRequest,
  setSessionCookie,
  verifyPinServer
} from './_lib/auth.js'

const PUBLIC_CFG_MAP = {
  __cfg_tahun_kuota: 'tahunKuota',
  __cfg_kop_baris1: 'kopBaris1',
  __cfg_kop_baris2: 'kopBaris2',
  __cfg_nama_instansi: 'namaInstansi',
  __cfg_kode_satker: 'kodeSatker',
  __cfg_nama_pta: 'namaPta',
  __cfg_alamat_instansi: 'alamatInstansi',
  __cfg_kontak_instansi: 'kontakInstansi',
  __cfg_logo_instansi: 'logoInstansi'
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')

  if (req.method !== 'POST' && req.method !== 'GET') {
    res.setHeader('Allow', 'GET, POST')
    return res.status(405).json({ success: false, message: 'Method Not Allowed' })
  }

  const body = req.method === 'POST' ? parseJsonBody(req) : {}
  const action = String((req.method === 'GET' ? req.query?.action : body?.action) || '')
    .trim()
    .toLowerCase()

  const { sb, hasServiceRole } = getSupabaseServerClient()
  const ip = getClientIp(req)

  try {
    if (action === 'health') {
      if (!sb) {
        return res.status(200).json({
          isSupabase: false,
          connected: false,
          hasServiceRole: false,
          message: 'Konfigurasi Supabase server belum lengkap.'
        })
      }
      const { error } = await sb.from('master_libur').select('id').limit(1)
      return res.status(200).json({
        isSupabase: true,
        connected: !error,
        hasServiceRole,
        hasSessionSecret: Boolean(getSessionSecret()),
        message: error ? `Supabase Error: ${error.message}` : '🟢 Supabase Cloud Terhubung (Server Auth)'
      })
    }

    if (action === 'public_settings') {
      if (!sb) return res.status(200).json({ success: true, settings: {} })
      const { data, error } = await sb
        .from('users')
        .select('username, password')
        .in('username', Object.keys(PUBLIC_CFG_MAP))
        .eq('role', 'config')
      if (error || !Array.isArray(data)) {
        return res.status(200).json({ success: true, settings: {} })
      }
      const settings = {}
      for (const row of data) {
        const key = PUBLIC_CFG_MAP[row.username]
        if (key && row.password !== null && row.password !== undefined) {
          settings[key] = String(row.password)
        }
      }
      return res.status(200).json({ success: true, settings })
    }

    if (action === 'logout') {
      clearSessionCookie(res)
      return res.status(200).json({ success: true })
    }

    if (action === 'me') {
      const sess = readSessionFromRequest(req)
      if (!sess) {
        return res.status(401).json({ valid: false, user: null })
      }
      if (!sb) {
        return res.status(200).json({
          valid: true,
          user: { username: sess.username, role: sess.role, nama: sess.username, jabatan: sess.role === 'admin' ? 'Super Admin' : 'Pegawai', linkBarcode: '' },
          offlineFallback: true
        })
      }

      const { data: userRow, error } = await sb
        .from('users')
        .select('username, role')
        .ilike('username', sess.username)
        .maybeSingle()

      if (error) {
        return res.status(200).json({
          valid: true,
          user: { username: sess.username, role: sess.role, nama: sess.username, jabatan: sess.role === 'admin' ? 'Super Admin' : 'Pegawai', linkBarcode: '' },
          offlineFallback: true
        })
      }
      if (!userRow || userRow.role === 'config') {
        clearSessionCookie(res)
        return res.status(401).json({ valid: false, user: null })
      }

      let nama = userRow.username === 'admin' ? 'Administrator Sistem' : userRow.username
      let jabatan = userRow.role === 'admin' ? 'Super Admin' : 'Pegawai'
      let linkBarcode = ''

      if (userRow.username !== 'admin') {
        const { data: pegData } = await sb
          .from('pegawai')
          .select('nama_pegawai, jabatan, link_barcode_ttd, status')
          .eq('nip', userRow.username)
          .maybeSingle()
        if (pegData) {
          if (['non aktif', 'mutasi'].includes((pegData.status || '').toLowerCase())) {
            clearSessionCookie(res)
            return res.status(401).json({ valid: false, user: null })
          }
          nama = pegData.nama_pegawai || nama
          jabatan = pegData.jabatan || jabatan
          linkBarcode = pegData.link_barcode_ttd || ''
        }
      }

      return res.status(200).json({
        valid: true,
        user: {
          username: userRow.username,
          role: userRow.role === 'admin' ? 'admin' : 'pegawai',
          nama,
          jabatan,
          linkBarcode
        }
      })
    }

    if (req.method !== 'POST') {
      return res.status(405).json({ success: false, message: 'Method Not Allowed' })
    }

    if (!sb) {
      return res.status(503).json({ success: false, message: 'Database server belum terkonfigurasi.' })
    }

    if (action === 'login') {
      const cleanU = cleanNipServer(body?.username).toLowerCase()
      const cleanP = String(body?.password || '').trim()
      if (!cleanU || !cleanP || cleanU.startsWith('__cfg_')) {
        return res.status(400).json({ success: false, message: 'Username / NIP dan PIN wajib diisi.' })
      }

      const rl = checkRateLimit(`login:${ip}:${cleanU}`, 10, 5 * 60 * 1000)
      if (!rl.allowed) {
        return res.status(429).json({
          success: false,
          message: `Terlalu banyak percobaan login gagal. Coba lagi dalam ${rl.retryAfterSec} detik.`
        })
      }

      const { data: userRows, error } = await sb
        .from('users')
        .select('username, password, role')
        .ilike('username', cleanU)

      if (error) {
        return res.status(500).json({ success: false, message: `Error Database Supabase: ${error.message}` })
      }

      const userRow = (userRows || []).find(
        (u) => u.role !== 'config' && !String(u.username || '').startsWith('__cfg_')
      )
      if (!userRow) {
        return res.status(401).json({ success: false, message: 'NIP atau Password salah!' })
      }

      const check = verifyPinServer(userRow.password, cleanP)
      if (!check.ok) {
        return res.status(401).json({ success: false, message: 'NIP atau Password salah!' })
      }

      let nama = userRow.username === 'admin' ? 'Administrator Sistem' : userRow.username
      let jabatan = userRow.role === 'admin' ? 'Super Admin' : 'Pegawai'
      let linkBarcode = ''

      if (userRow.username !== 'admin') {
        const { data: pegData } = await sb
          .from('pegawai')
          .select('nama_pegawai, jabatan, link_barcode_ttd, status')
          .eq('nip', userRow.username)
          .maybeSingle()

        if (pegData) {
          if (['non aktif', 'mutasi'].includes((pegData.status || '').toLowerCase())) {
            return res.status(403).json({
              success: false,
              message: `Akun Anda berstatus ${pegData.status}. Akses ditolak.`
            })
          }
          nama = pegData.nama_pegawai || nama
          jabatan = pegData.jabatan || jabatan
          linkBarcode = pegData.link_barcode_ttd || ''
        }
      }

      // Upgrade otomatis hash SHA-256 lama ke scrypt ber-salt di background
      if (check.needsUpgrade) {
        try {
          const upgraded = hashPinServer(cleanP)
          await sb
            .from('users')
            .update({ password: upgraded, updated_at: new Date().toISOString() })
            .eq('username', userRow.username)
        } catch {}
      }

      const normalizedUser = {
        username: userRow.username,
        role: userRow.role === 'admin' ? 'admin' : 'pegawai',
        nama,
        jabatan,
        linkBarcode
      }

      const sessionToken = createSessionToken({
        username: normalizedUser.username,
        role: normalizedUser.role,
        nip: normalizedUser.username
      })
      if (sessionToken) {
        setSessionCookie(res, sessionToken)
      }

      return res.status(200).json({
        success: true,
        user: normalizedUser,
        hasServiceRole,
        cookieIssued: Boolean(sessionToken)
      })
    }

    if (action === 'register') {
      const cleanN = cleanNipServer(body?.nip)
      const cleanP = String(body?.password || '').trim()
      if (!cleanN || cleanN.toLowerCase() === 'admin' || cleanN.toLowerCase().startsWith('__cfg_')) {
        return res.status(400).json({ success: false, message: 'NIP tidak valid untuk pendaftaran mandiri.' })
      }
      if (!/^\d{6}$/.test(cleanP)) {
        return res.status(400).json({ success: false, message: 'NIP wajib diisi dan PIN harus 6 angka!' })
      }
      const rl = checkRateLimit(`register:${ip}:${cleanN}`, 8, 5 * 60 * 1000)
      if (!rl.allowed) {
        return res.status(429).json({ success: false, message: `Terlalu banyak percobaan. Coba lagi dalam ${rl.retryAfterSec} detik.` })
      }

      const { data: peg, error: pegErr } = await sb
        .from('pegawai')
        .select('nip, status')
        .eq('nip', cleanN)
        .maybeSingle()
      if (pegErr) return res.status(500).json({ success: false, message: pegErr.message })
      if (!peg) return res.status(404).json({ success: false, message: 'NIP tidak ditemukan, silahkan hubungi kepegawaian' })
      if (['non aktif', 'mutasi'].includes((peg.status || '').toLowerCase())) {
        return res.status(403).json({ success: false, message: `Status kepegawaian Anda ${peg.status}. Tidak dapat mendaftar akun.` })
      }

      const { data: existingUser } = await sb
        .from('users')
        .select('username, password')
        .eq('username', cleanN)
        .maybeSingle()
      if (existingUser && String(existingUser.password || '').trim() !== '') {
        return res.status(409).json({
          success: false,
          message: 'Akun dengan NIP ini sudah terdaftar. Gunakan menu Lupa PIN bila lupa PIN Anda.'
        })
      }

      const hashedPass = hashPinServer(cleanP)
      const { error: userErr } = await sb
        .from('users')
        .upsert({ username: cleanN, password: hashedPass, role: 'pegawai' }, { onConflict: 'username' })
      if (userErr) return res.status(500).json({ success: false, message: userErr.message })
      return res.status(200).json({ success: true, message: 'Daftar akun berhasil! Silakan masuk dengan PIN Anda.' })
    }

    if (action === 'forgot_password') {
      const cleanN = cleanNipServer(body?.nip)
      const cleanP = String(body?.password || '').trim()
      const cleanWa4 = String(body?.verifikasiWa || '').replace(/\D/g, '').trim()

      if (!cleanN || cleanN.toLowerCase() === 'admin' || cleanN.toLowerCase().startsWith('__cfg_')) {
        return res.status(400).json({ success: false, message: 'Reset PIN mandiri hanya tersedia untuk akun Pegawai.' })
      }
      if (!/^\d{6}$/.test(cleanP)) {
        return res.status(400).json({ success: false, message: 'NIP wajib diisi dan PIN baru harus 6 angka!' })
      }
      if (!/^\d{4}$/.test(cleanWa4)) {
        return res.status(400).json({
          success: false,
          message: 'Wajib memasukkan 4 digit terakhir nomor WhatsApp yang terdaftar untuk verifikasi!'
        })
      }

      const rl = checkRateLimit(`forgot:${ip}:${cleanN}`, 6, 10 * 60 * 1000)
      if (!rl.allowed) {
        return res.status(429).json({
          success: false,
          message: `Terlalu banyak percobaan reset PIN. Coba lagi dalam ${rl.retryAfterSec} detik.`
        })
      }

      const { data: peg } = await sb
        .from('pegawai')
        .select('nip, no_wa, status')
        .eq('nip', cleanN)
        .maybeSingle()
      if (!peg) return res.status(404).json({ success: false, message: 'NIP tidak ditemukan, silahkan hubungi kepegawaian' })
      if (['non aktif', 'mutasi'].includes((peg.status || '').toLowerCase())) {
        return res.status(403).json({ success: false, message: `Akun Anda berstatus ${peg.status}. Reset PIN ditolak.` })
      }

      const waClean = String(peg.no_wa || '').replace(/\D/g, '')
      if (waClean.length < 4) {
        return res.status(400).json({
          success: false,
          message: 'Nomor WhatsApp Anda belum terdaftar di Master Pegawai. Silakan hubungi Admin Kepegawaian untuk reset PIN.'
        })
      }
      if (!waClean.endsWith(cleanWa4)) {
        return res.status(403).json({ success: false, message: '4 digit terakhir nomor WhatsApp verifikasi tidak cocok.' })
      }

      const hashedPass = hashPinServer(cleanP)
      const { error: upErr } = await sb
        .from('users')
        .upsert({ username: cleanN, password: hashedPass, role: 'pegawai' }, { onConflict: 'username' })
      if (upErr) return res.status(500).json({ success: false, message: upErr.message })
      return res.status(200).json({ success: true, message: 'PIN berhasil diubah! Silakan masuk ke aplikasi.' })
    }

    return res.status(400).json({ success: false, message: 'Aksi autentikasi tidak dikenali.' })
  } catch (err) {
    return res.status(500).json({ success: false, message: err?.message || 'Kesalahan server autentikasi' })
  }
}
