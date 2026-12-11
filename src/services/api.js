import { supabase as rawSupabase, isSupabaseConfigured, isDemoMode } from '../lib/supabase.js'

const IS_LOCALHOST_DEV =
  typeof window !== 'undefined' &&
  /^(localhost|127\.0\.0\.1)$/i.test(window.location?.hostname || '')

let _localServerApiChecked = false
let _localServerApiReady = false

async function detectServerApiForLocalhost() {
  if (!IS_LOCALHOST_DEV) return true
  if (_localServerApiChecked) return _localServerApiReady
  _localServerApiChecked = true
  try {
    const res = await fetch('/api/auth?action=health', { method: 'GET', credentials: 'include' })
    const ct = res.headers.get('content-type') || ''
    _localServerApiReady = res.ok && ct.includes('application/json')
  } catch {
    _localServerApiReady = false
  }
  return _localServerApiReady
}

function shouldUseServerProxy() {
  if (!isSupabaseConfigured()) return false
  if (!IS_LOCALHOST_DEV) return true
  return _localServerApiReady
}

class ServerTableQuery {
  constructor(table) {
    this.table = table
    this.op = 'select'
    this.selectCols = '*'
    this.filters = []
    this.orders = []
    this.limitNum = null
    this.singleMode = null
    this.payload = null
    this.onConflict = undefined
    this.returning = false
  }
  select(cols = '*') {
    if (this.op !== 'select') {
      this.returning = true
      this.selectCols = cols
    } else {
      this.selectCols = cols
    }
    return this
  }
  insert(rows) {
    this.op = 'insert'
    this.payload = rows
    return this
  }
  upsert(rows, opts = {}) {
    this.op = 'upsert'
    this.payload = rows
    this.onConflict = opts?.onConflict
    return this
  }
  update(values) {
    this.op = 'update'
    this.payload = values
    return this
  }
  delete() {
    this.op = 'delete'
    return this
  }
  eq(col, val) {
    this.filters.push({ type: 'eq', col, val })
    return this
  }
  ilike(col, val) {
    this.filters.push({ type: 'ilike', col, val })
    return this
  }
  in(col, val) {
    this.filters.push({ type: 'in', col, val })
    return this
  }
  order(col, opts = {}) {
    this.orders.push({ col, ascending: opts?.ascending !== false })
    return this
  }
  limit(n) {
    this.limitNum = n
    return this
  }
  single() {
    this.singleMode = 'single'
    return this
  }
  maybeSingle() {
    this.singleMode = 'maybeSingle'
    return this
  }
  then(resolve, reject) {
    return this._execute().then(resolve, reject)
  }
  async _execute() {
    try {
      const res = await fetch('/api/data', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          table: this.table,
          op: this.op,
          select: this.selectCols,
          filters: this.filters,
          orders: this.orders,
          limit: this.limitNum,
          singleMode: this.singleMode,
          payload: this.payload,
          onConflict: this.onConflict,
          returning: this.returning
        })
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        return {
          data: null,
          error: json?.error || { message: json?.reason || `HTTP ${res.status}` }
        }
      }
      return { data: json?.data ?? null, error: json?.error ?? null }
    } catch (err) {
      return { data: null, error: { message: err?.message || 'Koneksi server gagal' } }
    }
  }
}

const supabase = {
  from(table) {
    if (shouldUseServerProxy()) {
      return new ServerTableQuery(table)
    }
    return rawSupabase.from(table)
  }
}
import {
  DEMO_APP_SETTINGS,
  DEMO_PEGAWAI,
  DEMO_USERS,
  DEMO_MASA_KERJA,
  DEMO_MASTER_CUTI,
  DEMO_MASTER_LIBUR,
  DEMO_PETUGAS_CUTI,
  DEMO_ATASAN_PNS,
  DEMO_ATASAN_PPPK,
  DEMO_PEMBERI_CUTI,
  DEMO_PENERIMA_NOTIFIKASI,
  DEMO_MASTER_KGB,
  DEMO_PENGAJUAN_CUTI,
  DEMO_IZIN_KELUAR
} from '../lib/demoData.js'
import {
  cleanNip,
  hashPassword,
  formatStrDate,
  parseDate,
  toInputDate,
  hitungMasaKerja,
  getNamaSingkatInstansi,
  serializeLampiranFile,
  parseLampiranFile
} from '../lib/utils.js'

export { parseLampiranFile }

// ============================================================================
// INITIAL SEED DATA BERSIH UNTUK LOCAL STORAGE FALLBACK (ATAU DATASET DEMO FIKTIF)
// ============================================================================
const DEFAULT_HASH_123456 = '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92'
const DEMO_ACTIVE = isDemoMode()
const STORAGE_PREFIX = DEMO_ACTIVE ? 'klikcuti_demo_' : 'klikcuti_'
export const SESSION_STORAGE_KEY = `${STORAGE_PREFIX}user_session`

const INITIAL_PEGAWAI = DEMO_ACTIVE ? DEMO_PEGAWAI : []

const INITIAL_USERS = DEMO_ACTIVE
  ? DEMO_USERS
  : [{ username: 'admin', password: DEFAULT_HASH_123456, role: 'admin' }]

const INITIAL_MASA_KERJA = DEMO_ACTIVE ? DEMO_MASA_KERJA : []

const INITIAL_MASTER_CUTI = DEMO_ACTIVE ? DEMO_MASTER_CUTI : []

const INITIAL_MASTER_LIBUR = DEMO_ACTIVE
  ? DEMO_MASTER_LIBUR
  : [
      { id: 1, tanggal_libur: '2026-01-01', keterangan: 'Tahun Baru 2026 Masehi' },
      { id: 2, tanggal_libur: '2026-02-17', keterangan: 'Tahun Baru Imlek 2577' },
      { id: 3, tanggal_libur: '2026-03-20', keterangan: 'Hari Raya Idul Fitri 1447 H' },
      { id: 4, tanggal_libur: '2026-03-21', keterangan: 'Hari Raya Idul Fitri 1447 H' },
      { id: 5, tanggal_libur: '2026-03-23', keterangan: 'Cuti Bersama Idul Fitri 1447 H' },
      { id: 6, tanggal_libur: '2026-05-01', keterangan: 'Hari Buruh Internasional' },
      { id: 7, tanggal_libur: '2026-08-17', keterangan: 'Hari Kemerdekaan RI' }
    ]

const INITIAL_PETUGAS_CUTI = DEMO_ACTIVE ? DEMO_PETUGAS_CUTI : []

const INITIAL_ATASAN_PNS = DEMO_ACTIVE ? DEMO_ATASAN_PNS : []

const INITIAL_ATASAN_PPPK = DEMO_ACTIVE ? DEMO_ATASAN_PPPK : []

const INITIAL_PEMBERI_CUTI = DEMO_ACTIVE ? DEMO_PEMBERI_CUTI : []

const INITIAL_PENERIMA_NOTIFIKASI = DEMO_ACTIVE ? DEMO_PENERIMA_NOTIFIKASI : []

const INITIAL_MASTER_KGB = DEMO_ACTIVE ? DEMO_MASTER_KGB : []

const INITIAL_PENGAJUAN = DEMO_ACTIVE ? DEMO_PENGAJUAN_CUTI : []

const INITIAL_IZIN_KELUAR = DEMO_ACTIVE ? DEMO_IZIN_KELUAR : []

// LocalStorage Persistence Helpers
function getLocal(key, defaultData) {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${key}`)
    if (raw) return JSON.parse(raw)
  } catch (e) {
    console.error(e)
  }
  return defaultData
}

function setLocal(key, data) {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(data))
  } catch (e) {
    console.error(e)
  }
}

// ============================================================================
// PENGATURAN APLIKASI (TAHUN KUOTA, NAMA PA, KODE SATKER, PTA & ALAMAT)
// ============================================================================
export const DEFAULT_APP_SETTINGS = DEMO_ACTIVE
  ? DEMO_APP_SETTINGS
  : {
      tahunKuota: '2026',
      kopBaris1: 'MAHKAMAH AGUNG REPUBLIK INDONESIA',
      kopBaris2: 'DIREKTORAT JENDERAL BADAN PERADILAN AGAMA',
      namaInstansi: 'Pengadilan Agama',
      kodeSatker: 'WXX-AX',
      namaPta: 'Pengadilan Tinggi Agama',
      alamatInstansi: 'Alamat Satuan Kerja Pengadilan Agama',
      kontakInstansi: '',
      logoInstansi: ''
    }

// Inisialisasi awal localStorage
function initLocalDb(forceReset = false) {
  const ensure = (key, data) => {
    if (forceReset || !localStorage.getItem(`${STORAGE_PREFIX}${key}`)) {
      setLocal(key, data)
    }
  }

  ensure('pegawai', INITIAL_PEGAWAI)
  ensure('users', INITIAL_USERS)
  ensure('masa_kerja', INITIAL_MASA_KERJA)
  ensure('master_cuti', INITIAL_MASTER_CUTI)
  ensure('master_libur', INITIAL_MASTER_LIBUR)
  ensure('petugas_cuti', INITIAL_PETUGAS_CUTI)
  ensure('atasan_pns', INITIAL_ATASAN_PNS)
  ensure('atasan_pppk', INITIAL_ATASAN_PPPK)
  ensure('pemberi_cuti', INITIAL_PEMBERI_CUTI)
  if (forceReset || !localStorage.getItem(`${STORAGE_PREFIX}master_kgb`)) {
    setLocal('master_kgb', INITIAL_MASTER_KGB)
  } else {
    // Sanitasi otomatis cache master_kgb jika ada tanggal yang terbalik dari versi terdahulu
    try {
      const stored = JSON.parse(localStorage.getItem(`${STORAGE_PREFIX}master_kgb`) || '[]')
      if (Array.isArray(stored) && stored.length > 0) {
        let fixed = false
        const cleaned = stored.map(item => {
          const tglTerakhir = formatStrDate(item.tgl_kgb_terakhir)
          const tglNext = hitungKGBBerikutnya(tglTerakhir)
          if (item.tgl_kgb_terakhir !== tglTerakhir || item.tgl_kgb_berikutnya !== tglNext) {
            fixed = true
            return { ...item, tgl_kgb_terakhir: tglTerakhir, tgl_kgb_berikutnya: tglNext }
          }
          return item
        })
        if (fixed) setLocal('master_kgb', cleaned)
      }
    } catch {}
  }
  ensure('pengajuan_cuti', INITIAL_PENGAJUAN)
  ensure('izin_keluar', INITIAL_IZIN_KELUAR)
  ensure('penerima_notifikasi', INITIAL_PENERIMA_NOTIFIKASI)
  ensure('app_settings', DEFAULT_APP_SETTINGS)
}

export function resetDemoDatabase() {
  initLocalDb(true)
  return { success: true, message: 'Data simulasi demo berhasil dikembalikan ke kondisi awal.' }
}

initLocalDb()

/**
 * Mengambil pengaturan aplikasi secara sinkron dari cache lokal.
 */
export function getAppSettingsSync() {
  const stored = getLocal('app_settings', {})
  return {
    tahunKuota: String(stored?.tahunKuota || DEFAULT_APP_SETTINGS.tahunKuota).trim() || DEFAULT_APP_SETTINGS.tahunKuota,
    kopBaris1: stored?.kopBaris1 !== undefined ? String(stored.kopBaris1).trim() : (DEFAULT_APP_SETTINGS.kopBaris1 || 'MAHKAMAH AGUNG REPUBLIK INDONESIA'),
    kopBaris2: stored?.kopBaris2 !== undefined ? String(stored.kopBaris2).trim() : (DEFAULT_APP_SETTINGS.kopBaris2 || 'DIREKTORAT JENDERAL BADAN PERADILAN AGAMA'),
    namaInstansi: String(stored?.namaInstansi || DEFAULT_APP_SETTINGS.namaInstansi).trim() || DEFAULT_APP_SETTINGS.namaInstansi,
    kodeSatker: String(stored?.kodeSatker || DEFAULT_APP_SETTINGS.kodeSatker).trim() || DEFAULT_APP_SETTINGS.kodeSatker,
    namaPta: String(stored?.namaPta || DEFAULT_APP_SETTINGS.namaPta).trim() || DEFAULT_APP_SETTINGS.namaPta,
    alamatInstansi: String(stored?.alamatInstansi || DEFAULT_APP_SETTINGS.alamatInstansi).trim() || DEFAULT_APP_SETTINGS.alamatInstansi,
    kontakInstansi: stored?.kontakInstansi !== undefined ? String(stored.kontakInstansi).trim() : (DEFAULT_APP_SETTINGS.kontakInstansi || ''),
    logoInstansi: stored?.logoInstansi !== undefined ? String(stored.logoInstansi).trim() : (DEFAULT_APP_SETTINGS.logoInstansi || '')
  }
}

const APP_CFG_USERNAMES = {
  tahunKuota: '__cfg_tahun_kuota',
  kopBaris1: '__cfg_kop_baris1',
  kopBaris2: '__cfg_kop_baris2',
  namaInstansi: '__cfg_nama_instansi',
  kodeSatker: '__cfg_kode_satker',
  namaPta: '__cfg_nama_pta',
  alamatInstansi: '__cfg_alamat_instansi',
  kontakInstansi: '__cfg_kontak_instansi',
  logoInstansi: '__cfg_logo_instansi'
}

/**
 * Mengambil pengaturan aplikasi langsung dari Supabase ('users' config rows)
 * dengan fallback cache lokal agar sinkron di seluruh perangkat.
 */
export async function getAppSettings() {
  const localSettings = getAppSettingsSync()
  if (!isSupabaseConfigured()) return localSettings

  const serverReady = await detectServerApiForLocalhost()
  if (serverReady) {
    try {
      const res = await fetch('/api/auth?action=public_settings', {
        method: 'GET',
        credentials: 'include'
      })
      if (res.ok) {
        const json = await res.json()
        const s = json?.settings
        if (s && typeof s === 'object' && Object.keys(s).length > 0) {
          const merged = {
            ...localSettings,
            ...s,
            tahunKuota: String(s.tahunKuota || localSettings.tahunKuota).trim() || localSettings.tahunKuota,
            namaInstansi: String(s.namaInstansi || localSettings.namaInstansi).trim() || localSettings.namaInstansi,
            kodeSatker: String(s.kodeSatker || localSettings.kodeSatker).trim() || localSettings.kodeSatker,
            namaPta: String(s.namaPta || localSettings.namaPta).trim() || localSettings.namaPta,
            alamatInstansi: String(s.alamatInstansi || localSettings.alamatInstansi).trim() || localSettings.alamatInstansi
          }
          setLocal('app_settings', merged)
          return merged
        }
      }
    } catch (e) {
      console.warn('getAppSettings public_settings fallback:', e)
    }
  }

  try {
    const cfgKeys = Object.values(APP_CFG_USERNAMES)
    const { data, error } = await rawSupabase
      .from('users')
      .select('username, password')
      .in('username', cfgKeys)

    if (!error && Array.isArray(data) && data.length > 0) {
      const merged = { ...localSettings }
      for (const row of data) {
        const val = row.password !== null && row.password !== undefined ? String(row.password).trim() : ''
        if (row.username === APP_CFG_USERNAMES.tahunKuota && val) {
          merged.tahunKuota = val
        } else if (row.username === APP_CFG_USERNAMES.kopBaris1) {
          merged.kopBaris1 = val
        } else if (row.username === APP_CFG_USERNAMES.kopBaris2) {
          merged.kopBaris2 = val
        } else if (row.username === APP_CFG_USERNAMES.namaInstansi && val) {
          merged.namaInstansi = val
        } else if (row.username === APP_CFG_USERNAMES.kodeSatker && val) {
          merged.kodeSatker = val
        } else if (row.username === APP_CFG_USERNAMES.namaPta && val) {
          merged.namaPta = val
        } else if (row.username === APP_CFG_USERNAMES.alamatInstansi && val) {
          merged.alamatInstansi = val
        } else if (row.username === APP_CFG_USERNAMES.kontakInstansi) {
          merged.kontakInstansi = val
        } else if (row.username === APP_CFG_USERNAMES.logoInstansi) {
          merged.logoInstansi = val
        }
      }
      setLocal('app_settings', merged)
      return merged
    }
  } catch (e) {
    console.warn('getAppSettings fallback local:', e)
  }

  return localSettings
}

export function getSessionUserSync() {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function assertAdminAccess() {
  const sess = getSessionUserSync()
  if (!sess || sess.role !== 'admin') {
    return {
      ok: false,
      message: 'Akses ditolak: Hanya Administrator Sistem yang berwenang melakukan tindakan ini.'
    }
  }
  return { ok: true, user: sess }
}

/**
 * Memverifikasi ulang sesi tersimpan di localStorage terhadap tabel users/pegawai
 * agar manipulasi role di browser (privilege escalation) langsung ditolak.
 */
export async function verifyUserSession(sessionUser) {
  if (!sessionUser || !sessionUser.username) return { valid: false, user: null }
  const cleanU = cleanNip(sessionUser.username).toLowerCase()
  if (!cleanU || cleanU.startsWith('__cfg_')) return { valid: false, user: null }

  if (isSupabaseConfigured()) {
    const serverReady = await detectServerApiForLocalhost()
    if (serverReady) {
      try {
        const res = await fetch('/api/auth?action=me', {
          method: 'GET',
          credentials: 'include'
        })
        if (res.status === 401) {
          return { valid: false, user: null }
        }
        const json = await res.json().catch(() => ({}))
        if (res.ok && json?.valid && json?.user) {
          return {
            valid: true,
            user: json.user,
            offlineFallback: Boolean(json.offlineFallback)
          }
        }
      } catch {
        return { valid: true, user: sessionUser, offlineFallback: true }
      }
    }

    if (!IS_LOCALHOST_DEV) {
      return { valid: false, user: null }
    }

    try {
      const { data: userRow, error } = await rawSupabase
        .from('users')
        .select('username, role')
        .ilike('username', cleanU)
        .maybeSingle()

      if (error) {
        return { valid: true, user: sessionUser, offlineFallback: true }
      }
      if (!userRow || userRow.role === 'config') return { valid: false, user: null }

      let nama = userRow.username === 'admin' ? 'Administrator Sistem' : userRow.username
      let jabatan = userRow.role === 'admin' ? 'Super Admin' : 'Pegawai'
      let linkBarcode = ''

      if (userRow.username !== 'admin') {
        const { data: pegData } = await rawSupabase
          .from('pegawai')
          .select('nama_pegawai, jabatan, link_barcode_ttd, status')
          .eq('nip', userRow.username)
          .maybeSingle()

        if (pegData) {
          if (['non aktif', 'mutasi'].includes((pegData.status || '').toLowerCase())) {
            return { valid: false, user: null }
          }
          nama = pegData.nama_pegawai || nama
          jabatan = pegData.jabatan || jabatan
          linkBarcode = pegData.link_barcode_ttd || ''
        }
      }

      return {
        valid: true,
        user: {
          username: userRow.username,
          role: userRow.role === 'admin' ? 'admin' : 'pegawai',
          nama,
          jabatan,
          linkBarcode
        }
      }
    } catch {
      return { valid: true, user: sessionUser, offlineFallback: true }
    }
  }

  const users = getLocal('users', INITIAL_USERS)
  const found = users.find(u => cleanNip(u.username).toLowerCase() === cleanU)
  if (!found && cleanU === 'admin') {
    return { valid: true, user: { ...sessionUser, username: 'admin', role: 'admin' } }
  }
  if (!found || found.role === 'config') return { valid: false, user: null }

  const pegList = getLocal('pegawai', INITIAL_PEGAWAI)
  const peg = pegList.find(p => cleanNip(p.nip).toLowerCase() === cleanU)
  if (peg && ['non aktif', 'mutasi'].includes((peg.status || '').toLowerCase())) {
    return { valid: false, user: null }
  }

  return {
    valid: true,
    user: {
      username: found.username,
      role: found.role === 'admin' ? 'admin' : 'pegawai',
      nama: peg ? peg.nama_pegawai : (found.username === 'admin' ? 'Administrator Sistem' : found.username),
      jabatan: peg ? peg.jabatan : (found.role === 'admin' ? 'Super Admin' : 'Pegawai'),
      linkBarcode: peg ? peg.link_barcode_ttd : ''
    }
  }
}

/**
 * Menyimpan pengaturan aplikasi langsung ke Supabase Cloud & cache lokal
 * (hanya dapat dilakukan oleh Administrator).
 */
export async function saveAppSettings(partialSettings = {}, currentUser = null) {
  const adminCheck = assertAdminAccess()
  if (!adminCheck.ok || (currentUser && currentUser.role !== 'admin')) {
    return {
      success: false,
      message: 'Akses ditolak: Hanya Administrator yang berwenang mengubah pengaturan aplikasi.'
    }
  }

  const current = getAppSettingsSync()
  const next = { ...current }

  if (partialSettings.tahunKuota !== undefined) {
    const cleanYear = String(partialSettings.tahunKuota).replace(/\D/g, '').slice(0, 4)
    if (!/^\d{4}$/.test(cleanYear)) {
      return {
        success: false,
        message: 'Tahun kuota harus berupa 4 digit angka yang valid (contoh: 2026).'
      }
    }
    next.tahunKuota = cleanYear
  }

  if (partialSettings.kopBaris1 !== undefined) {
    next.kopBaris1 = String(partialSettings.kopBaris1 || '').trim()
  }

  if (partialSettings.kopBaris2 !== undefined) {
    next.kopBaris2 = String(partialSettings.kopBaris2 || '').trim()
  }

  if (partialSettings.namaInstansi !== undefined) {
    const cleanInstansi = String(partialSettings.namaInstansi).trim()
    if (!cleanInstansi) {
      return {
        success: false,
        message: 'Nama Pengadilan Agama / Satuan Kerja tidak boleh kosong.'
      }
    }
    next.namaInstansi = cleanInstansi
  }

  if (partialSettings.kodeSatker !== undefined) {
    const cleanKode = String(partialSettings.kodeSatker).trim().toUpperCase()
    if (!cleanKode) {
      return {
        success: false,
        message: 'Kode Satker surat tidak boleh kosong (contoh: W13-A8).'
      }
    }
    next.kodeSatker = cleanKode
  }

  if (partialSettings.namaPta !== undefined) {
    const cleanPta = String(partialSettings.namaPta).trim()
    if (!cleanPta) {
      return {
        success: false,
        message: 'Nama Pengadilan Tinggi Agama tidak boleh kosong.'
      }
    }
    next.namaPta = cleanPta
  }

  if (partialSettings.alamatInstansi !== undefined) {
    const cleanAlamat = String(partialSettings.alamatInstansi).trim()
    if (!cleanAlamat) {
      return {
        success: false,
        message: 'Alamat satuan kerja tidak boleh kosong.'
      }
    }
    next.alamatInstansi = cleanAlamat
  }

  if (partialSettings.kontakInstansi !== undefined) {
    next.kontakInstansi = String(partialSettings.kontakInstansi || '').trim()
  }

  if (partialSettings.logoInstansi !== undefined) {
    const cleanLogo = String(partialSettings.logoInstansi || '').trim()
    if (cleanLogo && cleanLogo.length > 350000) {
      return {
        success: false,
        message: 'Ukuran file Logo Instansi terlalu besar. Gunakan gambar di bawah 250 KB.'
      }
    }
    next.logoInstansi = cleanLogo
  }

  setLocal('app_settings', next)

  let cloudSynced = false
  if (isSupabaseConfigured()) {
    try {
      const nowIso = new Date().toISOString()
      const rows = []
      const pushRow = (field, username) => {
        if (partialSettings[field] !== undefined) {
          rows.push({
            username,
            password: next[field] ?? '',
            role: 'config',
            updated_at: nowIso
          })
        }
      }
      pushRow('tahunKuota', APP_CFG_USERNAMES.tahunKuota)
      pushRow('kopBaris1', APP_CFG_USERNAMES.kopBaris1)
      pushRow('kopBaris2', APP_CFG_USERNAMES.kopBaris2)
      pushRow('namaInstansi', APP_CFG_USERNAMES.namaInstansi)
      pushRow('kodeSatker', APP_CFG_USERNAMES.kodeSatker)
      pushRow('namaPta', APP_CFG_USERNAMES.namaPta)
      pushRow('alamatInstansi', APP_CFG_USERNAMES.alamatInstansi)
      pushRow('kontakInstansi', APP_CFG_USERNAMES.kontakInstansi)
      pushRow('logoInstansi', APP_CFG_USERNAMES.logoInstansi)

      if (rows.length > 0) {
        const { error } = await supabase
          .from('users')
          .upsert(rows, { onConflict: 'username' })
        if (error) {
          const msg = String(error.message || '')
          if (/value too long|character varying\(255\)/i.test(msg) || error.code === '22001') {
            return {
              success: false,
              message:
                'Kolom konfigurasi di Supabase masih dibatasi 255 karakter. Jalankan sekali di SQL Editor Supabase: ALTER TABLE public.users ALTER COLUMN password TYPE TEXT;'
            }
          }
          return {
            success: false,
            message: `Gagal menyimpan ke Supabase: ${error.message}`
          }
        }
        cloudSynced = true
      }
    } catch (e) {
      return {
        success: false,
        message: `Gagal menghubungi Supabase: ${e.message}`
      }
    }
  }

  return {
    success: true,
    settings: next,
    cloudSynced,
    message: cloudSynced
      ? 'Pengaturan berhasil disimpan langsung ke Supabase Cloud!'
      : 'Pengaturan aplikasi berhasil diperbarui!'
  }
}

// ============================================================================
// STATUS KONEKSI DATABASE
// ============================================================================
export async function checkDatabaseConnection() {
  if (isSupabaseConfigured()) {
    const serverReady = await detectServerApiForLocalhost()
    if (serverReady) {
      try {
        const res = await fetch('/api/auth?action=health', { method: 'GET', credentials: 'include' })
        if (res.ok) {
          const health = await res.json()
          return {
            isSupabase: Boolean(health?.isSupabase ?? true),
            connected: Boolean(health?.connected),
            hasServiceRole: Boolean(health?.hasServiceRole),
            message: health?.message || '🟢 Supabase Cloud Terhubung'
          }
        }
      } catch (err) {
        return {
          isSupabase: true,
          connected: false,
          message: `🔴 Supabase Error: ${err.message || 'Koneksi gagal'}`
        }
      }
    }

    try {
      const { data, error } = await rawSupabase.from('pegawai').select('nip').limit(1)
      if (error) throw error
      return {
        isSupabase: true,
        connected: true,
        message: '🟢 Supabase Cloud Terhubung'
      }
    } catch (err) {
      return {
        isSupabase: true,
        connected: false,
        message: `🔴 Supabase Error: ${err.message || 'Koneksi gagal'}`
      }
    }
  }

  return {
    isSupabase: false,
    connected: true,
    isDemo: DEMO_ACTIVE,
    message: DEMO_ACTIVE
      ? '🟡 Mode Demo Interaktif — Database Simulasi Lokal dengan Data Contoh Fiktif'
      : '🟡 Mode Demo / Mock Database Lokal (Masukkan URL Supabase di .env)'
  }
}

// ============================================================================
// AUTENTIKASI: LOGIN, LOGOUT, REGISTER, FORGOT PASSWORD
// ============================================================================
export async function logoutUser() {
  if (!isSupabaseConfigured()) return { success: true }
  const serverReady = await detectServerApiForLocalhost()
  if (!serverReady) return { success: true }
  try {
    await fetch('/api/auth', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'logout' })
    })
  } catch {}
  return { success: true }
}

export async function loginUser(username, password) {
  const cleanU = cleanNip(username).toLowerCase()
  const cleanP = (password || '').toString().trim()

  if (isSupabaseConfigured()) {
    const serverReady = await detectServerApiForLocalhost()
    if (serverReady) {
      try {
        const res = await fetch('/api/auth', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'login', username: cleanU, password: cleanP })
        })
        const json = await res.json().catch(() => ({}))
        if (res.ok && json?.success && json?.user) {
          return { success: true, user: json.user }
        }
        return {
          success: false,
          message: json?.message || 'NIP atau Password salah!'
        }
      } catch (err) {
        return { success: false, message: `Gagal menghubungi server autentikasi: ${err.message}` }
      }
    }

    if (!IS_LOCALHOST_DEV) {
      return { success: false, message: 'Server autentikasi belum tersedia.' }
    }

    const hashedInput = await hashPassword(cleanP)
    try {
      const { data: userRows, error } = await rawSupabase
        .from('users')
        .select('username, password, role')
        .ilike('username', cleanU)

      if (error) throw error

      if (userRows && userRows.length > 0) {
        const user = userRows.find(u => u.role !== 'config' && !String(u.username || '').startsWith('__cfg_'))
        if (user) {
          const isMatch =
            user.password === hashedInput ||
            user.password === cleanP ||
            (user.password === '' && cleanP === '123456')

          if (isMatch) {
            let nama = user.username === 'admin' ? 'Administrator Sistem' : user.username
            let jabatan = user.role === 'admin' ? 'Super Admin' : 'Pegawai'
            let linkBarcode = ''

            if (user.username !== 'admin') {
              const { data: pegData } = await rawSupabase
                .from('pegawai')
                .select('nama_pegawai, jabatan, link_barcode_ttd, status')
                .eq('nip', user.username)
                .maybeSingle()

              if (pegData) {
                nama = pegData.nama_pegawai || nama
                jabatan = pegData.jabatan || jabatan
                linkBarcode = pegData.link_barcode_ttd || ''
                if (['non aktif', 'mutasi'].includes((pegData.status || '').toLowerCase())) {
                  return { success: false, message: `Akun Anda berstatus ${pegData.status}. Akses ditolak.` }
                }
              }
            }

            return {
              success: true,
              user: {
                username: user.username,
                role: user.role || 'pegawai',
                nama,
                jabatan,
                linkBarcode
              }
            }
          }
        }
      }

      return { success: false, message: 'NIP atau Password salah!' }
    } catch (err) {
      return { success: false, message: `Error Database Supabase: ${err.message}` }
    }
  }

  const hashedInput = await hashPassword(cleanP)

  // --- LOCAL FALLBACK ---
  const users = getLocal('users', INITIAL_USERS)
  const user = users.find(u => cleanNip(u.username).toLowerCase() === cleanU)

  if (user) {
    const isMatch =
      user.password === hashedInput ||
      user.password === cleanP ||
      (cleanP === '123456' && (user.password === DEFAULT_HASH_123456 || user.password === '123456'))

    if (isMatch) {
      const pegList = getLocal('pegawai', INITIAL_PEGAWAI)
      const peg = pegList.find(p => cleanNip(p.nip).toLowerCase() === cleanU)
      if (peg && ['non aktif', 'mutasi'].includes((peg.status || '').toLowerCase())) {
        return { success: false, message: `Akun Anda berstatus ${peg.status}. Akses ditolak.` }
      }

      return {
        success: true,
        user: {
          username: user.username,
          role: user.role || 'pegawai',
          nama: peg ? peg.nama_pegawai : (user.username === 'admin' ? 'Administrator Sistem' : user.username),
          jabatan: peg ? peg.jabatan : (user.role === 'admin' ? 'Super Admin' : 'Pegawai'),
          linkBarcode: peg ? peg.link_barcode_ttd : ''
        }
      }
    }
  }

  if (cleanU === 'admin' && cleanP === '123456') {
    return {
      success: true,
      user: {
        username: 'admin',
        role: 'admin',
        nama: 'Administrator Sistem',
        jabatan: 'Super Admin',
        linkBarcode: ''
      }
    }
  }

  return { success: false, message: 'NIP atau Password salah. (Gunakan PIN default: 123456)' }
}

export async function registerUser(nip, password) {
  const cleanN = cleanNip(nip)
  const cleanP = (password || '').toString().trim()
  if (!cleanN || cleanN.toLowerCase() === 'admin' || cleanN.toLowerCase().startsWith('__cfg_')) {
    return { success: false, message: 'NIP tidak valid untuk pendaftaran mandiri.' }
  }
  if (cleanP.length !== 6 || isNaN(cleanP)) {
    return { success: false, message: 'NIP wajib diisi dan PIN harus 6 angka!' }
  }

  const hashedPass = await hashPassword(cleanP)

  if (isSupabaseConfigured()) {
    const serverReady = await detectServerApiForLocalhost()
    if (serverReady) {
      try {
        const res = await fetch('/api/auth', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'register', nip: cleanN, password: cleanP })
        })
        const json = await res.json().catch(() => ({}))
        return {
          success: Boolean(res.ok && json?.success),
          message: json?.message || (res.ok ? 'Daftar akun berhasil!' : 'Gagal mendaftar akun.')
        }
      } catch (err) {
        return { success: false, message: err.message }
      }
    }
    if (!IS_LOCALHOST_DEV) {
      return { success: false, message: 'Server autentikasi belum tersedia.' }
    }
    try {
      const { data: peg, error: pegErr } = await rawSupabase
        .from('pegawai')
        .select('nip, status')
        .eq('nip', cleanN)
        .maybeSingle()

      if (pegErr) throw pegErr
      if (!peg) {
        return { success: false, message: 'NIP tidak ditemukan, silahkan hubungi kepegawaian' }
      }
      if (['non aktif', 'mutasi'].includes((peg.status || '').toLowerCase())) {
        return { success: false, message: `Status kepegawaian Anda ${peg.status}. Tidak dapat mendaftar akun.` }
      }

      const { data: existingUser, error: chkErr } = await rawSupabase
        .from('users')
        .select('username, password')
        .eq('username', cleanN)
        .maybeSingle()

      if (chkErr) throw chkErr
      if (existingUser && existingUser.password && String(existingUser.password).trim() !== '') {
        return {
          success: false,
          message: 'Akun dengan NIP ini sudah terdaftar. Gunakan menu Lupa PIN bila lupa PIN Anda.'
        }
      }

      const { error: userErr } = await rawSupabase
        .from('users')
        .upsert({ username: cleanN, password: hashedPass, role: 'pegawai' }, { onConflict: 'username' })

      if (userErr) throw userErr
      return { success: true, message: 'Daftar akun berhasil! Silakan masuk dengan PIN Anda.' }
    } catch (err) {
      return { success: false, message: err.message }
    }
  }

  const pegList = getLocal('pegawai', INITIAL_PEGAWAI)
  const peg = pegList.find(p => cleanNip(p.nip) === cleanN)
  if (!peg) {
    return { success: false, message: 'NIP tidak ditemukan, silahkan hubungi kepegawaian' }
  }
  if (['non aktif', 'mutasi'].includes((peg.status || '').toLowerCase())) {
    return { success: false, message: `Status kepegawaian Anda ${peg.status}. Tidak dapat mendaftar akun.` }
  }

  const users = getLocal('users', [])
  const existingIdx = users.findIndex(u => cleanNip(u.username) === cleanN)
  if (existingIdx > -1 && users[existingIdx].password && String(users[existingIdx].password).trim() !== '') {
    return {
      success: false,
      message: 'Akun dengan NIP ini sudah terdaftar. Gunakan menu Lupa PIN bila lupa PIN Anda.'
    }
  }
  if (existingIdx > -1) {
    users[existingIdx].password = hashedPass
  } else {
    users.push({ username: cleanN, password: hashedPass, role: 'pegawai' })
  }
  setLocal('users', users)
  return { success: true, message: 'Daftar akun berhasil! Silakan masuk dengan PIN Anda.' }
}

export async function forgotPasswordUser(nip, password, verifikasiWa = '') {
  const cleanN = cleanNip(nip)
  const cleanP = (password || '').toString().trim()
  const cleanWa4 = String(verifikasiWa || '').replace(/\D/g, '').trim()

  if (!cleanN || cleanN.toLowerCase() === 'admin' || cleanN.toLowerCase().startsWith('__cfg_')) {
    return { success: false, message: 'Reset PIN mandiri hanya tersedia untuk akun Pegawai.' }
  }
  if (cleanP.length !== 6 || isNaN(cleanP)) {
    return { success: false, message: 'NIP wajib diisi dan PIN baru harus 6 angka!' }
  }
  if (!/^\d{4}$/.test(cleanWa4)) {
    return { success: false, message: 'Wajib memasukkan 4 digit terakhir nomor WhatsApp yang terdaftar untuk verifikasi!' }
  }

  const hashedPass = await hashPassword(cleanP)

  if (isSupabaseConfigured()) {
    const serverReady = await detectServerApiForLocalhost()
    if (serverReady) {
      try {
        const res = await fetch('/api/auth', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'forgot_password',
            nip: cleanN,
            password: cleanP,
            verifikasiWa: cleanWa4
          })
        })
        const json = await res.json().catch(() => ({}))
        return {
          success: Boolean(res.ok && json?.success),
          message: json?.message || (res.ok ? 'PIN berhasil diubah!' : 'Gagal reset PIN.')
        }
      } catch (err) {
        return { success: false, message: err.message }
      }
    }
    if (!IS_LOCALHOST_DEV) {
      return { success: false, message: 'Server autentikasi belum tersedia.' }
    }
    try {
      const { data: peg } = await rawSupabase
        .from('pegawai')
        .select('nip, no_wa, status')
        .eq('nip', cleanN)
        .maybeSingle()
      if (!peg) return { success: false, message: 'NIP tidak ditemukan, silahkan hubungi kepegawaian' }
      if (['non aktif', 'mutasi'].includes((peg.status || '').toLowerCase())) {
        return { success: false, message: `Akun Anda berstatus ${peg.status}. Reset PIN ditolak.` }
      }

      const waClean = String(peg.no_wa || '').replace(/\D/g, '')
      if (waClean.length < 4) {
        return {
          success: false,
          message: 'Nomor WhatsApp Anda belum terdaftar di Master Pegawai. Silakan hubungi Admin Kepegawaian untuk reset PIN.'
        }
      }
      if (!waClean.endsWith(cleanWa4)) {
        return { success: false, message: '4 digit terakhir nomor WhatsApp verifikasi tidak cocok.' }
      }

      const { error: upErr } = await rawSupabase
        .from('users')
        .upsert({ username: cleanN, password: hashedPass, role: 'pegawai' }, { onConflict: 'username' })
      if (upErr) throw upErr
      return { success: true, message: 'PIN berhasil diubah! Silakan masuk ke aplikasi.' }
    } catch (err) {
      return { success: false, message: err.message }
    }
  }

  const pegList = getLocal('pegawai', INITIAL_PEGAWAI)
  const peg = pegList.find(p => cleanNip(p.nip) === cleanN)
  if (!peg) return { success: false, message: 'NIP tidak ditemukan, silahkan hubungi kepegawaian' }
  if (['non aktif', 'mutasi'].includes((peg.status || '').toLowerCase())) {
    return { success: false, message: `Akun Anda berstatus ${peg.status}. Reset PIN ditolak.` }
  }

  const waCleanLocal = String(peg.no_wa || '').replace(/\D/g, '')
  if (waCleanLocal.length < 4) {
    return {
      success: false,
      message: 'Nomor WhatsApp Anda belum terdaftar di Master Pegawai. Silakan hubungi Admin Kepegawaian untuk reset PIN.'
    }
  }
  if (!waCleanLocal.endsWith(cleanWa4)) {
    return { success: false, message: '4 digit terakhir nomor WhatsApp verifikasi tidak cocok.' }
  }

  const users = getLocal('users', [])
  const existingIdx = users.findIndex(u => cleanNip(u.username) === cleanN)
  if (existingIdx > -1) {
    users[existingIdx].password = hashedPass
  } else {
    users.push({ username: cleanN, password: hashedPass, role: 'pegawai' })
  }
  setLocal('users', users)
  return { success: true, message: 'PIN berhasil diperbarui. Silakan login.' }
}

// ============================================================================
// KUOTA CUTI PEGAWAI (LENGKAP TAHUNAN & LAINNYA)
// ============================================================================
export async function getInfoCuti(nip) {
  const cleanN = cleanNip(nip)
  const sess = getSessionUserSync()
  if (sess && sess.role !== 'admin' && cleanN !== cleanNip(sess.username)) {
    return null
  }

  let rowCuti = null
  let linkBarcode = ''
  let jenisKepegawaian = 'PNS'

  if (isSupabaseConfigured()) {
    try {
      const { data: cutiData } = await supabase
        .from('master_cuti')
        .select('*')
        .eq('nip', cleanN)
        .maybeSingle()

      rowCuti = cutiData

      const { data: pegData } = await supabase
        .from('pegawai')
        .select('link_barcode_ttd, jenis_kepegawaian')
        .eq('nip', cleanN)
        .maybeSingle()

      if (pegData) {
        linkBarcode = pegData.link_barcode_ttd || ''
        jenisKepegawaian = (pegData.jenis_kepegawaian || 'PNS').toUpperCase()
      }
    } catch (e) {
      console.error(e)
    }
  } else {
    const listCuti = getLocal('master_cuti', INITIAL_MASTER_CUTI)
    rowCuti = listCuti.find(c => cleanNip(c.nip) === cleanN)
    const listPeg = getLocal('pegawai', INITIAL_PEGAWAI)
    const peg = listPeg.find(p => cleanNip(p.nip) === cleanN)
    if (peg) {
      linkBarcode = peg.link_barcode_ttd || ''
      jenisKepegawaian = (peg.jenis_kepegawaian || 'PNS').toUpperCase()
    }
  }

  const isPPPK = jenisKepegawaian === 'PPPK'

  // Nilai default jika belum ada di tabel
  // PPPK: Berhak atas Cuti Tahunan, Sakit, Melahirkan (PP No. 49/2018)
  // Sesuai PP Nomor 7 Tahun 2022 Pasal 7 ayat (2), sisa cuti tahunan tahun berjalan PPPK
  // dapat diakumulasi menjadi sisa cuti tahun berikutnya (n-1) paling banyak 6 hari (n-2 tidak berlaku = 0).
  const n_murni = rowCuti ? Number(rowCuti.n ?? 12) : 12
  const n1_murni = isPPPK
    ? Math.min(6, Math.max(0, Number(rowCuti?.n_1 ?? 0)))
    : (rowCuti ? Number(rowCuti.n_1 ?? 0) : 0)
  const n2_murni = isPPPK ? 0 : (rowCuti ? Number(rowCuti.n_2 ?? 0) : 0)

  const dN = rowCuti ? Number(rowCuti.diambil_n ?? 0) : 0
  const dN1 = rowCuti ? Number(rowCuti.diambil_n_1 ?? 0) : 0
  const dN2 = isPPPK ? 0 : (rowCuti ? Number(rowCuti.diambil_n_2 ?? 0) : 0)

  // Kuota Cuti Non-Tahunan (PPPK tidak berhak Cuti Besar, Cuti Alasan Penting, dan CLTN)
  const kuotaBesar = isPPPK ? 0 : (rowCuti ? Number(rowCuti.kuota_besar ?? 90) : 90)
  const kuotaSakit = rowCuti ? Number(rowCuti.kuota_sakit ?? 14) : 14
  const kuotaMelahirkan = rowCuti ? Number(rowCuti.kuota_melahirkan ?? 90) : 90
  const kuotaPenting = isPPPK ? 0 : (rowCuti ? Number(rowCuti.kuota_penting ?? 10) : 10)
  const kuotaCLTN = isPPPK ? 0 : (rowCuti ? Number(rowCuti.kuota_cltn ?? 1096) : 1096)

  const dBesar = isPPPK ? 0 : (rowCuti ? Number(rowCuti.diambil_besar ?? 0) : 0)
  const dSakit = rowCuti ? Number(rowCuti.diambil_sakit ?? 0) : 0
  const dMelahirkan = rowCuti ? Number(rowCuti.diambil_melahirkan ?? 0) : 0
  const dPenting = isPPPK ? 0 : (rowCuti ? Number(rowCuti.diambil_penting ?? 0) : 0)
  const dCLTN = isPPPK ? 0 : (rowCuti ? Number(rowCuti.diambil_cltn ?? 0) : 0)

  // Rumus: (n-2) + (n-1) + (n) = Total Hak Cuti Tahunan (bagi PPPK hanya n murni)
  const totalHak = n2_murni + n1_murni + n_murni
  const totalDiambil = dN2 + dN1 + dN
  const totalSisa = Math.max(0, totalHak - totalDiambil)

  return {
    isPPPK,
    jenisKepegawaian,
    tahunBerjalan: n_murni,
    sisaTahunLalu: n1_murni,
    sisa2TahunLalu: n2_murni,
    hakN: n_murni,
    hakN1: n1_murni,
    hakN2: n2_murni,
    totalHak,
    diambil: totalDiambil,
    sisa: totalSisa,
    kuotaBesar,
    kuotaSakit,
    kuotaMelahirkan,
    kuotaPenting,
    kuotaCLTN,
    sisaBesar: Math.max(0, kuotaBesar - dBesar),
    sisaSakit: Math.max(0, kuotaSakit - dSakit),
    sisaMelahirkan: Math.max(0, kuotaMelahirkan - dMelahirkan),
    sisaPenting: Math.max(0, kuotaPenting - dPenting),
    sisaCLTN: Math.max(0, kuotaCLTN - dCLTN),
    linkBarcode
  }
}

// ============================================================================
// DAFTAR SELURUH PEGAWAI (UNTUK MODE ADMIN & SELECTOR)
// ============================================================================
export async function getDaftarPegawai() {
  const adminCheck = assertAdminAccess()
  if (!adminCheck.ok) return []

  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('pegawai')
        .select('nip, nama_pegawai, jenis_kepegawaian, jabatan, no_wa')
        .order('nama_pegawai', { ascending: true })
      if (!error && data && data.length > 0) return data
    } catch (e) {
      console.error(e)
    }
  }
  const local = getLocal('pegawai', INITIAL_PEGAWAI)
  return local.map(p => ({
    nip: p.nip,
    nama_pegawai: p.nama_pegawai,
    jenis_kepegawaian: p.jenis_kepegawaian,
    jabatan: p.jabatan,
    no_wa: p.no_wa || ''
  }))
}

// ============================================================================
// DATA PEGAWAI UNTUK FORM PENGAJUAN
// ============================================================================
export async function getFormDataPengajuan(nip, tglPengajuan) {
  const cleanN = cleanNip(nip)
  let peg = null
  let mkRow = null

  if (isSupabaseConfigured()) {
    try {
      const { data: p } = await supabase.from('pegawai').select('*').eq('nip', cleanN).maybeSingle()
      peg = p
      const { data: m } = await supabase.from('masa_kerja').select('*').eq('nip', cleanN).maybeSingle()
      mkRow = m
    } catch (e) {
      console.error(e)
    }
  } else {
    const listPeg = getLocal('pegawai', INITIAL_PEGAWAI)
    peg = listPeg.find(p => cleanNip(p.nip) === cleanN)
    const listMk = getLocal('masa_kerja', INITIAL_MASA_KERJA)
    mkRow = listMk.find(m => cleanNip(m.nip) === cleanN)
  }

  if (!peg) return null

  const masaKerjaFormatted = hitungMasaKerja(
    mkRow?.tmt,
    tglPengajuan,
    mkRow?.masa_kerja_tahun || 0,
    mkRow?.masa_kerja_bulan || 0
  )

  return {
    nip: peg.nip,
    nama: peg.nama_pegawai,
    hp: peg.no_wa || '',
    jabatan: peg.jabatan || 'Pegawai',
    golongan: peg.golongan || '-',
    unit: peg.unit_kerja || getAppSettingsSync().namaInstansi,
    jenis_kepegawaian: (peg.jenis_kepegawaian || 'PNS').toUpperCase(),
    mk: masaKerjaFormatted,
    linkBarcode: peg.link_barcode_ttd || ''
  }
}

// Format Date lokal ke YYYY-MM-DD tanpa pergeseran zona waktu UTC
function toLocalIsoDate(dt) {
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`
}

// Menentukan apakah jenis cuti dihitung berdasarkan Hari Kalender (hari libur ikut dihitung)
// Aturan:
// - Hari Kerja (libur tidak dihitung): Cuti Tahunan, Cuti Sakit, Cuti Alasan Penting
// - Hari Kalender (libur dihitung): Cuti Melahirkan, Cuti Besar, Cuti Di Luar Tanggungan Negara
export function isJenisCutiHariKalender(jenisCuti = '') {
  const j = String(jenisCuti || '').toLowerCase()
  return j.includes('melahirkan') || j.includes('besar') || j.includes('tanggungan') || j.includes('cltn')
}

// ============================================================================
// PERHITUNGAN HARI CUTI (HARI KERJA VS HARI KALENDER SESUAI JENIS CUTI)
// ============================================================================
export async function hitungDetailHariCuti(startStr, endStr, jenisCuti = 'Tahunan') {
  const isKalender = isJenisCutiHariKalender(jenisCuti)
  const emptyResult = {
    mode: isKalender ? 'kalender' : 'kerja',
    jumlahDihitung: 0,
    hariKerja: 0,
    totalKalender: 0,
    akhirPekan: 0,
    liburNasional: []
  }
  if (!startStr || !endStr) return emptyResult

  const startIso = toInputDate(startStr) || String(startStr).trim()
  const endIso = toInputDate(endStr) || String(endStr).trim()
  const start = parseDate(startIso)
  const end = parseDate(endIso)
  if (!start || !end) return emptyResult

  start.setHours(0, 0, 0, 0)
  end.setHours(0, 0, 0, 0)
  if (end < start) return emptyResult

  const liburMap = new Map()
  if (isSupabaseConfigured()) {
    try {
      const { data } = await supabase.from('master_libur').select('tanggal_libur, keterangan')
      if (data) {
        data.forEach(d => {
          const iso = toInputDate(d.tanggal_libur)
          if (iso) liburMap.set(iso, d.keterangan || 'Hari Libur Nasional')
        })
      }
    } catch (e) {
      console.error(e)
    }
  } else {
    const list = getLocal('master_libur', INITIAL_MASTER_LIBUR)
    list.forEach(l => {
      const iso = toInputDate(l.tanggal_libur)
      if (iso) liburMap.set(iso, l.keterangan || 'Hari Libur Nasional')
    })
  }

  let hariKerja = 0
  let totalKalender = 0
  let akhirPekan = 0
  const liburNasional = []
  const cur = new Date(start.getFullYear(), start.getMonth(), start.getDate())

  while (cur <= end) {
    totalKalender++
    const day = cur.getDay()
    const isoDate = toLocalIsoDate(cur)
    const isWeekend = day === 0 || day === 6
    const ketLibur = liburMap.get(isoDate)

    if (isWeekend) {
      akhirPekan++
      if (ketLibur) {
        liburNasional.push({ tanggal: isoDate, keterangan: ketLibur })
      }
    } else if (ketLibur) {
      liburNasional.push({ tanggal: isoDate, keterangan: ketLibur })
    } else {
      hariKerja++
    }
    cur.setDate(cur.getDate() + 1)
  }

  const jumlahDihitung = isKalender ? totalKalender : hariKerja
  return {
    mode: isKalender ? 'kalender' : 'kerja',
    jumlahDihitung,
    hariKerja,
    totalKalender,
    akhirPekan,
    liburNasional
  }
}

export async function hitungLamaCuti(startStr, endStr, jenisCuti = 'Tahunan') {
  const detail = await hitungDetailHariCuti(startStr, endStr, jenisCuti)
  return detail.jumlahDihitung
}

// ============================================================================
// DAFTAR ATASAN & PEJABAT
// ============================================================================
export async function getOptionsPersetujuan() {
  if (isSupabaseConfigured()) {
    try {
      const [{ data: pns }, { data: pppk }, { data: pejabat }] = await Promise.all([
        supabase.from('atasan_pns').select('nama_pegawai, nip'),
        supabase.from('atasan_pppk').select('nama_pegawai, nip'),
        supabase.from('pemberi_cuti').select('nama_pegawai, nip')
      ])

      return {
        atasanPNS: pns?.map(i => ({ nama: i.nama_pegawai, nip: i.nip })) || [],
        atasanPPPK: pppk?.map(i => ({ nama: i.nama_pegawai, nip: i.nip })) || [],
        pejabat: pejabat?.map(i => ({ nama: i.nama_pegawai, nip: i.nip })) || []
      }
    } catch (e) {
      console.error(e)
    }
  }

  return {
    atasanPNS: getLocal('atasan_pns', INITIAL_ATASAN_PNS).map(i => ({ nama: i.nama_pegawai, nip: i.nip })),
    atasanPPPK: getLocal('atasan_pppk', INITIAL_ATASAN_PPPK).map(i => ({ nama: i.nama_pegawai, nip: i.nip })),
    pejabat: getLocal('pemberi_cuti', INITIAL_PEMBERI_CUTI).map(i => ({ nama: i.nama_pegawai, nip: i.nip }))
  }
}

/**
 * Mengambil daftar pejabat Ketua dan Wakil Ketua beserta Jabatan & NIP
 * untuk pilihan Pejabat Pemberi Izin Keluar (tersedia untuk semua role).
 */
export async function getPejabatKetuaWakil() {
  const { namaInstansi } = getAppSettingsSync()
  let rows = []

  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('pegawai')
        .select('nip, nama_pegawai, jabatan, status')
      if (!error && Array.isArray(data)) {
        rows = data
      }
    } catch (e) {
      console.error('getPejabatKetuaWakil error:', e)
    }
  }

  if (rows.length === 0) {
    rows = getLocal('pegawai', INITIAL_PEGAWAI)
  }

  const mapped = []
  for (const p of rows) {
    const statusLower = String(p.status || 'aktif').toLowerCase()
    if (statusLower === 'non aktif' || statusLower === 'mutasi') continue

    const rawJabatan = String(p.jabatan || '').trim()
    const jLower = rawJabatan.toLowerCase()
    const isWakil = /wakil\s*ketua/.test(jLower)
    const isKetua = !isWakil && /\bketua\b/.test(jLower) && !/panitera|sekretaris|kasubbag|hakim|muda/.test(jLower)

    if (!isKetua && !isWakil) continue

    const formattedJabatan = jLower.includes('pengadilan')
      ? rawJabatan
      : `${rawJabatan} ${namaInstansi}`

    mapped.push({
      nama: p.nama_pegawai,
      nip: cleanNip(p.nip || ''),
      jabatan: formattedJabatan,
      order: isWakil ? 2 : 1
    })
  }

  mapped.sort((a, b) => a.order - b.order || a.nama.localeCompare(b.nama))
  return mapped
}

// Helper pengkodean layanan (Cuti & Izin Keluar), tahap & cakupan penerima notifikasi tanpa mengubah skema kolom DB (VARCHAR 50)
export function parseTipeNotif(rawVal) {
  const raw = String(rawVal || 'semua').toLowerCase().trim()
  const parts = raw.split('|').map((s) => s.trim()).filter(Boolean)

  let cutiPart = ''
  let ikPart = ''

  for (const part of parts) {
    if (part.startsWith('ik:')) {
      ikPart = part
    } else if (!cutiPart) {
      cutiPart = part
    }
  }

  let cutiEnabled = false
  let tahap = 'pengajuan'
  let cakupan = 'semua'

  if (cutiPart) {
    cutiEnabled = true
    if (cutiPart.includes(':')) {
      const [tahapPart, cakupanPart] = cutiPart.split(':')
      tahap = ['pengajuan', 'persetujuan', 'keduanya'].includes(tahapPart) ? tahapPart : 'pengajuan'
      cakupan = ['pns', 'pppk'].includes(cakupanPart) ? cakupanPart : 'semua'
    } else {
      cakupan = ['pns', 'pppk'].includes(cutiPart) ? cutiPart : 'semua'
      tahap = 'pengajuan'
    }
  }

  let izinKeluarEnabled = false
  let izinKeluarTahap = 'pengajuan'
  let izinKeluarCakupan = 'semua'

  if (ikPart) {
    izinKeluarEnabled = true
    const segs = ikPart.split(':')
    if (segs.length >= 3) {
      izinKeluarTahap = ['pengajuan', 'persetujuan', 'keduanya'].includes(segs[1]) ? segs[1] : 'pengajuan'
      izinKeluarCakupan = ['hakim', 'asn'].includes(segs[2]) ? segs[2] : 'semua'
    } else if (segs.length === 2) {
      if (['pengajuan', 'persetujuan', 'keduanya'].includes(segs[1])) {
        izinKeluarTahap = segs[1]
      } else if (['hakim', 'asn'].includes(segs[1])) {
        izinKeluarCakupan = segs[1]
      }
    }
  }

  if (!cutiEnabled && !izinKeluarEnabled) {
    cutiEnabled = true
  }

  return {
    cutiEnabled,
    tahap,
    cakupan,
    izinKeluarEnabled,
    izinKeluarTahap,
    izinKeluarCakupan
  }
}

export function encodeTipeNotif(tahapOrOpts = 'pengajuan', cakupan = 'semua') {
  if (tahapOrOpts && typeof tahapOrOpts === 'object') {
    const {
      cutiEnabled = true,
      tahap = 'pengajuan',
      cakupan: cutiCakupan = 'semua',
      izinKeluarEnabled = false,
      izinKeluarTahap = 'pengajuan',
      izinKeluarCakupan = 'semua'
    } = tahapOrOpts

    const tokens = []
    if (cutiEnabled) {
      const t = ['pengajuan', 'persetujuan', 'keduanya'].includes(String(tahap).toLowerCase())
        ? String(tahap).toLowerCase()
        : 'pengajuan'
      const c = ['pns', 'pppk'].includes(String(cutiCakupan).toLowerCase())
        ? String(cutiCakupan).toLowerCase()
        : 'semua'
      tokens.push(t === 'pengajuan' ? c : `${t}:${c}`)
    }
    if (izinKeluarEnabled) {
      const ikT = ['pengajuan', 'persetujuan', 'keduanya'].includes(String(izinKeluarTahap).toLowerCase())
        ? String(izinKeluarTahap).toLowerCase()
        : 'pengajuan'
      const ikC = ['hakim', 'asn'].includes(String(izinKeluarCakupan).toLowerCase())
        ? String(izinKeluarCakupan).toLowerCase()
        : 'semua'
      tokens.push(`ik:${ikT}:${ikC}`)
    }
    if (tokens.length === 0) return 'semua'
    return tokens.join('|')
  }

  const t = ['pengajuan', 'persetujuan', 'keduanya'].includes(String(tahapOrOpts).toLowerCase())
    ? String(tahapOrOpts).toLowerCase()
    : 'pengajuan'
  const c = ['pns', 'pppk'].includes(String(cakupan).toLowerCase())
    ? String(cakupan).toLowerCase()
    : 'semua'
  if (t === 'pengajuan') return c
  return `${t}:${c}`
}

// ============================================================================
// PENGATURAN PENERIMA NOTIFIKASI CUTI (WHATSAPP GATEWAY)
// ============================================================================

const PENERIMA_NOTIF_CFG_KEY = '__cfg_penerima_notifikasi'

function dedupeKontakByNoHp(contacts = []) {
  const map = new Map()
  for (const c of contacts) {
    const noHp = normalizeWaPhone(c?.noHp || c?.no_hp || '')
    if (!noHp || noHp.length < 9) continue
    if (!map.has(noHp)) {
      map.set(noHp, { ...c, noHp })
    }
  }
  return Array.from(map.values())
}

async function readPenerimaNotifikasiFromConfigTable() {
  if (!isSupabaseConfigured()) return null
  try {
    const { data, error } = await supabase
      .from('users')
      .select('password')
      .eq('username', PENERIMA_NOTIF_CFG_KEY)
      .maybeSingle()
    if (!error && data?.password) {
      const parsed = JSON.parse(data.password)
      if (Array.isArray(parsed)) return parsed
    }
  } catch {}
  return null
}

async function syncPenerimaNotifikasiToConfigTable(list) {
  if (!isSupabaseConfigured()) return
  try {
    await supabase.from('users').upsert(
      {
        username: PENERIMA_NOTIF_CFG_KEY,
        password: JSON.stringify(Array.isArray(list) ? list : []),
        role: 'config'
      },
      { onConflict: 'username' }
    )
  } catch (e) {
    console.warn('Supabase config penerima_notifikasi sync exception:', e)
  }
}

/**
 * Mengambil seluruh daftar penerima notifikasi pengajuan & persetujuan cuti.
 * Mengutamakan data dari Supabase table 'penerima_notifikasi' jika ada,
 * lalu mirror config di tabel 'users' (__cfg_penerima_notifikasi),
 * dengan fallback otomatis ke localStorage (INITIAL_PENERIMA_NOTIFIKASI).
 */
export async function getPenerimaNotifikasi() {
  let list = []
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('penerima_notifikasi')
        .select('*')
        .order('id', { ascending: true })

      if (!error && Array.isArray(data) && data.length > 0) {
        list = data
        setLocal('penerima_notifikasi', data)
      } else {
        const cfgList = await readPenerimaNotifikasiFromConfigTable()
        if (cfgList && cfgList.length > 0) {
          list = cfgList
          setLocal('penerima_notifikasi', cfgList)
        } else {
          const localData = getLocal('penerima_notifikasi', null)
          list = localData !== null ? localData : INITIAL_PENERIMA_NOTIFIKASI
          if (localData && localData.length > 0 && getSessionUserSync()?.role === 'admin') {
            syncPenerimaNotifikasiToConfigTable(localData)
          }
        }
      }
    } catch {
      const localData = getLocal('penerima_notifikasi', null)
      list = localData !== null ? localData : INITIAL_PENERIMA_NOTIFIKASI
    }
  } else {
    list = getLocal('penerima_notifikasi', INITIAL_PENERIMA_NOTIFIKASI)
  }

  // Normalisasi data
  return list.map(item => {
    const parsed = parseTipeNotif(item.tipe_notif)
    return {
      id: item.id || Date.now(),
      nip: item.nip || '',
      nama: item.nama || item.nama_pegawai || '',
      jabatan: item.jabatan || '',
      no_hp: item.no_hp || item.noHp || '',
      is_active: item.is_active !== false,
      tipe_notif: item.tipe_notif || 'semua',
      cuti_enabled: parsed.cutiEnabled,
      tahap_notif: parsed.tahap,
      cakupan_pegawai: parsed.cakupan,
      izin_keluar_enabled: parsed.izinKeluarEnabled,
      izin_keluar_tahap: parsed.izinKeluarTahap,
      izin_keluar_cakupan: parsed.izinKeluarCakupan,
      keterangan: item.keterangan || '-'
    }
  })
}

/**
 * Menyimpan / memperbarui data penerima notifikasi pengajuan & persetujuan cuti.
 */
export async function savePenerimaNotifikasi(data) {
  const adminCheck = assertAdminAccess()
  if (!adminCheck.ok) return { success: false, message: adminCheck.message }

  const currentList = await getPenerimaNotifikasi()
  const hasStructuredOpts =
    data.cuti_enabled !== undefined ||
    data.izin_keluar_enabled !== undefined ||
    data.tahap_notif !== undefined
  const encodedTipe = hasStructuredOpts
    ? encodeTipeNotif({
        cutiEnabled: data.cuti_enabled !== undefined ? Boolean(data.cuti_enabled) : true,
        tahap: data.tahap_notif || 'pengajuan',
        cakupan: data.cakupan_pegawai || data.tipe_notif || 'semua',
        izinKeluarEnabled: Boolean(data.izin_keluar_enabled),
        izinKeluarTahap: data.izin_keluar_tahap || 'pengajuan',
        izinKeluarCakupan: data.izin_keluar_cakupan || 'semua'
      })
    : (data.tipe_notif || 'semua')
  const item = {
    id: data.id ? Number(data.id) : Date.now(),
    nip: cleanNip(data.nip || ''),
    nama: (data.nama || data.nama_pegawai || '').trim(),
    jabatan: (data.jabatan || '').trim(),
    no_hp: (data.no_hp || data.noHp || '').toString().trim(),
    is_active: data.is_active !== false,
    tipe_notif: encodedTipe,
    keterangan: data.keterangan || '-',
    updated_at: new Date().toISOString()
  }

  // Simpan ke local storage
  const idx = currentList.findIndex(p => String(p.id) === String(item.id))
  let newList
  if (idx >= 0) {
    newList = [...currentList]
    newList[idx] = { ...newList[idx], ...item }
  } else {
    newList = [...currentList, item]
  }
  setLocal('penerima_notifikasi', newList)

  // Simpan ke Supabase jika tabel tersedia + sinkronkan ke config users
  if (isSupabaseConfigured()) {
    try {
      const { error } = await supabase.from('penerima_notifikasi').upsert(item, { onConflict: 'id' })
      if (error) {
        await syncPenerimaNotifikasiToConfigTable(newList)
      }
    } catch (e) {
      console.warn('Supabase penerima_notifikasi upsert exception:', e)
      await syncPenerimaNotifikasiToConfigTable(newList)
    }
  }

  return { success: true, message: 'Data penerima notifikasi berhasil disimpan!', data: item }
}

/**
 * Mengubah status aktif/nonaktif penerima notifikasi pengajuan cuti secara instan.
 */
export async function toggleStatusPenerimaNotifikasi(id, isActive) {
  const adminCheck = assertAdminAccess()
  if (!adminCheck.ok) return { success: false, message: adminCheck.message }

  const currentList = await getPenerimaNotifikasi()
  const idx = currentList.findIndex(p => String(p.id) === String(id))
  if (idx >= 0) {
    currentList[idx].is_active = isActive
    setLocal('penerima_notifikasi', currentList)

    if (isSupabaseConfigured()) {
      try {
        const { error } = await supabase.from('penerima_notifikasi').update({ is_active: isActive }).eq('id', id)
        if (error) {
          await syncPenerimaNotifikasiToConfigTable(currentList)
        }
      } catch (e) {
        console.warn('Supabase toggle error:', e)
        await syncPenerimaNotifikasiToConfigTable(currentList)
      }
    }
    return { success: true, message: `Penerima notifikasi berhasil ${isActive ? 'diaktifkan' : 'dinonaktifkan'}.` }
  }
  return { success: false, message: 'Penerima notifikasi tidak ditemukan.' }
}

/**
 * Menghapus penerima notifikasi pengajuan cuti.
 */
export async function deletePenerimaNotifikasi(id) {
  const adminCheck = assertAdminAccess()
  if (!adminCheck.ok) return { success: false, message: adminCheck.message }

  const currentList = await getPenerimaNotifikasi()
  const newList = currentList.filter(p => String(p.id) !== String(id))
  setLocal('penerima_notifikasi', newList)

  if (isSupabaseConfigured()) {
    try {
      const { error } = await supabase.from('penerima_notifikasi').delete().eq('id', id)
      if (error) {
        await syncPenerimaNotifikasiToConfigTable(newList)
      }
    } catch (e) {
      console.warn('Supabase delete error:', e)
      await syncPenerimaNotifikasiToConfigTable(newList)
    }
  }

  return { success: true, message: 'Penerima notifikasi berhasil dihapus!' }
}

/**
 * Melakukan uji coba pengiriman pesan notifikasi WhatsApp (Fonnte & Direct).
 */
export async function kirimUjiNotifikasi(noHp, namaPenerima) {
  if (!noHp) return { success: false, message: 'Nomor WhatsApp belum valid' }

  const cleanWa = noHp.replace(/\D/g, '')
  const formatWa = cleanWa.startsWith('0')
    ? '62' + cleanWa.slice(1)
    : (cleanWa.startsWith('8') ? '62' + cleanWa : cleanWa)

  const { namaInstansi } = getAppSettingsSync()
  const pesanUji =
    `🔔 *UJI COBA NOTIFIKASI WHATSAPP (KlikCuti)*\n` +
    `_${namaInstansi}_\n\n` +
    `Assalamu'alaikum Wr. Wb.\n` +
    `Halo *${namaPenerima || 'Bapak/Ibu'}*,\n\n` +
    `Ini adalah pesan uji coba dari sistem *KlikCuti ${namaInstansi}*.\n` +
    `Nomor WhatsApp Anda terdaftar sebagai *Penerima Notifikasi Cuti & Izin Keluar Kantor*.\n\n` +
    `📅 *Waktu Uji:* ${new Date().toLocaleString('id-ID')}\n` +
    `✅ *Status Sistem:* Notifikasi Otomatis Terhubung & Aktif\n\n` +
    `Terima kasih.`

  // Coba kirim via Fonnte
  const resFonnte = await kirimPesanFonnte(formatWa, pesanUji)
  const waUrl = `https://api.whatsapp.com/send?phone=${formatWa}&text=${encodeURIComponent(pesanUji)}`

  return {
    success: resFonnte.success,
    fonnteResult: resFonnte,
    waUrl,
    pesanUji,
    noHp: formatWa
  }
}

function filterPenerimaByFormulirDanTahap(allPenerima, formulir = 'PNS', targetTahap = 'pengajuan') {
  const fUpper = (formulir || 'PNS').toUpperCase()

  const activeList = (allPenerima || []).filter(p => {
    if (p.is_active === false) return false
    const parsed = parseTipeNotif(p.tipe_notif)
    if (!parsed.cutiEnabled) return false
    const tahapMatch = parsed.tahap === 'keduanya' || parsed.tahap === targetTahap
    if (!tahapMatch) return false

    const cakupan = parsed.cakupan
    if (cakupan === 'semua') return true
    if (cakupan === 'pns' && fUpper === 'PNS') return true
    if (cakupan === 'pppk' && fUpper === 'PPPK') return true
    return false
  })

  return dedupeKontakByNoHp(
    activeList.map(p => {
      const rawWa = (p.no_hp || p.noHp || '').toString().trim()
      const cleanWa = rawWa.replace(/\D/g, '')
      const formatWa = cleanWa.startsWith('0')
        ? '62' + cleanWa.slice(1)
        : (cleanWa.startsWith('8') ? '62' + cleanWa : cleanWa)

      return {
        id: p.id,
        jabatan: p.jabatan || 'Pejabat Verifikator',
        nama: p.nama || p.nama_pegawai || 'Pejabat',
        noHp: formatWa,
        nip: p.nip || ''
      }
    })
  )
}

/**
 * Mengambil daftar kontak pejabat & staf yang berhak menerima notifikasi WA pengajuan cuti baru.
 */
export async function getKontakPejabatSDM(formulir = 'PNS') {
  const allPenerima = await getPenerimaNotifikasi()
  const hasil = filterPenerimaByFormulirDanTahap(allPenerima, formulir, 'pengajuan')

  // Fallback pengaman jika seluruh penerima pengajuan kosong (tanpa data PA tertentu jika belum dikonfigurasi)
  return hasil
}

/**
 * Mengambil daftar kontak pejabat yang berhak menerima notifikasi WA keputusan cuti DISETUJUI.
 */
export async function getKontakPejabatPersetujuan(formulir = 'PNS') {
  const allPenerima = await getPenerimaNotifikasi()
  return filterPenerimaByFormulirDanTahap(allPenerima, formulir, 'persetujuan')
}

export function hasCustomIzinKeluarConfig(allPenerima) {
  return (allPenerima || []).some((p) => parseTipeNotif(p.tipe_notif).izinKeluarEnabled)
}

function filterPenerimaIzinKeluar(allPenerima, kategori = 'Hakim', targetTahap = 'pengajuan') {
  const kLower = String(kategori || 'Hakim').toLowerCase() === 'asn' ? 'asn' : 'hakim'

  const activeList = (allPenerima || []).filter((p) => {
    if (p.is_active === false) return false
    const parsed = parseTipeNotif(p.tipe_notif)
    if (!parsed.izinKeluarEnabled) return false

    const tahapMatch = parsed.izinKeluarTahap === 'keduanya' || parsed.izinKeluarTahap === targetTahap
    if (!tahapMatch) return false

    const cakupan = parsed.izinKeluarCakupan || 'semua'
    if (cakupan === 'semua') return true
    if (cakupan === 'hakim' && kLower === 'hakim') return true
    if (cakupan === 'asn' && kLower === 'asn') return true
    return false
  })

  return dedupeKontakByNoHp(
    activeList.map((p) => ({
      id: p.id,
      jabatan: p.jabatan || 'Penerima Notifikasi Izin Keluar',
      nama: p.nama || p.nama_pegawai || 'Pejabat',
      noHp: normalizeWaPhone(p.no_hp || p.noHp || ''),
      nip: p.nip || '',
      roleType: 'izin_keluar_notif'
    }))
  )
}

/**
 * Mengambil daftar kontak penerima notifikasi Izin Keluar Kantor (Hakim / ASN)
 * berdasarkan konfigurasi pada menu Pengaturan Notifikasi.
 */
export async function getKontakPenerimaIzinKeluar(kategori = 'Hakim', targetTahap = 'pengajuan') {
  const allPenerima = await getPenerimaNotifikasi()
  return {
    configured: hasCustomIzinKeluarConfig(allPenerima),
    contacts: filterPenerimaIzinKeluar(allPenerima, kategori, targetTahap)
  }
}

// ============================================================================
// WHATSAPP GATEWAY (FONNTE API)
// ============================================================================
// Token gateway WA TIDAK PERNAH dibundel di browser. Semua panggilan WA melewati /api/fonnte.
export async function cekStatusFonnte() {
  if (DEMO_ACTIVE) {
    return { status: false, reason: 'Gateway WA dinonaktifkan pada Versi Demo' }
  }
  try {
    const res = await fetch('/api/fonnte', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'device' })
    })
    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}))
      return { status: false, reason: errJson?.reason || 'Endpoint Gateway WA belum tersedia' }
    }
    return await res.json()
  } catch (err) {
    return { status: false, reason: err.message }
  }
}

export async function kirimPesanFonnte(targetPhone, message) {
  if (DEMO_ACTIVE) {
    return { success: false, reason: 'Mode Demo: Gunakan WhatsApp Direct' }
  }
  if (!targetPhone || !message) {
    return { success: false, reason: 'Nomor tujuan atau pesan belum lengkap' }
  }

  try {
    const res = await fetch('/api/fonnte', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'send',
        target: targetPhone,
        message
      })
    })
    const data = await res.json().catch(() => ({}))

    if (res.ok && data && data.status === true) {
      return { success: true, data }
    }
    return { success: false, reason: data?.reason || 'Gagal mengirim via Fonnte', data }
  } catch (err) {
    return { success: false, reason: err.message }
  }
}

export async function getFonnteConfigStatus() {
  if (DEMO_ACTIVE) {
    return {
      status: true,
      configured: false,
      source: 'demo',
      maskedToken: '',
      canManageInPanel: false,
      isDemo: true
    }
  }
  const adminCheck = assertAdminAccess()
  if (!adminCheck.ok) {
    return { status: false, configured: false, source: 'none', maskedToken: '', canManageInPanel: false }
  }
  try {
    const res = await fetch('/api/fonnte', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'config_status' })
    })
    if (res.ok) {
      const data = await res.json()
      if (data && data.status) return data
    }
  } catch {
    // fallback if running locally on vite dev without Vercel serverless
  }
  return { status: true, configured: false, source: 'none', maskedToken: '', canManageInPanel: false }
}

export async function saveFonnteTokenConfig({ token, adminUsername, adminPin }) {
  if (DEMO_ACTIVE) {
    return { success: false, message: 'Pengaturan Token Gateway dinonaktifkan pada Versi Demo.' }
  }
  const adminCheck = assertAdminAccess()
  if (!adminCheck.ok) return { success: false, message: adminCheck.message }

  const cleanToken = String(token || '').trim()
  const cleanPin = String(adminPin || '').trim()
  if (cleanToken.length < 8) {
    return { success: false, message: 'Token Fonnte tidak valid (minimal 8 karakter).' }
  }
  if (!cleanPin) {
    return { success: false, message: 'Masukkan PIN Administrator Anda untuk mengonfirmasi perubahan.' }
  }

  try {
    const res = await fetch('/api/fonnte', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'save_token',
        token: cleanToken,
        adminUsername: adminUsername || adminCheck.user?.username || 'admin',
        adminPin: cleanPin
      })
    })
    const data = await res.json()
    if (!res.ok || !data?.status) {
      return { success: false, message: data?.reason || 'Gagal menyimpan Token Gateway Fonnte.' }
    }
    return {
      success: true,
      message: 'Token Fonnte berhasil dienkripsi dan disimpan dengan aman di server.',
      config: data
    }
  } catch (err) {
    return { success: false, message: `Endpoint server tidak terjangkau: ${err.message}` }
  }
}

export async function deleteFonnteTokenConfig({ adminUsername, adminPin }) {
  if (DEMO_ACTIVE) {
    return { success: false, message: 'Pengaturan Token Gateway dinonaktifkan pada Versi Demo.' }
  }
  const adminCheck = assertAdminAccess()
  if (!adminCheck.ok) return { success: false, message: adminCheck.message }

  const cleanPin = String(adminPin || '').trim()
  if (!cleanPin) {
    return { success: false, message: 'Masukkan PIN Administrator Anda untuk menghapus token.' }
  }

  try {
    const res = await fetch('/api/fonnte', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'delete_token',
        adminUsername: adminUsername || adminCheck.user?.username || 'admin',
        adminPin: cleanPin
      })
    })
    const data = await res.json()
    if (!res.ok || !data?.status) {
      return { success: false, message: data?.reason || 'Gagal menghapus Token Gateway dari Panel Admin.' }
    }
    return {
      success: true,
      message: data.configured
        ? 'Token Panel Admin dihapus. Sistem kembali memakai Token Secret bawaan server.'
        : 'Token Gateway Fonnte berhasil dihapus.',
      config: data
    }
  } catch (err) {
    return { success: false, message: `Endpoint server tidak terjangkau: ${err.message}` }
  }
}

// ============================================================================
// SUBMIT PENGAJUAN CUTI
// ============================================================================
export async function submitPengajuanCuti(payload) {
  const sess = getSessionUserSync()
  let cleanN = cleanNip(payload.nip)
  if (sess && sess.role !== 'admin') {
    // Pegawai biasa tidak boleh mengajukan cuti mengatasnamakan NIP pegawai lain
    cleanN = cleanNip(sess.username)
  }
  if (!cleanN) {
    return { success: false, message: 'NIP pemohon tidak valid.' }
  }

  const lamaFinal = await hitungLamaCuti(payload.mulai, payload.sampai, payload.jenis)

  if (lamaFinal <= 0) {
    const isKal = isJenisCutiHariKalender(payload.jenis)
    return {
      success: false,
      message: isKal
        ? 'Lama cuti minimal 1 hari kalender (Periksa rentang tanggal mulai & selesai).'
        : 'Lama cuti minimal 1 hari kerja (Tanggal yang dipilih jatuh pada akhir pekan atau Hari Libur Nasional).'
    }
  }

  // 1. Cek Kuota & Hak Cuti Berdasarkan Jenis Kepegawaian (PNS vs PPPK)
  const infoKuota = await getInfoCuti(cleanN)
  if (!infoKuota) {
    return { success: false, message: 'Akses ditolak atau data kuota tidak ditemukan.' }
  }
  const isPPPK = infoKuota.isPPPK || (payload.form || '').toUpperCase() === 'PPPK'
  const jenisLower = (payload.jenis || '').toLowerCase()

  // VALIDASI PPPK: Berdasarkan PP No. 49 Tahun 2018 (Pasal 77-85),
  // Pegawai PPPK hanya berhak mendapatkan 3 jenis cuti dalam 1 tahun:
  // 1. Cuti Tahunan
  // 2. Cuti Sakit
  // 3. Cuti Melahirkan
  if (isPPPK) {
    const isTahunan = jenisLower.includes('tahunan')
    const isSakit = jenisLower.includes('sakit')
    const isMelahirkan = jenisLower.includes('melahirkan')

    if (!isTahunan && !isSakit && !isMelahirkan) {
      return {
        success: false,
        message: 'Pengajuan ditolak! Pegawai PPPK hanya berhak mendapatkan 3 jenis cuti dalam 1 tahun: Cuti Tahunan, Cuti Sakit, dan Cuti Melahirkan (sesuai PP No. 49 Tahun 2018).'
      }
    }
  }

  let sisaTersedia = 9999

  if (jenisLower.includes('tahunan')) sisaTersedia = infoKuota.sisa
  else if (jenisLower.includes('sakit')) sisaTersedia = infoKuota.sisaSakit
  else if (jenisLower.includes('penting')) sisaTersedia = infoKuota.sisaPenting
  else if (jenisLower.includes('besar')) sisaTersedia = infoKuota.sisaBesar
  else if (jenisLower.includes('melahirkan')) sisaTersedia = infoKuota.sisaMelahirkan
  else if (jenisLower.includes('tanggungan')) sisaTersedia = infoKuota.sisaCLTN

  const unitHariLabel = isJenisCutiHariKalender(payload.jenis) ? 'Hari Kalender' : 'Hari Kerja'
  if (lamaFinal > sisaTersedia) {
    return {
      success: false,
      message: `Jumlah pengajuan (${lamaFinal} ${unitHariLabel.toLowerCase()}) melebihi sisa kuota Cuti ${payload.jenis} Anda (${sisaTersedia} ${unitHariLabel.toLowerCase()}).`
    }
  }

  const idCuti = `CT-${Date.now()}`
  const dataInsert = {
    id_cuti: idCuti,
    tanggal_pengajuan: payload.tglPengajuan || new Date().toISOString().split('T')[0],
    nip: cleanN,
    mulai: payload.mulai,
    sampai: payload.sampai,
    lama_cuti: lamaFinal,
    jenis_cuti: payload.jenis,
    alasan: payload.alasan,
    alamat_cuti: payload.alamat,
    formulir: payload.form || 'PNS',
    lampiran_file: serializeLampiranFile({
      fileName: payload.fileName,
      fileBase64: payload.fileBase64,
      fileMime: payload.fileMime,
      externalUrl: payload.externalUrl
    }),
    status_approval: 'Menunggu',
    no_hp: payload.hp || '',
    nama_atasan: payload.namaAtasan || '',
    nip_atasan: cleanNip(payload.nipAtasan || ''),
    nama_pemberi_cuti: payload.namaPejabat || '',
    nip_pemberi_cuti: cleanNip(payload.nipPejabat || '')
  }

  if (isSupabaseConfigured()) {
    try {
      const { error } = await supabase.from('pengajuan_cuti').insert([dataInsert])
      if (error) throw error
    } catch (err) {
      return { success: false, message: `Gagal menyimpan ke Supabase: ${err.message}` }
    }
  } else {
    const list = getLocal('pengajuan_cuti', [])
    list.unshift(dataInsert)
    setLocal('pengajuan_cuti', list)
  }

  // Siapkan data pesan WhatsApp
  const penerimaWa = await getKontakPejabatSDM(payload.form)
  const { namaInstansi } = getAppSettingsSync()
  const pesanWa =
    `🔔 *NOTIFIKASI PENGAJUAN CUTI (KlikCuti)*\n` +
    `_${namaInstansi}_\n\n` +
    `Assalamu'alaikum Wr. Wb.\n` +
    `Diberitahukan bahwa terdapat pengajuan permohonan cuti baru:\n\n` +
    `👤 *Atas Nama:* ${payload.nama}\n` +
    `🆔 *NIP:* ${cleanN}\n` +
    `📋 *Jenis Cuti:* Cuti ${payload.jenis}\n` +
    `⏳ *Lama Cuti:* ${lamaFinal} ${unitHariLabel}\n` +
    `📅 *Pelaksanaan:* ${formatStrDate(payload.mulai)} s/d ${formatStrDate(payload.sampai)}\n\n` +
    `Mohon berkenan untuk melakukan verifikasi pada aplikasi KlikCuti. Terima kasih.`

  // Coba kirim via Fonnte otomatis
  let fonnteSuccess = false
  const fonnteDetails = []
  if (penerimaWa && penerimaWa.length > 0) {
    for (const p of penerimaWa) {
      if (p.noHp) {
        const resFonnte = await kirimPesanFonnte(p.noHp, pesanWa)
        fonnteDetails.push({
          id: p.id,
          nama: p.nama,
          jabatan: p.jabatan,
          noHp: p.noHp,
          ...resFonnte
        })
        if (resFonnte.success) fonnteSuccess = true
      }
    }
  }

  return {
    success: true,
    message: 'Permohonan cuti berhasil diajukan!',
    penerimaWa,
    pesanWa,
    idCuti,
    fonnteSuccess,
    fonnteDetails
  }
}

// ============================================================================
// RIWAYAT PENGAJUAN USER
// ============================================================================
export async function getRiwayatCutiUser(nip) {
  const cleanN = cleanNip(nip)
  const sess = getSessionUserSync()
  if (sess && sess.role !== 'admin' && cleanN !== cleanNip(sess.username)) {
    return []
  }

  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('pengajuan_cuti')
        .select('*')
        .eq('nip', cleanN)
        .order('tanggal_pengajuan', { ascending: false })

      if (error) throw error
      return (data || []).map(r => ({
        id: r.id_cuti,
        tgl: formatStrDate(r.tanggal_pengajuan),
        jenis: r.jenis_cuti,
        mulai: r.mulai,
        sampai: r.sampai,
        lama: r.lama_cuti,
        lampiran: r.lampiran_file || '',
        statusApproval: r.status_approval || 'Menunggu',
        tglApproval: r.tgl_approval ? formatStrDate(r.tgl_approval) : '',
        catatanApproval: r.catatan_approval || ''
      }))
    } catch (e) {
      console.error(e)
    }
  }

  const list = getLocal('pengajuan_cuti', INITIAL_PENGAJUAN)
  return list
    .filter(r => cleanNip(r.nip) === cleanN)
    .map(r => ({
      id: r.id_cuti,
      tgl: formatStrDate(r.tanggal_pengajuan),
      jenis: r.jenis_cuti,
      mulai: r.mulai,
      sampai: r.sampai,
      lama: r.lama_cuti,
      lampiran: r.lampiran_file || '',
      statusApproval: r.status_approval || 'Menunggu',
      tglApproval: r.tgl_approval ? formatStrDate(r.tgl_approval) : '',
      catatanApproval: r.catatan_approval || ''
    }))
}

// ============================================================================
// PANEL PERSETUJUAN ADMIN
// ============================================================================
export async function getPersetujuanData() {
  const adminCheck = assertAdminAccess()
  if (!adminCheck.ok) return []

  if (isSupabaseConfigured()) {
    try {
      const { data: cutiList, error } = await supabase
        .from('pengajuan_cuti')
        .select(`
          *,
          pegawai:nip (nama_pegawai, link_barcode_ttd, no_wa)
        `)
        .order('tanggal_pengajuan', { ascending: false })

      if (error) throw error

      return (cutiList || []).map(r => ({
        id: r.id_cuti,
        tgl: formatStrDate(r.tanggal_pengajuan),
        nip: r.nip,
        nama: r.pegawai?.nama_pegawai || `Pegawai (${r.nip})`,
        mulai: r.mulai,
        sampai: r.sampai,
        lama: r.lama_cuti,
        jenis: r.jenis_cuti,
        alasan: r.alasan,
        alamat: r.alamat_cuti,
        form: r.formulir || 'PNS',
        lampiran: r.lampiran_file || '',
        statusApproval: r.status_approval || 'Menunggu',
        tglApproval: r.tgl_approval ? formatStrDate(r.tgl_approval) : '',
        catatanApproval: r.catatan_approval || '',
        noSurat: r.no_surat || '',
        namaAtasan: r.nama_atasan,
        nipAtasan: r.nip_atasan,
        tglAtasan: r.tanggal_disetujui_atasan,
        namaPejabat: r.nama_pemberi_cuti,
        nipPejabat: r.nip_pemberi_cuti,
        tglPejabat: r.tanggal_disetujui_pemberi_cuti,
        hp: r.no_hp || r.pegawai?.no_wa || ''
      }))
    } catch (e) {
      console.error(e)
    }
  }

  const list = getLocal('pengajuan_cuti', INITIAL_PENGAJUAN)
  const pegList = getLocal('pegawai', INITIAL_PEGAWAI)
  const mapPeg = {}
  const mapWa = {}
  pegList.forEach(p => {
    mapPeg[cleanNip(p.nip)] = p.nama_pegawai
    mapWa[cleanNip(p.nip)] = p.no_wa
  })

  return list.map(r => ({
    id: r.id_cuti,
    tgl: formatStrDate(r.tanggal_pengajuan),
    nip: r.nip,
    nama: mapPeg[cleanNip(r.nip)] || `Pegawai (${r.nip})`,
    mulai: r.mulai,
    sampai: r.sampai,
    lama: r.lama_cuti,
    jenis: r.jenis_cuti,
    alasan: r.alasan,
    alamat: r.alamat_cuti,
    form: r.formulir || 'PNS',
    lampiran: r.lampiran_file || '',
    statusApproval: r.status_approval || 'Menunggu',
    tglApproval: r.tgl_approval ? formatStrDate(r.tgl_approval) : '',
    catatanApproval: r.catatan_approval || '',
    noSurat: r.no_surat || '',
    namaAtasan: r.nama_atasan,
    nipAtasan: r.nip_atasan,
    tglAtasan: r.tanggal_disetujui_atasan,
    namaPejabat: r.nama_pemberi_cuti,
    nipPejabat: r.nip_pemberi_cuti,
    tglPejabat: r.tanggal_disetujui_pemberi_cuti,
    hp: r.no_hp || mapWa[cleanNip(r.nip)] || ''
  }))
}

// Logika Pemotongan & Pengembalian Kuota Master Cuti
async function sesuaikanKuotaCutiInternal(nip, jenis, lama, mode) {
  const cleanN = cleanNip(nip)
  if (!cleanN || lama <= 0) return

  if (isSupabaseConfigured()) {
    try {
      const { data: row } = await supabase.from('master_cuti').select('*').eq('nip', cleanN).maybeSingle()
      if (!row) return

      const jenisLower = (jenis || '').toLowerCase()
      const updatePayload = {}

      if (jenisLower.includes('tahunan')) {
        let s2_awal = Number(row.n_2 || 0)
        let s1_awal = Number(row.n_1 || 0)
        let dN2 = Number(row.diambil_n_2 || 0)
        let dN1 = Number(row.diambil_n_1 || 0)
        let dN = Number(row.diambil_n || 0)

        if (mode === 'potong') {
          let beban = lama
          let sisaN2 = Math.max(0, s2_awal - dN2)
          if (beban > 0 && sisaN2 > 0) {
            let p2 = Math.min(beban, sisaN2)
            dN2 += p2
            beban -= p2
          }
          let sisaN1 = Math.max(0, s1_awal - dN1)
          if (beban > 0 && sisaN1 > 0) {
            let p1 = Math.min(beban, sisaN1)
            dN1 += p1
            beban -= p1
          }
          if (beban > 0) dN += beban
        } else if (mode === 'kembalikan') {
          let refund = lama
          if (refund > 0 && dN > 0) {
            let rN = Math.min(refund, dN)
            dN -= rN
            refund -= rN
          }
          if (refund > 0 && dN1 > 0) {
            let rN1 = Math.min(refund, dN1)
            dN1 -= rN1
            refund -= rN1
          }
          if (refund > 0 && dN2 > 0) {
            let rN2 = Math.min(refund, dN2)
            dN2 -= rN2
            refund -= rN2
          }
        }

        updatePayload.diambil_n_2 = Math.max(0, dN2)
        updatePayload.diambil_n_1 = Math.max(0, dN1)
        updatePayload.diambil_n = Math.max(0, dN)
      } else {
        let col = ''
        if (jenisLower.includes('sakit')) col = 'diambil_sakit'
        else if (jenisLower.includes('melahirkan')) col = 'diambil_melahirkan'
        else if (jenisLower.includes('besar')) col = 'diambil_besar'
        else if (jenisLower.includes('penting')) col = 'diambil_penting'
        else if (jenisLower.includes('tanggungan')) col = 'diambil_cltn'

        if (col) {
          const cur = Number(row[col] || 0)
          updatePayload[col] = mode === 'potong' ? cur + lama : Math.max(0, cur - lama)
        }
      }

      await supabase.from('master_cuti').update(updatePayload).eq('nip', cleanN)
    } catch (e) {
      console.error('Error sesuaikan kuota Supabase:', e)
    }
    return
  }

  // --- LOCAL FALLBACK ---
  const listCuti = getLocal('master_cuti', INITIAL_MASTER_CUTI)
  const idx = listCuti.findIndex(c => cleanNip(c.nip) === cleanN)
  if (idx === -1) return

  const row = listCuti[idx]
  const jenisLower = (jenis || '').toLowerCase()

  if (jenisLower.includes('tahunan')) {
    let s2_awal = Number(row.n_2 || 0)
    let s1_awal = Number(row.n_1 || 0)
    let dN2 = Number(row.diambil_n_2 || 0)
    let dN1 = Number(row.diambil_n_1 || 0)
    let dN = Number(row.diambil_n || 0)

    if (mode === 'potong') {
      let beban = lama
      let sisaN2 = Math.max(0, s2_awal - dN2)
      if (beban > 0 && sisaN2 > 0) {
        let p2 = Math.min(beban, sisaN2)
        dN2 += p2
        beban -= p2
      }
      let sisaN1 = Math.max(0, s1_awal - dN1)
      if (beban > 0 && sisaN1 > 0) {
        let p1 = Math.min(beban, sisaN1)
        dN1 += p1
        beban -= p1
      }
      if (beban > 0) dN += beban
    } else if (mode === 'kembalikan') {
      let refund = lama
      if (refund > 0 && dN > 0) {
        let rN = Math.min(refund, dN)
        dN -= rN
        refund -= rN
      }
      if (refund > 0 && dN1 > 0) {
        let rN1 = Math.min(refund, dN1)
        dN1 -= rN1
        refund -= rN1
      }
      if (refund > 0 && dN2 > 0) {
        let rN2 = Math.min(refund, dN2)
        dN2 -= rN2
        refund -= rN2
      }
    }

    row.diambil_n_2 = Math.max(0, dN2)
    row.diambil_n_1 = Math.max(0, dN1)
    row.diambil_n = Math.max(0, dN)
  } else {
    let col = ''
    if (jenisLower.includes('sakit')) col = 'diambil_sakit'
    else if (jenisLower.includes('melahirkan')) col = 'diambil_melahirkan'
    else if (jenisLower.includes('besar')) col = 'diambil_besar'
    else if (jenisLower.includes('penting')) col = 'diambil_penting'
    else if (jenisLower.includes('tanggungan')) col = 'diambil_cltn'

    if (col) {
      const cur = Number(row[col] || 0)
      row[col] = mode === 'potong' ? cur + lama : Math.max(0, cur - lama)
    }
  }

  setLocal('master_cuti', listCuti)
}

/**
 * Mengirimkan notifikasi WhatsApp kepada pegawai pemohon cuti terkait keputusan persetujuan.
 */
export async function kirimNotifikasiKeputusanCuti(cutiData, statusBaru, catatan = '', noSurat = '', manualPhone = '') {
  if (!cutiData || !cutiData.nip) return { success: false, reason: 'Data cuti tidak valid' }

  const cleanN = cleanNip(cutiData.nip)

  let namaPegawai = cutiData.nama || cutiData.nama_pegawai || ''
  let targetPhone = manualPhone || cutiData.no_hp || cutiData.hp || ''

  // Jika nama atau nomor belum ada, cari di tabel pegawai
  if (!targetPhone || !namaPegawai) {
    if (isSupabaseConfigured()) {
      try {
        const { data: peg } = await supabase
          .from('pegawai')
          .select('nama_pegawai, no_wa')
          .eq('nip', cleanN)
          .maybeSingle()
        if (peg) {
          if (!namaPegawai) namaPegawai = peg.nama_pegawai
          if (!targetPhone) targetPhone = peg.no_wa
        }
      } catch (e) {
        console.warn('Gagal ambil data pegawai dari Supabase:', e)
      }
    }

    if (!targetPhone || !namaPegawai) {
      const pegList = getLocal('pegawai', INITIAL_PEGAWAI)
      const peg = pegList.find(p => cleanNip(p.nip) === cleanN)
      if (peg) {
        if (!namaPegawai) namaPegawai = peg.nama_pegawai
        if (!targetPhone) targetPhone = peg.no_wa
      }
    }
  }

  if (!namaPegawai) namaPegawai = `Pegawai (${cleanN})`

  const sBaruLower = (statusBaru || '').toLowerCase()
  const statusIcon =
    sBaruLower === 'disetujui' ? '✅' :
    sBaruLower.includes('perubahan') ? '⚠️' :
    sBaruLower.includes('tangguh') ? '⏳' : '❌'

  const statusExpl =
    sBaruLower === 'disetujui'
      ? 'Permohonan cuti Anda telah DISETUJUI oleh Pejabat Berwenang dan formulir cuti telah ditandatangani secara digital.'
      : sBaruLower.includes('perubahan')
      ? 'Terdapat PERUBAHAN pada permohonan cuti Anda. Silakan membuka aplikasi KlikCuti untuk memeriksa rincian perubahan yang diberikan.'
      : sBaruLower.includes('tangguh')
      ? 'Permohonan cuti Anda DITANGGUHKAN sementara. Silakan berkoordinasi lebih lanjut dengan Atasan Langsung atau Kepegawaian.'
      : 'Mohon maaf, permohonan cuti Anda TIDAK DISETUJUI. Silakan cek catatan pertimbangan pada aplikasi KlikCuti.'

  const { namaInstansi } = getAppSettingsSync()
  const shortInstansi = getNamaSingkatInstansi(namaInstansi)
  const penutupInstruksi =
    sBaruLower === 'disetujui'
      ? 'Silakan cek surat cuti anda pada Aplikasi SIKEP menu Cuti & Izin.\nTerima kasih.'
      : `Silakan akses portal *KlikCuti ${shortInstansi}* untuk mengecek riwayat lengkap atau berkoordinasi dengan Kepegawaian.\nTerima kasih.`

  const jenisStr = cutiData.jenis_cuti || cutiData.jenis || 'Tahunan'
  const lamaStr = cutiData.lama_cuti || cutiData.lama || 1
  const unitHariStr = isJenisCutiHariKalender(jenisStr) ? 'Hari Kalender' : 'Hari Kerja'
  const tglMulaiStr = formatStrDate(cutiData.mulai)
  const tglSampaiStr = formatStrDate(cutiData.sampai)

  const pesanWa =
    `🔔 *NOTIFIKASI KEPUTUSAN CUTI (KlikCuti)*\n` +
    `_${namaInstansi}_\n\n` +
    `Assalamu'alaikum Wr. Wb.\n` +
    `Yth. *${namaPegawai}*\n` +
    `NIP: ${cleanN}\n\n` +
    `Diberitahukan bahwa permohonan cuti Anda telah diproses oleh Administrator Kepegawaian dengan keputusan sebagai berikut:\n\n` +
    `📌 *Status Keputusan:* *${statusBaru.toUpperCase()}* ${statusIcon}\n` +
    `📋 *Jenis Cuti:* Cuti ${jenisStr}\n` +
    `⏳ *Lama Cuti:* ${lamaStr} ${unitHariStr}\n` +
    `📅 *Pelaksanaan:* ${tglMulaiStr} s/d ${tglSampaiStr}\n` +
    `📄 *Nomor Surat:* ${noSurat || '-'}\n` +
    `💬 *Catatan / Pertimbangan:* ${catatan || '-'}\n\n` +
    `ℹ️ *Keterangan:* ${statusExpl}\n\n` +
    `${penutupInstruksi}`

  let fonnteResult = { success: false, reason: 'Nomor WhatsApp belum terdaftar' }
  const normalizedPegawaiWa = (() => {
    const cleanWa = String(targetPhone || '').replace(/\D/g, '')
    if (!cleanWa) return ''
    return cleanWa.startsWith('0') ? '62' + cleanWa.slice(1) : (cleanWa.startsWith('8') ? '62' + cleanWa : cleanWa)
  })()
  if (normalizedPegawaiWa && normalizedPegawaiWa.length >= 9) {
    fonnteResult = await kirimPesanFonnte(normalizedPegawaiWa, pesanWa)
  }

  // Jika keputusan DISETUJUI, kirim juga pemberitahuan ke Pejabat Penerima Persetujuan Cuti
  const pejabatResults = []
  let pesanWaPejabat = ''
  if (sBaruLower === 'disetujui') {
    const daftarPejabat = await getKontakPejabatPersetujuan(cutiData.formulir || cutiData.form || 'PNS')
    if (daftarPejabat.length > 0) {
      pesanWaPejabat =
        `✅ *PEMBERITAHUAN CUTI DISETUJUI (KlikCuti)*\n` +
        `_${namaInstansi}_\n\n` +
        `Assalamu'alaikum Wr. Wb.\n` +
        `Diberitahukan bahwa permohonan cuti pegawai berikut telah *DISETUJUI*:\n\n` +
        `👤 *Nama Pegawai:* ${namaPegawai}\n` +
        `🆔 *NIP:* ${cleanN}\n` +
        `📋 *Jenis Cuti:* Cuti ${jenisStr}\n` +
        `⏳ *Lama Cuti:* ${lamaStr} ${unitHariStr}\n` +
        `📅 *Pelaksanaan:* ${tglMulaiStr} s/d ${tglSampaiStr}\n` +
        `📄 *Nomor Surat:* ${noSurat || '-'}\n` +
        `💬 *Catatan:* ${catatan || '-'}\n\n` +
        `Pemberitahuan ini dikirim otomatis kepada Pejabat Penerima Persetujuan Cuti. Terima kasih.`

      for (const pj of daftarPejabat) {
        // Hindari kirim ganda bila nomor pejabat sama dengan nomor pegawai pemohon
        if (pj.noHp && pj.noHp !== normalizedPegawaiWa) {
          const resPj = await kirimPesanFonnte(pj.noHp, pesanWaPejabat)
          pejabatResults.push({
            id: pj.id,
            nama: pj.nama,
            jabatan: pj.jabatan,
            noHp: pj.noHp,
            fonnteResult: resPj
          })
        } else if (pj.noHp && pj.noHp === normalizedPegawaiWa) {
          pejabatResults.push({
            id: pj.id,
            nama: pj.nama,
            jabatan: pj.jabatan,
            noHp: pj.noHp,
            fonnteResult
          })
        }
      }
    }
  }

  return {
    success: true,
    targetPhone,
    normalizedPhone: normalizedPegawaiWa,
    namaPegawai,
    pesanWa,
    fonnteResult,
    pesanWaPejabat,
    pejabatPersetujuan: pejabatResults
  }
}

export async function ubahStatusCutiPro(
  idCuti,
  statusBaru,
  tglAksi,
  catatan,
  tglAtasan,
  tglPejabat,
  noSurat,
  options = { kirimNotif: true, targetPhone: '' }
) {
  const adminCheck = assertAdminAccess()
  if (!adminCheck.ok) return { success: false, message: adminCheck.message }

  const sBaruLower = (statusBaru || '').toLowerCase()
  let cur = null

  if (isSupabaseConfigured()) {
    try {
      const { data } = await supabase.from('pengajuan_cuti').select('*').eq('id_cuti', idCuti).maybeSingle()
      if (!data) return { success: false, message: 'Data pengajuan cuti tidak ditemukan.' }
      cur = data

      const sLamaLower = (cur.status_approval || '').toLowerCase()

      // Potong atau kembalikan kuota
      if (sBaruLower === 'disetujui' && sLamaLower !== 'disetujui') {
        await sesuaikanKuotaCutiInternal(cur.nip, cur.jenis_cuti, cur.lama_cuti, 'potong')
      } else if (sLamaLower === 'disetujui' && sBaruLower !== 'disetujui') {
        await sesuaikanKuotaCutiInternal(cur.nip, cur.jenis_cuti, cur.lama_cuti, 'kembalikan')
      }

      const updateData = {
        status_approval: statusBaru,
        tgl_approval: tglAksi || toLocalIsoDate(new Date()),
        catatan_approval: catatan || '',
        tanggal_disetujui_atasan: tglAtasan || null,
        tanggal_disetujui_pemberi_cuti: tglPejabat || null,
        no_surat: noSurat || ''
      }

      if (options?.targetPhone && options.targetPhone.trim() !== '') {
        updateData.no_hp = options.targetPhone.trim()
        cur.no_hp = options.targetPhone.trim()
      }

      await supabase.from('pengajuan_cuti').update(updateData).eq('id_cuti', idCuti)

      // Kirim Notifikasi WhatsApp ke Pegawai Pemohon
      let notifInfo = null
      if (options?.kirimNotif !== false) {
        notifInfo = await kirimNotifikasiKeputusanCuti(cur, statusBaru, catatan, noSurat, options?.targetPhone)
      }

      return {
        success: true,
        message: 'Keputusan berhasil disimpan & kuota telah disesuaikan!',
        notifInfo
      }
    } catch (err) {
      return { success: false, message: err.message }
    }
  }

  const list = getLocal('pengajuan_cuti', INITIAL_PENGAJUAN)
  const idx = list.findIndex(r => r.id_cuti === idCuti)
  if (idx === -1) return { success: false, message: 'ID Cuti tidak ditemukan.' }

  cur = list[idx]
  const sLamaLower = (cur.status_approval || '').toLowerCase()

  if (sBaruLower === 'disetujui' && sLamaLower !== 'disetujui') {
    await sesuaikanKuotaCutiInternal(cur.nip, cur.jenis_cuti, cur.lama_cuti, 'potong')
  } else if (sLamaLower === 'disetujui' && sBaruLower !== 'disetujui') {
    await sesuaikanKuotaCutiInternal(cur.nip, cur.jenis_cuti, cur.lama_cuti, 'kembalikan')
  }

  cur.status_approval = statusBaru
  cur.tgl_approval = tglAksi
  cur.catatan_approval = catatan
  cur.tanggal_disetujui_atasan = tglAtasan
  cur.tanggal_disetujui_pemberi_cuti = tglPejabat
  cur.no_surat = noSurat

  if (options?.targetPhone && options.targetPhone.trim() !== '') {
    cur.no_hp = options.targetPhone.trim()
  }

  setLocal('pengajuan_cuti', list)

  let notifInfo = null
  if (options?.kirimNotif !== false) {
    notifInfo = await kirimNotifikasiKeputusanCuti(cur, statusBaru, catatan, noSurat, options?.targetPhone)
  }

  return {
    success: true,
    message: 'Keputusan berhasil disimpan & kuota otomatis disesuaikan!',
    notifInfo
  }
}

export async function editPengajuanCuti(idCuti, mulaiBaru, sampaiBaru, lamaBaru, alasanBaru) {
  const adminCheck = assertAdminAccess()
  if (!adminCheck.ok) return { success: false, message: adminCheck.message }

  let lamaFinal
  if (lamaBaru !== undefined && lamaBaru !== null && !isNaN(parseInt(lamaBaru, 10))) {
    lamaFinal = Math.max(0, parseInt(lamaBaru, 10))
  } else {
    const hitung = await hitungLamaCuti(mulaiBaru, sampaiBaru)
    lamaFinal = hitung > 0 ? hitung : 0
  }

  if (isSupabaseConfigured()) {
    try {
      const { data: cur } = await supabase.from('pengajuan_cuti').select('*').eq('id_cuti', idCuti).maybeSingle()
      if (!cur) return { success: false, message: 'Data tidak ditemukan.' }

      const lamaLama = Number(cur.lama_cuti || 0)
      const selisih = lamaFinal - lamaLama

      if ((cur.status_approval || '').toLowerCase() === 'disetujui' && selisih !== 0) {
        if (selisih < 0) {
          // Kembalikan sisa cuti (mengurangi hari terpakai, menambah sisa kuota)
          await sesuaikanKuotaCutiInternal(cur.nip, cur.jenis_cuti, Math.abs(selisih), 'kembalikan')
        } else {
          // Tambah potongan cuti (menambah hari terpakai)
          await sesuaikanKuotaCutiInternal(cur.nip, cur.jenis_cuti, selisih, 'potong')
        }
      }

      await supabase.from('pengajuan_cuti').update({
        mulai: mulaiBaru,
        sampai: sampaiBaru,
        lama_cuti: lamaFinal,
        alasan: alasanBaru
      }).eq('id_cuti', idCuti)

      return { success: true, message: 'Data pengajuan cuti berhasil diperbarui & kuota disesuaikan!' }
    } catch (err) {
      return { success: false, message: err.message }
    }
  }

  const list = getLocal('pengajuan_cuti', INITIAL_PENGAJUAN)
  const idx = list.findIndex(r => r.id_cuti === idCuti)
  if (idx === -1) return { success: false, message: 'Data tidak ditemukan.' }

  const cur = list[idx]
  const lamaLama = Number(cur.lama_cuti || 0)
  const selisih = lamaFinal - lamaLama

  if ((cur.status_approval || '').toLowerCase() === 'disetujui' && selisih !== 0) {
    if (selisih < 0) {
      await sesuaikanKuotaCutiInternal(cur.nip, cur.jenis_cuti, Math.abs(selisih), 'kembalikan')
    } else {
      await sesuaikanKuotaCutiInternal(cur.nip, cur.jenis_cuti, selisih, 'potong')
    }
  }

  cur.mulai = mulaiBaru
  cur.sampai = sampaiBaru
  cur.lama_cuti = lamaFinal
  cur.alasan = alasanBaru
  setLocal('pengajuan_cuti', list)

  return { success: true, message: 'Data pengajuan cuti berhasil diperbarui & kuota disesuaikan!' }
}

export async function updateLampiranPengajuanCuti(idCuti, payload = {}) {
  const adminCheck = assertAdminAccess()
  if (!adminCheck.ok) return { success: false, message: adminCheck.message }

  if (!idCuti) return { success: false, message: 'ID pengajuan cuti tidak valid.' }
  const nextLampiran = payload.remove
    ? ''
    : serializeLampiranFile({
        fileName: payload.fileName,
        fileBase64: payload.fileBase64,
        fileMime: payload.fileMime,
        externalUrl: payload.externalUrl
      })

  if (!payload.remove && !nextLampiran) {
    return { success: false, message: 'Pilih berkas PDF/Gambar atau masukkan tautan berkas yang valid.' }
  }

  if (isSupabaseConfigured()) {
    try {
      const { error } = await supabase
        .from('pengajuan_cuti')
        .update({ lampiran_file: nextLampiran, updated_at: new Date().toISOString() })
        .eq('id_cuti', idCuti)
      if (error) return { success: false, message: `Gagal memperbarui lampiran: ${error.message}` }
    } catch (err) {
      return { success: false, message: `Gagal memperbarui lampiran: ${err.message}` }
    }
  }

  const list = getLocal('pengajuan_cuti', INITIAL_PENGAJUAN)
  const idx = list.findIndex((r) => r.id_cuti === idCuti)
  if (idx >= 0) {
    list[idx] = { ...list[idx], lampiran_file: nextLampiran }
    setLocal('pengajuan_cuti', list)
  }

  return {
    success: true,
    lampiran: nextLampiran,
    message: payload.remove
      ? 'Berkas lampiran berhasil dihapus.'
      : 'Berkas lampiran berhasil disimpan dan siap dipreview!'
  }
}

export async function hapusPengajuanCuti(idCuti) {
  const adminCheck = assertAdminAccess()
  if (!adminCheck.ok) return { success: false, message: adminCheck.message }

  if (isSupabaseConfigured()) {
    try {
      const { data: cur } = await supabase.from('pengajuan_cuti').select('*').eq('id_cuti', idCuti).maybeSingle()
      if (cur && (cur.status_approval || '').toLowerCase() === 'disetujui') {
        await sesuaikanKuotaCutiInternal(cur.nip, cur.jenis_cuti, cur.lama_cuti, 'kembalikan')
      }
      await supabase.from('pengajuan_cuti').delete().eq('id_cuti', idCuti)
      return { success: true, message: 'Pengajuan cuti berhasil dihapus.' }
    } catch (err) {
      return { success: false, message: err.message }
    }
  }

  const list = getLocal('pengajuan_cuti', INITIAL_PENGAJUAN)
  const idx = list.findIndex(r => r.id_cuti === idCuti)
  if (idx > -1) {
    const cur = list[idx]
    if ((cur.status_approval || '').toLowerCase() === 'disetujui') {
      await sesuaikanKuotaCutiInternal(cur.nip, cur.jenis_cuti, cur.lama_cuti, 'kembalikan')
    }
    list.splice(idx, 1)
    setLocal('pengajuan_cuti', list)
    return { success: true, message: 'Pengajuan cuti berhasil dihapus.' }
  }
  return { success: false, message: 'ID cuti tidak ditemukan.' }
}

// ============================================================================
// DAFTAR PETUGAS CUTI (UNTUK CETAK FORMULIR)
// ============================================================================
export async function getDaftarPetugasCuti() {
  if (isSupabaseConfigured()) {
    try {
      const { data } = await supabase.from('petugas_cuti').select('*')
      if (data && data.length > 0) return data
    } catch (e) {
      console.error(e)
    }
  }
  return getLocal('petugas_cuti', INITIAL_PETUGAS_CUTI)
}

// ============================================================================
// CRUD DINAMIS TABEL MASTER DATA (UNTUK ADMIN)
// ============================================================================
const SHEET_TO_TABLE_MAP = {
  Users: 'users',
  Pegawai: 'pegawai',
  Masa_Kerja: 'masa_kerja',
  Master_Cuti: 'master_cuti',
  Master_Libur: 'master_libur',
  Petugas_Cuti: 'petugas_cuti',
  Atasan_PNS: 'atasan_pns',
  Atasan_PPPK: 'atasan_pppk',
  Pemberi_Cuti: 'pemberi_cuti',
  Penerima_Notif: 'penerima_notifikasi'
}

export async function getCrudData(sheetName) {
  const adminCheck = assertAdminAccess()
  if (!adminCheck.ok) return { headers: [], data: [], raw: [] }

  const tableName = SHEET_TO_TABLE_MAP[sheetName] || sheetName.toLowerCase()

  let rawData = []
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase.from(tableName).select('*')
      if (error) throw error
      rawData = data || []
    } catch (e) {
      console.error(e)
    }
  } else {
    rawData = getLocal(tableName, [])
  }

  // Standarisasi Headers dan baris sesuai format aplikasi lama
  let headers = []
  let formattedData = []

  if (sheetName === 'Users') {
    headers = ['Username', 'Password', 'Role']
    rawData = rawData.filter(r => r.role !== 'config' && !String(r.username || '').startsWith('__cfg_'))
    formattedData = rawData.map(r => [r.username, '••••••••', r.role || 'pegawai'])
  } else if (sheetName === 'Pegawai') {
    headers = ['NIP', 'Nama_Pegawai', 'No_WA', 'Jabatan', 'Golongan', 'Unit_Kerja', 'Link_Barcode_TTD', 'Jenis_Kepegawaian', 'Status']
    formattedData = rawData.map(r => [r.nip, r.nama_pegawai, r.no_wa, r.jabatan, r.golongan, r.unit_kerja, r.link_barcode_ttd, r.jenis_kepegawaian, r.status])
  } else if (sheetName === 'Masa_Kerja') {
    headers = ['NIP', 'Nama_Pegawai', 'Masa_Kerja_Tahun', 'Masa_Kerja_Bulan', 'TMT', 'TOTAL MASA KERJA (SAAT INI)']
    formattedData = rawData.map(r => [
      r.nip,
      r.nama_pegawai,
      r.masa_kerja_tahun,
      r.masa_kerja_bulan,
      formatStrDate(r.tmt),
      hitungMasaKerja(r.tmt, new Date().toISOString(), r.masa_kerja_tahun, r.masa_kerja_bulan)
    ])
  } else if (sheetName === 'Master_Cuti') {
    headers = ['NIP', 'Nama_Pegawai', 'N', 'N-1', 'N-2', 'Kuota_Besar', 'Kuota_Sakit', 'Kuota_Melahirkan', 'Kuota_Penting', 'Kuota_CLTN', 'Diambil_N', 'Diambil_N-1', 'Diambil_N-2', 'Diambil_Besar', 'Diambil_Sakit', 'Diambil_Melahirkan', 'Diambil_Penting', 'Diambil_CLTN', 'SISA TAHUNAN']
    formattedData = rawData.map(r => {
      const sTahunan = Math.max(0, (Number(r.n_2 || 0) + Number(r.n_1 || 0) + Number(r.n || 0)) - (Number(r.diambil_n_2 || 0) + Number(r.diambil_n_1 || 0) + Number(r.diambil_n || 0)))
      return [
        r.nip, r.nama_pegawai, r.n, r.n_1, r.n_2,
        r.kuota_besar, r.kuota_sakit, r.kuota_melahirkan, r.kuota_penting, r.kuota_cltn,
        r.diambil_n, r.diambil_n_1, r.diambil_n_2,
        r.diambil_besar, r.diambil_sakit, r.diambil_melahirkan, r.diambil_penting, r.diambil_cltn,
        sTahunan
      ]
    })
  } else if (sheetName === 'Master_Libur') {
    headers = ['Tanggal_Libur', 'Keterangan']
    const sortedLibur = [...rawData].sort((a, b) =>
      String(a.tanggal_libur || '').localeCompare(String(b.tanggal_libur || ''))
    )
    formattedData = sortedLibur.map(r => [r.tanggal_libur, r.keterangan])
  } else if (sheetName === 'Petugas_Cuti') {
    headers = ['NIP', 'Nama_Pegawai', 'Jabatan']
    formattedData = rawData.map(r => [r.nip, r.nama_pegawai, r.jabatan])
  } else if (['Atasan_PNS', 'Atasan_PPPK', 'Pemberi_Cuti'].includes(sheetName)) {
    headers = ['Nama_Pegawai', 'NIP']
    formattedData = rawData.map(r => [r.nama_pegawai, r.nip])
  } else if (sheetName === 'Penerima_Notif') {
    headers = ['ID', 'NIP', 'Nama', 'Jabatan', 'No_WhatsApp', 'Status_Aktif', 'Tipe_Notifikasi', 'Keterangan']
    const notifs = await getPenerimaNotifikasi()
    formattedData = notifs.map(r => [
      r.id,
      r.nip || '-',
      r.nama,
      r.jabatan,
      r.no_hp,
      r.is_active ? 'Aktif' : 'Nonaktif',
      r.tipe_notif || 'semua',
      r.keterangan || '-'
    ])
    return { headers, data: formattedData, raw: notifs }
  } else {
    headers = Object.keys(rawData[0] || {})
    formattedData = rawData.map(r => Object.values(r))
  }

  return { headers, data: formattedData, raw: rawData }
}

export async function saveCrudData(sheetName, rowArray, rowIndex, originalKey = null) {
  const adminCheck = assertAdminAccess()
  if (!adminCheck.ok) return { success: false, message: adminCheck.message }

  const tableName = SHEET_TO_TABLE_MAP[sheetName] || sheetName.toLowerCase()
  const isEdit = rowIndex !== undefined && rowIndex !== null && rowIndex >= 0

  const parseNumVal = (val, def = 0) => {
    if (val === undefined || val === null || String(val).trim() === '') return def
    const n = parseInt(String(val).trim(), 10)
    return isNaN(n) ? def : n
  }

  let item = {}
  if (sheetName === 'Users') {
    item.username = cleanNip(rowArray[0])
    if (rowArray[1] && rowArray[1] !== '••••••••') {
      item.password = await hashPassword(rowArray[1])
    }
    item.role = rowArray[2] || 'pegawai'
  } else if (sheetName === 'Pegawai') {
    item.nip = cleanNip(rowArray[0])
    item.nama_pegawai = rowArray[1] || '-'
    item.no_wa = rowArray[2] || ''
    item.jabatan = rowArray[3] || 'Pegawai'
    item.golongan = rowArray[4] || '-'
    item.unit_kerja = rowArray[5] || getAppSettingsSync().namaInstansi
    item.link_barcode_ttd = rowArray[6] || ''
    item.jenis_kepegawaian = rowArray[7] || 'PNS'
    item.status = rowArray[8] || 'Aktif'
  } else if (sheetName === 'Masa_Kerja') {
    item.nip = cleanNip(rowArray[0])
    item.nama_pegawai = rowArray[1] || '-'
    item.masa_kerja_tahun = parseNumVal(rowArray[2], 0)
    item.masa_kerja_bulan = parseNumVal(rowArray[3], 0)
    item.tmt = rowArray[4] ? (toInputDate(rowArray[4]) || String(rowArray[4]).trim()) : null
  } else if (sheetName === 'Master_Cuti') {
    item.nip = cleanNip(rowArray[0])
    item.nama_pegawai = rowArray[1] || '-'
    item.n = parseNumVal(rowArray[2], 12)
    item.n_1 = parseNumVal(rowArray[3], 0)
    item.n_2 = parseNumVal(rowArray[4], 0)
    item.kuota_besar = parseNumVal(rowArray[5], 90)
    item.kuota_sakit = parseNumVal(rowArray[6], 14)
    item.kuota_melahirkan = parseNumVal(rowArray[7], 90)
    item.kuota_penting = parseNumVal(rowArray[8], 10)
    item.kuota_cltn = parseNumVal(rowArray[9], 1096)
    item.diambil_n = parseNumVal(rowArray[10], 0)
    item.diambil_n_1 = parseNumVal(rowArray[11], 0)
    item.diambil_n_2 = parseNumVal(rowArray[12], 0)
    item.diambil_besar = parseNumVal(rowArray[13], 0)
    item.diambil_sakit = parseNumVal(rowArray[14], 0)
    item.diambil_melahirkan = parseNumVal(rowArray[15], 0)
    item.diambil_penting = parseNumVal(rowArray[16], 0)
    item.diambil_cltn = parseNumVal(rowArray[17], 0)
    item.updated_at = new Date().toISOString()
  } else if (sheetName === 'Master_Libur') {
    item.tanggal_libur = toInputDate(rowArray[0]) || String(rowArray[0] || '').trim()
    item.keterangan = String(rowArray[1] || '').trim()
    if (!item.tanggal_libur || !item.keterangan) {
      return { success: false, message: 'Tanggal Libur dan Keterangan wajib diisi.' }
    }
  } else if (sheetName === 'Petugas_Cuti') {
    item.nip = cleanNip(rowArray[0])
    item.nama_pegawai = rowArray[1]
    item.jabatan = rowArray[2]
  } else if (['Atasan_PNS', 'Atasan_PPPK', 'Pemberi_Cuti'].includes(sheetName)) {
    item.nama_pegawai = rowArray[0]
    item.nip = cleanNip(rowArray[1])
  } else if (sheetName === 'Penerima_Notif') {
    const notifs = await getPenerimaNotifikasi()
    const existing = (isEdit && rowIndex >= 0 && notifs[rowIndex]) ? notifs[rowIndex] : null

    let idVal = Date.now()
    if (rowArray[0] && !isNaN(Number(rowArray[0])) && Number(rowArray[0]) > 0) {
      idVal = Number(rowArray[0])
    } else if (existing?.id) {
      idVal = existing.id
    }

    item.id = idVal
    item.nip = cleanNip(rowArray[1] || '')
    item.nama = (rowArray[2] || '').trim() || (existing?.nama || 'Pejabat')
    item.jabatan = (rowArray[3] || '').trim() || (existing?.jabatan || 'Verifikator')
    item.no_hp = (rowArray[4] || '').toString().trim()
    const rawStatus = String(rowArray[5] || '').toLowerCase().trim()
    item.is_active = rawStatus !== 'nonaktif' && rawStatus !== 'false' && rawStatus !== '0'
    const rawTipe = (rowArray[6] || 'semua').toLowerCase().trim()
    item.tipe_notif = ['pns', 'pppk'].includes(rawTipe) ? rawTipe : 'semua'
    item.keterangan = (rowArray[7] || '').trim() || '-'
    return await savePenerimaNotifikasi(item)
  }

  if (isSupabaseConfigured()) {
    try {
      let sbRes
      if (sheetName === 'Users') {
        if (!item.password) delete item.password
        sbRes = await supabase.from(tableName).upsert(item, { onConflict: 'username' })
      } else if (['Pegawai', 'Masa_Kerja', 'Master_Cuti'].includes(sheetName)) {
        sbRes = await supabase.from(tableName).upsert(item, { onConflict: 'nip' })
      } else if (sheetName === 'Master_Libur') {
        const cleanOrig = originalKey ? (toInputDate(originalKey) || String(originalKey).trim()) : ''
        if (isEdit && cleanOrig && cleanOrig !== item.tanggal_libur) {
          sbRes = await supabase.from(tableName).update(item).eq('tanggal_libur', cleanOrig)
        } else {
          sbRes = await supabase.from(tableName).upsert(item, { onConflict: 'tanggal_libur' })
        }
      } else {
        sbRes = await supabase.from(tableName).insert([item])
      }

      if (sbRes?.error) {
        throw sbRes.error
      }

      // Update juga local storage cache agar sinkron
      const list = getLocal(tableName, [])
      const cleanOrigLocal = originalKey ? (toInputDate(originalKey) || String(originalKey).trim()) : ''
      const existIdx = list.findIndex(r =>
        (item.nip && cleanNip(r.nip) === item.nip) ||
        (item.username && cleanNip(r.username) === item.username) ||
        (sheetName === 'Master_Libur' && r.tanggal_libur === (cleanOrigLocal || item.tanggal_libur))
      )
      if (existIdx >= 0) list[existIdx] = { ...list[existIdx], ...item }
      else list.push(item)
      setLocal(tableName, list)

      return { success: true, message: 'Data berhasil disimpan ke Supabase Cloud!' }
    } catch (err) {
      console.error('saveCrudData Supabase error:', err)
      return { success: false, message: `Gagal menyimpan: ${err.message || 'Error Supabase'}` }
    }
  }

  // Local storage save
  const list = getLocal(tableName, [])
  if (sheetName === 'Master_Libur') {
    const cleanOrigLocal = originalKey ? (toInputDate(originalKey) || String(originalKey).trim()) : ''
    const matchKey = isEdit && cleanOrigLocal ? cleanOrigLocal : item.tanggal_libur
    const existIdx = list.findIndex(r => r.tanggal_libur === matchKey)
    if (existIdx >= 0) list[existIdx] = { ...list[existIdx], ...item }
    else list.push(item)
  } else if (isEdit && rowIndex < list.length) {
    list[rowIndex] = { ...list[rowIndex], ...item }
  } else {
    list.push(item)
  }
  setLocal(tableName, list)
  return { success: true, message: 'Data berhasil disimpan!' }
}

export async function deleteCrudData(sheetName, rowIndex, targetIdentifier = null) {
  const adminCheck = assertAdminAccess()
  if (!adminCheck.ok) return { success: false, message: adminCheck.message }

  if (sheetName === 'Penerima_Notif') {
    const notifs = await getPenerimaNotifikasi()
    let found = null
    if (targetIdentifier !== null && targetIdentifier !== undefined && String(targetIdentifier).trim() !== '') {
      found = notifs.find(n => String(n.id) === String(targetIdentifier) || String(n.nip) === String(targetIdentifier))
    }
    if (!found && rowIndex !== undefined && rowIndex !== null && rowIndex >= 0 && rowIndex < notifs.length) {
      found = notifs[rowIndex]
    }
    if (found) {
      return await deletePenerimaNotifikasi(found.id)
    }
    return { success: false, message: 'Data penerima notifikasi tidak ditemukan.' }
  }

  const tableName = SHEET_TO_TABLE_MAP[sheetName] || sheetName.toLowerCase()

  if (sheetName === 'Master_Libur' && targetIdentifier) {
    const targetTanggal = toInputDate(targetIdentifier) || String(targetIdentifier).trim()
    if (isSupabaseConfigured()) {
      try {
        const { error } = await supabase.from(tableName).delete().eq('tanggal_libur', targetTanggal)
        if (error) throw error
        const localList = getLocal(tableName, []).filter(r => r.tanggal_libur !== targetTanggal)
        setLocal(tableName, localList)
        return { success: true, message: 'Data berhasil dihapus dari Supabase!' }
      } catch (err) {
        console.warn(`Supabase delete error on ${tableName}, trying local fallback:`, err.message)
      }
    }
    const localList = getLocal(tableName, [])
    const nextList = localList.filter(r => r.tanggal_libur !== targetTanggal)
    if (nextList.length !== localList.length) {
      setLocal(tableName, nextList)
      return { success: true, message: 'Data berhasil dihapus!' }
    }
  }

  if (isSupabaseConfigured()) {
    try {
      const { data: rawSbData, error } = await supabase.from(tableName).select('*')
      if (error) throw error
      const data = sheetName === 'Users'
        ? (rawSbData || []).filter(r => r.role !== 'config' && !String(r.username || '').startsWith('__cfg_'))
        : (rawSbData || [])
      if (data && rowIndex < data.length) {
        const row = data[rowIndex]
        if (row.id) {
          await supabase.from(tableName).delete().eq('id', row.id)
        } else if (row.nip) {
          await supabase.from(tableName).delete().eq('nip', row.nip)
        } else if (row.username) {
          await supabase.from(tableName).delete().eq('username', row.username)
        } else if (row.tanggal_libur) {
          await supabase.from(tableName).delete().eq('tanggal_libur', row.tanggal_libur)
        }
        // Update local storage cache juga agar sinkron
        const localList = getLocal(tableName, [])
        if (rowIndex >= 0 && rowIndex < localList.length) {
          localList.splice(rowIndex, 1)
          setLocal(tableName, localList)
        }
        return { success: true, message: 'Data berhasil dihapus dari Supabase!' }
      }
    } catch (err) {
      console.warn(`Supabase delete error on ${tableName}, trying local fallback:`, err.message)
    }
  }

  const list = getLocal(tableName, [])
  if (rowIndex >= 0 && rowIndex < list.length) {
    list.splice(rowIndex, 1)
    setLocal(tableName, list)
    return { success: true, message: 'Data berhasil dihapus!' }
  }
  return { success: false, message: 'Baris data tidak ditemukan.' }
}

// ============================================================================
// MODUL REKAPITULASI CUTI BULANAN, TAHUNAN & SISA CUTI AKHIR DESEMBER
// ============================================================================

const NAMA_BULAN_INDONESIA = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
]

/**
 * Mengambil rekapitulasi cuti per bulan dan per tahun
 */
export async function getRekapitulasiCutiBulananDanTahunan({
  tahun = 2026,
  bulan = 'all',
  jenisCuti = 'all',
  statusApproval = 'Disetujui'
} = {}) {
  const adminCheck = assertAdminAccess()
  if (!adminCheck.ok) {
    return {
      totalPegawai: 0,
      pegawaiDenganCuti: 0,
      totalHari: 0,
      totalPengajuan: 0,
      bulanTerbanyak: '-',
      distribusiBulan: [],
      distribusiJenis: [],
      matriksPegawai: [],
      daftarDetail: []
    }
  }

  const targetTahun = parseInt(tahun, 10) || new Date().getFullYear()
  const targetBulan = bulan !== 'all' ? parseInt(bulan, 10) : 'all'

  let listPegawai = []
  let listPengajuan = []

  if (isSupabaseConfigured()) {
    try {
      const { data: pegData } = await supabase
        .from('pegawai')
        .select('*')
        .order('nama_pegawai', { ascending: true })
      if (pegData) listPegawai = pegData

      const { data: cutiData } = await supabase
        .from('pengajuan_cuti')
        .select('*')
        .order('tanggal_pengajuan', { ascending: false })
      if (cutiData) listPengajuan = cutiData
    } catch (e) {
      console.error('Error Supabase Rekap Cuti:', e)
    }
  }

  // Fallback ke Local Storage jika data kosong
  if (listPegawai.length === 0) {
    listPegawai = getLocal('pegawai', INITIAL_PEGAWAI)
  }
  if (listPengajuan.length === 0) {
    listPengajuan = getLocal('pengajuan_cuti', INITIAL_PENGAJUAN)
  }

  // Petakan pegawai
  const mapPegawai = {}
  listPegawai.forEach(p => {
    mapPegawai[cleanNip(p.nip)] = p
  })

  // Normalisasi data cuti
  const cutiNormalized = listPengajuan.map(c => {
    const tglMulai = c.mulai || ''
    const yearMulai = tglMulai ? parseInt(tglMulai.substring(0, 4), 10) : null
    const monthMulai = tglMulai ? parseInt(tglMulai.substring(5, 7), 10) : null
    const peg = mapPegawai[cleanNip(c.nip)]

    return {
      id: c.id_cuti,
      tanggalPengajuan: formatStrDate(c.tanggal_pengajuan),
      nip: cleanNip(c.nip),
      nama: peg?.nama_pegawai || `Pegawai (${c.nip})`,
      jabatan: peg?.jabatan || '-',
      golongan: peg?.golongan || '-',
      jenisKepegawaian: peg?.jenis_kepegawaian || 'PNS',
      mulai: c.mulai,
      sampai: c.sampai,
      lama: parseInt(c.lama_cuti, 10) || 0,
      jenis: c.jenis_cuti || 'Tahunan',
      alasan: c.alasan || '-',
      status: c.status_approval || 'Menunggu',
      noSurat: c.no_surat || '-',
      tahun: yearMulai,
      bulan: monthMulai
    }
  })

  // Filter data sesuai parameter
  const filteredCuti = cutiNormalized.filter(c => {
    if (c.tahun !== targetTahun) return false
    if (statusApproval !== 'all' && c.status.toLowerCase() !== statusApproval.toLowerCase()) return false
    if (targetBulan !== 'all' && c.bulan !== targetBulan) return false
    if (jenisCuti !== 'all' && c.jenis.toLowerCase() !== jenisCuti.toLowerCase()) return false
    return true
  })

  // Hitung Matriks 12 Bulan per Pegawai
  const matriksPegawai = listPegawai.map(p => {
    const cNip = cleanNip(p.nip)
    const months = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    const rincianJenis = { Tahunan: 0, Sakit: 0, AlasanPenting: 0, Melahirkan: 0, Besar: 0, CLTN: 0 }

    const pegCuti = filteredCuti.filter(c => c.nip === cNip)

    pegCuti.forEach(c => {
      if (c.bulan >= 1 && c.bulan <= 12) {
        months[c.bulan - 1] += c.lama
      }
      const jLower = (c.jenis || '').toLowerCase()
      if (jLower.includes('tahunan')) rincianJenis.Tahunan += c.lama
      else if (jLower.includes('sakit')) rincianJenis.Sakit += c.lama
      else if (jLower.includes('penting')) rincianJenis.AlasanPenting += c.lama
      else if (jLower.includes('lahir')) rincianJenis.Melahirkan += c.lama
      else if (jLower.includes('besar')) rincianJenis.Besar += c.lama
      else if (jLower.includes('tanggung') || jLower.includes('cltn')) rincianJenis.CLTN += c.lama
    })

    const totalHari = months.reduce((a, b) => a + b, 0)

    return {
      nip: cNip,
      nama: p.nama_pegawai,
      jabatan: p.jabatan || '-',
      golongan: p.golongan || '-',
      jenisKepegawaian: p.jenis_kepegawaian || 'PNS',
      status: p.status || 'Aktif',
      months,
      totalHari,
      totalPengajuan: pegCuti.length,
      rincianJenis
    }
  })

  // Distribusi 12 Bulan
  const distribusiBulan = NAMA_BULAN_INDONESIA.map((nama, idx) => {
    const blnIdx = idx + 1
    const items = filteredCuti.filter(c => c.bulan === blnIdx)
    const totalHariBln = items.reduce((a, c) => a + c.lama, 0)
    return {
      bulanIndex: blnIdx,
      nama,
      totalHari: totalHariBln,
      totalPengajuan: items.length
    }
  })

  // Distribusi Jenis Cuti
  const jenisList = ['Tahunan', 'Sakit', 'Alasan Penting', 'Melahirkan', 'Besar', 'Diluar Tanggungan']
  const distribusiJenis = jenisList.map(j => {
    const jLower = j.toLowerCase()
    const items = filteredCuti.filter(c => c.jenis.toLowerCase().includes(jLower.replace('diluar tanggungan', 'tanggungan')))
    return {
      jenis: j,
      totalHari: items.reduce((a, c) => a + c.lama, 0),
      totalPengajuan: items.length
    }
  })

  const totalHariSemua = filteredCuti.reduce((a, c) => a + c.lama, 0)
  const pegawaiCutiSet = new Set(filteredCuti.map(c => c.nip))

  // Cari bulan terpadat
  let bulanTerbanyak = '-'
  let maxHariBulan = 0
  distribusiBulan.forEach(b => {
    if (b.totalHari > maxHariBulan) {
      maxHariBulan = b.totalHari
      bulanTerbanyak = `${b.nama} (${b.totalHari} hari)`
    }
  })

  return {
    success: true,
    tahun: targetTahun,
    bulan: targetBulan,
    totalPegawai: listPegawai.length,
    totalPegawaiCuti: pegawaiCutiSet.size,
    totalPengajuan: filteredCuti.length,
    totalHari: totalHariSemua,
    rataRataHari: pegawaiCutiSet.size > 0 ? (totalHariSemua / pegawaiCutiSet.size).toFixed(1) : '0',
    bulanTerbanyak,
    distribusiBulan,
    distribusiJenis,
    matriksPegawai,
    daftarDetail: filteredCuti
  }
}

/**
 * Mengambil rekapitulasi sisa cuti seluruh pegawai per akhir Desember tahun berjalan
 * Sesuai Peraturan BKN No. 24/2017 & Surat Edaran Mahkamah Agung RI
 */
export async function getRekapitulasiSisaCutiDesember({ tahun = 2026 } = {}) {
  const adminCheck = assertAdminAccess()
  if (!adminCheck.ok) {
    return {
      tahun: parseInt(tahun, 10) || new Date().getFullYear(),
      totalPegawai: 0,
      totalPnsCount: 0,
      totalPppkCount: 0,
      totalSisaTahunan: 0,
      pegawaiNolCutiCount: 0,
      data: []
    }
  }

  const targetTahun = parseInt(tahun, 10) || new Date().getFullYear()

  let listPegawai = []
  let listMasterCuti = []
  let listMasaKerja = []

  if (isSupabaseConfigured()) {
    try {
      const { data: pegData } = await supabase.from('pegawai').select('*').order('nama_pegawai', { ascending: true })
      if (pegData) listPegawai = pegData

      const { data: cutiData } = await supabase.from('master_cuti').select('*')
      if (cutiData) listMasterCuti = cutiData

      const { data: mkData } = await supabase.from('masa_kerja').select('*')
      if (mkData) listMasaKerja = mkData
    } catch (e) {
      console.error('Error Supabase Rekap Sisa Cuti:', e)
    }
  }

  // Fallback Local Storage
  if (listPegawai.length === 0) listPegawai = getLocal('pegawai', INITIAL_PEGAWAI)
  if (listMasterCuti.length === 0) listMasterCuti = getLocal('master_cuti', INITIAL_MASTER_CUTI)
  if (listMasaKerja.length === 0) listMasaKerja = getLocal('masa_kerja', INITIAL_MASA_KERJA)

  const mapMasterCuti = {}
  listMasterCuti.forEach(c => {
    mapMasterCuti[cleanNip(c.nip)] = c
  })

  const mapMasaKerja = {}
  listMasaKerja.forEach(m => {
    mapMasaKerja[cleanNip(m.nip)] = m
  })

  const rekapData = listPegawai.map((p, idx) => {
    const cNip = cleanNip(p.nip)
    const mc = mapMasterCuti[cNip] || {}
    const mk = mapMasaKerja[cNip] || {}
    const isPPPK = (p.jenis_kepegawaian || '').toUpperCase() === 'PPPK'

    // Hak Awal
    const hakN = Number(mc.n ?? 12)
    const hakN1 = isPPPK ? Math.min(6, Math.max(0, Number(mc.n_1 ?? 0))) : Number(mc.n_1 ?? 0)
    const hakN2 = isPPPK ? 0 : Number(mc.n_2 ?? 0)
    const totalHakAwal = hakN2 + hakN1 + hakN

    // Diambil
    const diambilN = Number(mc.diambil_n ?? 0)
    const diambilN1 = Number(mc.diambil_n_1 ?? 0)
    const diambilN2 = isPPPK ? 0 : Number(mc.diambil_n_2 ?? 0)
    const totalTahunanDiambil = diambilN2 + diambilN1 + diambilN

    // Sisa per 31 Desember
    const sisaN2 = Math.max(0, hakN2 - diambilN2) // HANGUS per 31 Des
    const sisaN1 = Math.max(0, hakN1 - diambilN1) // PNS: dibawa ke N-2 (maks 6 hr); PPPK: tidak terbawa ke N-2
    const sisaN = Math.max(0, hakN - diambilN)    // PNS & PPPK: dibawa ke N-1 thn depan (maks 6 hari)

    // Ketentuan BKN No. 24 Tahun 2017 (PNS) & PP Nomor 7 Tahun 2022 Pasal 7 ayat (2) (PPPK):
    // Sisa cuti tahunan tahun berjalan (N) yang dapat diakumulasi menjadi sisa tahun berikutnya (N-1) paling banyak 6 hari.
    // Contoh PPPK: sisa 8 hari -> N-1 tahun depan adalah 6 hari; sisa 4 hari -> N-1 tahun depan adalah 4 hari.
    // Untuk PPPK, hak N-2 tidak berlaku sehingga sisa N-1 tahun berjalan tidak diteruskan ke N-2.
    const bawaKeN2Depan = isPPPK ? 0 : Math.min(6, sisaN1)
    const hangusN1 = isPPPK ? sisaN1 : Math.max(0, sisaN1 - 6)
    const bawaKeN1Depan = Math.min(6, sisaN)
    const hangusN = Math.max(0, sisaN - 6)

    const cutiHangus = sisaN2 + hangusN1 + hangusN
    const totalSisaDesember = sisaN2 + sisaN1 + sisaN
    const sisaBisaDibawa = bawaKeN1Depan + bawaKeN2Depan

    // Proyeksi Hak Cuti Tahun Baru (tahun + 1)
    const hakBaruN = 12
    const totalHakProyeksi = hakBaruN + bawaKeN1Depan + bawaKeN2Depan

    // Sisa Cuti Non Tahunan (PPPK hanya Cuti Sakit & Cuti Melahirkan)
    const kuotaSakit = Number(mc.kuota_sakit ?? 14)
    const diambilSakit = Number(mc.diambil_sakit ?? 0)
    const sisaSakit = Math.max(0, kuotaSakit - diambilSakit)

    const kuotaPenting = isPPPK ? 0 : Number(mc.kuota_penting ?? 10)
    const diambilPenting = isPPPK ? 0 : Number(mc.diambil_penting ?? 0)
    const sisaPenting = Math.max(0, kuotaPenting - diambilPenting)

    const kuotaBesar = isPPPK ? 0 : Number(mc.kuota_besar ?? 90)
    const diambilBesar = isPPPK ? 0 : Number(mc.diambil_besar ?? 0)
    const sisaBesar = Math.max(0, kuotaBesar - diambilBesar)

    const kuotaMelahirkan = Number(mc.kuota_melahirkan ?? 90)
    const diambilMelahirkan = Number(mc.diambil_melahirkan ?? 0)
    const sisaMelahirkan = Math.max(0, kuotaMelahirkan - diambilMelahirkan)

    const kuotaCLTN = isPPPK ? 0 : Number(mc.kuota_cltn ?? 1096)
    const diambilCLTN = isPPPK ? 0 : Number(mc.diambil_cltn ?? 0)
    const sisaCLTN = Math.max(0, kuotaCLTN - diambilCLTN)

    // Status & Catatan Kepegawaian
    let statusKategori = 'aman'
    let catatan = ''

    if (isPPPK) {
      if (totalSisaDesember === 0) {
        statusKategori = 'habis'
        catatan = '✅ PPPK: Kuota cuti tahunan telah habis terpakai'
      } else if (cutiHangus > 0) {
        statusKategori = 'hangus'
        if (hangusN1 > 0 && hangusN > 0) {
          catatan = `⚠️ PPPK: ${hangusN1} hr N-1 & ${hangusN} hr sisa N (>6) hangus; diakui ${bawaKeN1Depan} hr ke N-1 ${targetTahun + 1} (PP 7/2022)`
        } else if (hangusN > 0) {
          catatan = `⚠️ PPPK: Sisa ${sisaN} hr → diakui ${bawaKeN1Depan} hr sbg N-1 tahun ${targetTahun + 1} (${hangusN} hr >6 hangus, PP 7/2022)`
        } else {
          catatan = `⚠️ PPPK: ${hangusN1} hr sisa N-1 hangus; ${bawaKeN1Depan} hr sisa N diakui ke N-1 ${targetTahun + 1}`
        }
      } else if (totalTahunanDiambil === 0) {
        statusKategori = 'nol_cuti'
        catatan = `ℹ️ PPPK: Belum cuti; ${bawaKeN1Depan} hr diakui sbg N-1 tahun ${targetTahun + 1} (PP 7/2022 Pasal 7 ayat 2)`
      } else {
        statusKategori = 'aman'
        catatan = `✅ PPPK: Sisa ${bawaKeN1Depan} hr diakui sbg N-1 tahun ${targetTahun + 1} (PP 7/2022 Pasal 7 ayat 2)`
      }
    } else if (totalSisaDesember === 0) {
      statusKategori = 'habis'
      catatan = '✅ Kuota cuti tahunan telah habis terpakai'
    } else if (cutiHangus > 0) {
      statusKategori = 'hangus'
      const hangusLampau = sisaN2 + hangusN1
      if (hangusLampau > 0 && hangusN > 0) {
        catatan = `⚠️ ${hangusLampau} hr lampau & ${hangusN} hr sisa N (>6) hangus; diakui ${sisaBisaDibawa} hr ke ${targetTahun + 1}`
      } else if (hangusN > 0) {
        catatan = `⚠️ Sisa ${sisaN} hr → diakui ${bawaKeN1Depan} hr sbg N-1 tahun ${targetTahun + 1} (${hangusN} hr >6 hangus)`
      } else {
        catatan = `⚠️ ${hangusLampau} hari hak cuti lampau hangus per 31 Des`
      }
    } else if (totalTahunanDiambil === 0) {
      statusKategori = 'nol_cuti'
      catatan = 'ℹ️ Belum mengambil cuti tahunan sama sekali'
    } else {
      statusKategori = 'aman'
      catatan = `✅ Sisa ${sisaBisaDibawa} hari diakui & dialihkan ke tahun ${targetTahun + 1}`
    }

    return {
      no: idx + 1,
      nip: cNip,
      nama: p.nama_pegawai,
      jabatan: p.jabatan || '-',
      golongan: p.golongan || '-',
      unitKerja: p.unit_kerja || getAppSettingsSync().namaInstansi,
      jenisKepegawaian: p.jenis_kepegawaian || 'PNS',
      statusPegawai: p.status || 'Aktif',
      masaKerjaTahun: mk.masa_kerja_tahun || 0,
      masaKerjaBulan: mk.masa_kerja_bulan || 0,
      // Hak Awal
      hakN2,
      hakN1,
      hakN,
      totalHakAwal,
      // Diambil
      diambilN2,
      diambilN1,
      diambilN,
      totalTahunanDiambil,
      // Sisa 31 Des
      sisaN2,
      sisaN1,
      sisaN,
      totalSisaDesember,
      hangusN,
      hangusN1,
      cutiHangus,
      sisaBisaDibawa,
      // Proyeksi
      proyeksiTahunDepan: {
        tahun: targetTahun + 1,
        hakBaruN,
        carryN1: bawaKeN1Depan,
        carryN2: bawaKeN2Depan,
        totalHakProyeksi
      },
      // Cuti Lainnya
      sisaSakit,
      sisaPenting,
      sisaBesar,
      sisaMelahirkan,
      sisaCLTN,
      // Status
      statusKategori,
      catatan
    }
  })

  const totalHakSemua = rekapData.reduce((a, b) => a + b.totalHakAwal, 0)
  const totalDiambilSemua = rekapData.reduce((a, b) => a + b.totalTahunanDiambil, 0)
  const totalSisaSemua = rekapData.reduce((a, b) => a + b.totalSisaDesember, 0)
  const totalHangusSemua = rekapData.reduce((a, b) => a + b.cutiHangus, 0)
  const totalDibawaSemua = rekapData.reduce((a, b) => a + b.sisaBisaDibawa, 0)
  const totalProyeksiSemua = rekapData.reduce((a, b) => a + b.proyeksiTahunDepan.totalHakProyeksi, 0)
  const pegawaiDenganCutiHangus = rekapData.filter(d => d.cutiHangus > 0)
  const pegawaiNolCuti = rekapData.filter(d => d.totalTahunanDiambil === 0)

  return {
    success: true,
    tahun: targetTahun,
    tanggalAcuan: `31 Desember ${targetTahun}`,
    totalPegawai: rekapData.length,
    totalHakSemua,
    totalDiambilSemua,
    totalSisaSemua,
    totalHangusSemua,
    totalDibawaSemua,
    totalProyeksiSemua,
    pegawaiDenganCutiHangusCount: pegawaiDenganCutiHangus.length,
    pegawaiNolCutiCount: pegawaiNolCuti.length,
    data: rekapData
  }
}

// ============================================================================
// SINKRONISASI DATABASE DARI GOOGLE SPREADSHEETS KE SUPABASE
// ============================================================================
const SPREADSHEET_ID = (
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SPREADSHEET_ID) ||
  (typeof process !== 'undefined' && process.env?.VITE_SPREADSHEET_ID) ||
  ''
).trim()

function parseCSV(text) {
  const lines = text.trim().split(/\r?\n/)
  const result = []
  for (const line of lines) {
    const row = []
    let insideQuote = false
    let entry = ''
    for (let i = 0; i < line.length; i++) {
      const char = line[i]
      if (char === '"') {
        if (insideQuote && line[i + 1] === '"') {
          entry += '"'
          i++
        } else {
          insideQuote = !insideQuote
        }
      } else if (char === ',' && !insideQuote) {
        row.push(entry)
        entry = ''
      } else {
        entry += char
      }
    }
    row.push(entry)
    result.push(row)
  }
  return result
}

export async function syncMasterCutiFromSpreadsheet() {
  if (!SPREADSHEET_ID) {
    return {
      success: false,
      count: 0,
      message: 'Sinkronisasi Google Spreadsheet tidak diaktifkan (VITE_SPREADSHEET_ID belum disetel pada .env).'
    }
  }
  const url = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?tqx=out:csv&sheet=Master_Cuti`
  try {
    const res = await fetch(url)
    if (!res.ok) throw new Error('Gagal menghubungi Google Spreadsheet sheet Master_Cuti.')
    const csvText = await res.text()
    if (!csvText || csvText.includes('<!DOCTYPE html>')) {
      throw new Error('Sheet Master_Cuti tidak ditemukan di Spreadsheet.')
    }

    const rows = parseCSV(csvText)
    if (rows.length < 2) return { success: true, count: 0, message: 'Sheet Master_Cuti kosong.' }

    const parseNum = (v, def = 0) => {
      if (v === undefined || v === null || String(v).trim() === '') return def
      const n = parseInt(String(v).trim(), 10)
      return isNaN(n) ? def : n
    }

    const mapped = []
    for (let i = 1; i < rows.length; i++) {
      const r = rows[i]
      const nip = cleanNip(r[0])
      if (!nip || nip.length < 5) continue

      // Cek apakah pegawai PPPK (NIP digit ke 13-14 adalah 21)
      const isPPPK = nip.length >= 14 && nip.substring(12, 14) === '21'

      mapped.push({
        nip: nip,
        nama_pegawai: r[1] || '',
        n: parseNum(r[2], 12),
        n_1: isPPPK ? Math.min(6, Math.max(0, parseNum(r[3], 0))) : parseNum(r[3], 0),
        n_2: isPPPK ? 0 : parseNum(r[4], 0),
        kuota_besar: isPPPK ? 0 : parseNum(r[5], 90),
        kuota_sakit: parseNum(r[6], 14),
        kuota_melahirkan: parseNum(r[7], 90),
        kuota_penting: isPPPK ? 0 : parseNum(r[8], 10),
        kuota_cltn: isPPPK ? 0 : parseNum(r[9], 1096),
        diambil_n: parseNum(r[10], 0),
        diambil_n_1: parseNum(r[11], 0),
        diambil_n_2: isPPPK ? 0 : parseNum(r[12], 0),
        diambil_besar: isPPPK ? 0 : parseNum(r[13], 0),
        diambil_sakit: parseNum(r[14], 0),
        diambil_melahirkan: parseNum(r[15], 0),
        diambil_penting: isPPPK ? 0 : parseNum(r[16], 0),
        diambil_cltn: isPPPK ? 0 : parseNum(r[17], 0),
        updated_at: new Date().toISOString()
      })
    }

    if (isSupabaseConfigured()) {
      const { error } = await supabase.from('master_cuti').upsert(mapped, { onConflict: 'nip' })
      if (error) throw error
    }

    // Selalu perbarui cache local storage
    const existing = getLocal('master_cuti', [])
    const mapExisting = new Map(existing.map(e => [cleanNip(e.nip), e]))
    mapped.forEach(m => mapExisting.set(cleanNip(m.nip), m))
    setLocal('master_cuti', Array.from(mapExisting.values()))

    return {
      success: true,
      count: mapped.length,
      message: `${mapped.length} data kuota cuti berhasil disinkronkan.`
    }
  } catch (err) {
    console.error('syncMasterCuti error:', err)
    return { success: false, message: `Gagal sinkron Master_Cuti: ${err.message}` }
  }
}

export async function syncPengajuanFromSpreadsheet() {
  if (!SPREADSHEET_ID) {
    return {
      success: false,
      count: 0,
      message: 'Sinkronisasi Google Spreadsheet tidak diaktifkan (VITE_SPREADSHEET_ID belum disetel pada .env).'
    }
  }
  const url = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?tqx=out:csv&sheet=Pengajuan_Cuti`

  try {
    const res = await fetch(url)
    if (!res.ok) {
      return { success: false, message: 'Gagal menghubungi Google Spreadsheet.' }
    }
    const csvText = await res.text()
    if (!csvText || csvText.includes('<!DOCTYPE html>')) {
      return { success: false, message: 'Sheet Pengajuan_Cuti tidak ditemukan di Spreadsheet.' }
    }

    const lines = csvText.trim().split(/\r?\n/)
    if (lines.length < 2) {
      return { success: true, count: 0, message: 'Tidak ada baris data dalam sheet Pengajuan_Cuti.' }
    }

    const rows = parseCSV(csvText)
    const headers = rows[0].map(h => h.trim())
    const cleanDate = (str) => {
      if (!str) return null
      const s = str.trim()
      if (s === '' || s.toLowerCase() === 'null') return null
      if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s
      const m = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/)
      if (m) {
        return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`
      }
      return null
    }

    const mapped = []
    for (let i = 1; i < rows.length; i++) {
      const r = rows[i]
      const raw = {}
      headers.forEach((h, idx) => { raw[h] = r[idx] !== undefined ? r[idx].trim() : '' })
      const idCuti = raw['ID_Cuti'] || raw['id_cuti']
      if (!idCuti) continue

      mapped.push({
        id_cuti: idCuti,
        tanggal_pengajuan: cleanDate(raw['Tanggal_Pengajuan']) || new Date().toISOString().split('T')[0],
        nip: (raw['NIP'] || '').replace(/\D/g, ''),
        mulai: cleanDate(raw['Mulai']),
        sampai: cleanDate(raw['Sampai']),
        lama_cuti: parseInt(raw['Lama_Cuti'] || '1', 10) || 1,
        jenis_cuti: raw['Jenis_Cuti'] || 'Tahunan',
        alasan: raw['Alasan'] || '-',
        alamat_cuti: raw['Alamat_Cuti'] || '-',
        formulir: raw['Formulir'] || 'PNS',
        lampiran_file: raw['Lampiran_File'] || '',
        status_approval: raw['Status_Approval'] || 'Disetujui',
        tgl_approval: cleanDate(raw['Tgl_Approval']),
        catatan_approval: raw['Catatan_Approval'] || '',
        no_hp: raw['No_HP'] || '',
        nama_atasan: raw['Nama_Atasan'] || '',
        nip_atasan: (raw['NIP_Atasan'] || '').replace(/\D/g, ''),
        tanggal_disetujui_atasan: cleanDate(raw['Tanggal_Disetujui_Atasan']),
        nama_pemberi_cuti: raw['Nama_Pemberi_Cuti'] || '',
        nip_pemberi_cuti: (raw['NIP_Pemberi_Cuti'] || '').replace(/\D/g, ''),
        tanggal_disetujui_pemberi_cuti: cleanDate(raw['Tanggal_Disetujui_Pemberi_Cuti']),
        no_surat: raw['No_Surat'] || ''
      })
    }

    if (isSupabaseConfigured()) {
      let successCount = 0
      for (const item of mapped) {
        const { error } = await supabase
          .from('pengajuan_cuti')
          .upsert(item, { onConflict: 'id_cuti' })
        if (!error) successCount++
      }
      return {
        success: true,
        count: successCount,
        message: `${successCount} data pengajuan cuti berhasil disinkronkan ke Supabase Cloud!`
      }
    } else {
      const existing = getLocal('pengajuan_cuti', [])
      const mapExisting = new Map(existing.map(e => [e.id_cuti, e]))
      mapped.forEach(m => mapExisting.set(m.id_cuti, m))
      setLocal('pengajuan_cuti', Array.from(mapExisting.values()))
      return {
        success: true,
        count: mapped.length,
        message: `${mapped.length} data pengajuan cuti berhasil disinkronkan ke Local Database.`
      }
    }
  } catch (err) {
    return { success: false, message: `Gagal sinkronisasi data pengajuan: ${err.message}` }
  }
}

export async function syncDatabaseFromCloud() {
  const adminCheck = assertAdminAccess()
  if (!adminCheck.ok) return { success: false, message: adminCheck.message }

  if (!isSupabaseConfigured()) {
    const pegawaiList = getLocal('pegawai', INITIAL_PEGAWAI)
    const pengajuanList = getLocal('pengajuan_cuti', INITIAL_PENGAJUAN)
    return {
      success: true,
      message: DEMO_ACTIVE
        ? `Mode Demo aktif: ${pegawaiList.length} pegawai dan ${pengajuanList.length} pengajuan cuti simulasi dimuat ulang.`
        : `Database lokal dimuat ulang (${pegawaiList.length} pegawai, ${pengajuanList.length} pengajuan cuti).`
    }
  }

  try {
    const [pegRes, cutiRes, pengajuanRes, liburRes, notifRes, izinRes] = await Promise.all([
      supabase.from('pegawai').select('*').order('nama_pegawai', { ascending: true }),
      supabase.from('master_cuti').select('*').order('nip', { ascending: true }),
      supabase.from('pengajuan_cuti').select('*').order('tanggal_pengajuan', { ascending: false }),
      supabase.from('master_libur').select('*').order('tanggal_libur', { ascending: true }),
      supabase.from('penerima_notifikasi').select('*').order('id', { ascending: true }),
      supabase.from('izin_keluar').select('*').order('tanggal_izin', { ascending: false })
    ])

    if (pegRes.error) throw pegRes.error
    if (cutiRes.error) throw cutiRes.error
    if (pengajuanRes.error) throw pengajuanRes.error

    if (Array.isArray(pegRes.data)) setLocal('pegawai', pegRes.data)
    if (Array.isArray(cutiRes.data)) setLocal('master_cuti', cutiRes.data)
    if (Array.isArray(pengajuanRes.data)) setLocal('pengajuan_cuti', pengajuanRes.data)
    if (!liburRes.error && Array.isArray(liburRes.data)) setLocal('master_libur', liburRes.data)
    if (!notifRes.error && Array.isArray(notifRes.data)) setLocal('penerima_notifikasi', notifRes.data)
    if (!izinRes.error && Array.isArray(izinRes.data)) setLocal('izin_keluar', izinRes.data)

    await getAppSettings()

    return {
      success: true,
      message: `Sinkronisasi Supabase Cloud berhasil: ${pegRes.data?.length || 0} Pegawai, ${cutiRes.data?.length || 0} Kuota Cuti, dan ${pengajuanRes.data?.length || 0} Pengajuan Cuti diperbarui.`
    }
  } catch (err) {
    return {
      success: false,
      message: `Gagal menyinkronkan dari Supabase Cloud: ${err.message}`
    }
  }
}

// ============================================================================
// MODUL KENAIKAN GAJI BERKALA (KGB) PNS
// Dasar Hukum: PP No. 7 Tahun 1977 jo. PP No. 5 Tahun 2024
// Rumus: Kenaikan KGB setiap 2 tahun sekali dari tanggal KGB sebelumnya
// Format Database: Standar Indonesia DD-MM-YYYY
// ============================================================================

/**
 * Menghitung tanggal KGB berikutnya: tepat 2 tahun setelah tanggal KGB terakhir.
 * Menangani tahun kabisat (29 Feb -> 28 Feb pada tahun non-kabisat).
 * @param {string|Date} tglKgbTerakhir format 'DD-MM-YYYY' atau 'YYYY-MM-DD'
 * @returns {string|null} format 'DD-MM-YYYY'
 */
export function hitungKGBBerikutnya(tglKgbTerakhir) {
  if (!tglKgbTerakhir) return null
  const str = String(tglKgbTerakhir).trim()

  // 1. Format Indonesia DD-MM-YYYY (Contoh: 01-03-2026 -> 01-03-2028)
  const dmyMatch = str.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/)
  if (dmyMatch) {
    let day = parseInt(dmyMatch[1], 10)
    const month = parseInt(dmyMatch[2], 10)
    const year = parseInt(dmyMatch[3], 10)
    const nextYear = year + 2

    // Antisipasi lompatan tahun kabisat (29 Feb -> 28 Feb jika tahun berikutnya bukan tahun kabisat)
    if (day === 29 && month === 2) {
      const isLeap = (nextYear % 4 === 0 && nextYear % 100 !== 0) || (nextYear % 400 === 0)
      if (!isLeap) day = 28
    }

    const dd = String(day).padStart(2, '0')
    const mm = String(month).padStart(2, '0')
    return `${dd}-${mm}-${nextYear}`
  }

  // 2. Format ISO YYYY-MM-DD (Contoh: 2026-03-01 -> 01-03-2028)
  const ymdMatch = str.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/)
  if (ymdMatch) {
    const year = parseInt(ymdMatch[1], 10)
    const month = parseInt(ymdMatch[2], 10)
    let day = parseInt(ymdMatch[3], 10)
    const nextYear = year + 2

    if (day === 29 && month === 2) {
      const isLeap = (nextYear % 4 === 0 && nextYear % 100 !== 0) || (nextYear % 400 === 0)
      if (!isLeap) day = 28
    }

    const dd = String(day).padStart(2, '0')
    const mm = String(month).padStart(2, '0')
    return `${dd}-${mm}-${nextYear}`
  }

  // 3. Fallback jika objek Date
  const d = parseDate(tglKgbTerakhir)
  if (!d) return null

  const targetYear = d.getFullYear() + 2
  const month = d.getMonth()
  let day = d.getDate()
  if (day === 29 && month === 1) {
    const isLeap = (targetYear % 4 === 0 && targetYear % 100 !== 0) || (targetYear % 400 === 0)
    if (!isLeap) day = 28
  }

  const dd = String(day).padStart(2, '0')
  const mm = String(month + 1).padStart(2, '0')
  return `${dd}-${mm}-${targetYear}`
}

/**
 * Menghitung status jatuh tempo KGB berdasarkan tanggal KGB berikutnya.
 * @param {string} tglKgbBerikutnya format 'DD-MM-YYYY' atau 'YYYY-MM-DD'
 * @returns {object} status, label, sisaHari, sisaBulan, color, badgeClass
 */
export function hitungStatusKGB(tglKgbBerikutnya) {
  const target = parseDate(tglKgbBerikutnya)
  if (!target) {
    return {
      status: 'unknown',
      label: 'Belum Ada Data',
      sisaHari: 0,
      sisaBulan: 0,
      color: 'gray',
      badgeClass: 'bg-gray-100 text-gray-700 border-gray-200'
    }
  }

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  target.setHours(0, 0, 0, 0)

  const diffTime = target.getTime() - today.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  const diffMonths = Math.round(diffDays / 30)

  if (diffDays <= 0) {
    return {
      status: 'jatuh_tempo',
      label: 'Waktunya KGB (Jatuh Tempo)',
      sisaHari: diffDays,
      sisaBulan: diffMonths,
      color: 'red',
      badgeClass: 'bg-red-100 text-red-700 border-red-200'
    }
  } else if (diffDays <= 90) {
    return {
      status: 'segera',
      label: `Segera (${diffDays} hari lagi)`,
      sisaHari: diffDays,
      sisaBulan: diffMonths,
      color: 'amber',
      badgeClass: 'bg-amber-100 text-amber-700 border-amber-200'
    }
  } else {
    return {
      status: 'belum_waktunya',
      label: `Belum Waktunya (${diffDays} hari lagi)`,
      sisaHari: diffDays,
      sisaBulan: diffMonths,
      color: 'emerald',
      badgeClass: 'bg-emerald-100 text-emerald-700 border-emerald-200'
    }
  }
}

/**
 * Mengambil seluruh daftar KGB pegawai PNS.
 * Fallback otomatis ke localStorage jika tabel Supabase belum dibuat.
 */
export async function getDaftarKGB() {
  const sess = getSessionUserSync()
  if (sess && sess.role !== 'admin') {
    const own = await getKGBPegawai(sess.username)
    return own ? [own] : []
  }

  let list = []
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('master_kgb')
        .select('*')
        .order('nip', { ascending: true })

      if (!error && data && data.length > 0) {
        list = data
      } else {
        list = getLocal('master_kgb', INITIAL_MASTER_KGB)
      }
    } catch (e) {
      list = getLocal('master_kgb', INITIAL_MASTER_KGB)
    }
  } else {
    list = getLocal('master_kgb', INITIAL_MASTER_KGB)
  }

  return list.map(item => {
    const tglTerakhir = formatStrDate(item.tgl_kgb_terakhir)
    const nextDate = hitungKGBBerikutnya(tglTerakhir) || (item.tgl_kgb_berikutnya ? formatStrDate(item.tgl_kgb_berikutnya) : '-')
    const status = hitungStatusKGB(nextDate)
    return {
      ...item,
      tgl_kgb_terakhir: tglTerakhir,
      tgl_kgb_berikutnya: nextDate,
      status_kgb: status
    }
  })
}

/**
 * Mengambil data KGB satu pegawai berdasarkan NIP.
 * @param {string} nip
 */
export async function getKGBPegawai(nip) {
  if (!nip) return null
  const clean = cleanNip(nip)
  const sess = getSessionUserSync()
  if (sess && sess.role !== 'admin' && clean !== cleanNip(sess.username)) {
    return null
  }

  let row = null
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('master_kgb')
        .select('*')
        .eq('nip', clean)
        .maybeSingle()
      if (!error && data) row = data
    } catch {}
  }
  if (!row) {
    const localList = getLocal('master_kgb', INITIAL_MASTER_KGB)
    row = localList.find(item => cleanNip(item.nip) === clean) || null
  }
  if (!row) return null

  const tglTerakhir = formatStrDate(row.tgl_kgb_terakhir)
  const nextDate = hitungKGBBerikutnya(tglTerakhir) || (row.tgl_kgb_berikutnya ? formatStrDate(row.tgl_kgb_berikutnya) : '-')
  const status = hitungStatusKGB(nextDate)
  return {
    ...row,
    tgl_kgb_terakhir: tglTerakhir,
    tgl_kgb_berikutnya: nextDate,
    status_kgb: status
  }
}

/**
 * Menyimpan / memperbarui data KGB pegawai.
 * @param {object} data
 */
export async function saveDataKGB(data) {
  const adminCheck = assertAdminAccess()
  if (!adminCheck.ok) return { success: false, message: adminCheck.message }
  const tglTerakhirIndo = formatStrDate(data.tgl_kgb_terakhir)
  const tglBerikutnyaIndo = data.tgl_kgb_berikutnya
    ? formatStrDate(data.tgl_kgb_berikutnya)
    : hitungKGBBerikutnya(tglTerakhirIndo)

  const item = {
    nip: cleanNip(data.nip),
    nama_pegawai: data.nama_pegawai || '',
    jabatan: data.jabatan || '',
    golongan: data.golongan || '-',
    tgl_kgb_terakhir: tglTerakhirIndo,
    tgl_kgb_berikutnya: tglBerikutnyaIndo,
    no_sk_terakhir: data.no_sk_terakhir || '-',
    keterangan: data.keterangan || 'KGB PNS berkala 2 tahun sekali',
    updated_at: new Date().toISOString()
  }

  let savedToSupabase = false
  if (isSupabaseConfigured()) {
    try {
      let res = await supabase.from('master_kgb').upsert(item, { onConflict: 'nip' })
      if (res.error && res.error.message && res.error.message.includes('tgl_kgb_berikutnya')) {
        // Jika kolom tgl_kgb_berikutnya belum ada di Supabase, fallback simpan tanpa kolom tsb
        const fallbackItem = { ...item }
        delete fallbackItem.tgl_kgb_berikutnya
        const res2 = await supabase.from('master_kgb').upsert(fallbackItem, { onConflict: 'nip' })
        if (!res2.error) savedToSupabase = true
      } else if (!res.error) {
        savedToSupabase = true
      }
    } catch (e) {
      console.warn('Supabase master_kgb save exception:', e)
    }
  }

  const list = getLocal('master_kgb', INITIAL_MASTER_KGB)
  const idx = list.findIndex(r => cleanNip(r.nip) === item.nip)
  if (idx >= 0) {
    list[idx] = { ...list[idx], ...item }
  } else {
    list.push(item)
  }
  setLocal('master_kgb', list)

  return {
    success: true,
    message: savedToSupabase
      ? 'Data KGB berhasil disimpan ke Supabase Cloud (format DD-MM-YYYY)!'
      : 'Data KGB berhasil disimpan ke database lokal!'
  }
}

// ============================================================================
// MODUL IZIN KELUAR KANTOR (HAKIM & ASN)
// Dengan alur pengajuan -> approval Admin -> cetak surat sesuai lampiran resmi
// ============================================================================
export const IZIN_KELUAR_SCHEMA_SQL = `CREATE TABLE IF NOT EXISTS public.izin_keluar (
    id_izin VARCHAR(50) PRIMARY KEY,
    kategori VARCHAR(20) NOT NULL CHECK (kategori IN ('Hakim', 'ASN')),
    tanggal_izin DATE NOT NULL DEFAULT CURRENT_DATE,
    nip VARCHAR(30) REFERENCES public.pegawai(nip) ON UPDATE CASCADE ON DELETE CASCADE,
    nama_pegawai VARCHAR(255) NOT NULL,
    jabatan VARCHAR(255) DEFAULT '-',
    golongan VARCHAR(100) DEFAULT '-',
    unit_kerja VARCHAR(255) DEFAULT 'Pengadilan Agama',
    jenis_kepegawaian VARCHAR(30) DEFAULT 'PNS',
    jam_keluar VARCHAR(10) NOT NULL,
    jam_kembali VARCHAR(10) NOT NULL,
    jenis_keperluan VARCHAR(100) DEFAULT 'Kepentingan Pribadi',
    keperluan TEXT NOT NULL,
    tujuan_lokasi VARCHAR(255) DEFAULT '-',
    no_hp VARCHAR(30) DEFAULT '',
    nama_pejabat VARCHAR(255) NOT NULL,
    nip_pejabat VARCHAR(30) DEFAULT '',
    jabatan_pejabat VARCHAR(255) DEFAULT 'Pejabat Pemberi Izin',
    status_approval VARCHAR(50) DEFAULT 'Menunggu',
    tgl_approval DATE,
    catatan_approval TEXT DEFAULT '',
    no_surat VARCHAR(100) DEFAULT '',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.izin_keluar ADD COLUMN IF NOT EXISTS status_approval VARCHAR(50) DEFAULT 'Menunggu';
ALTER TABLE public.izin_keluar ADD COLUMN IF NOT EXISTS tgl_approval DATE;
ALTER TABLE public.izin_keluar ADD COLUMN IF NOT EXISTS catatan_approval TEXT DEFAULT '';
ALTER TABLE public.izin_keluar ADD COLUMN IF NOT EXISTS no_surat VARCHAR(100) DEFAULT '';
CREATE INDEX IF NOT EXISTS idx_izin_keluar_nip ON public.izin_keluar(nip);
CREATE INDEX IF NOT EXISTS idx_izin_keluar_kategori ON public.izin_keluar(kategori);
CREATE INDEX IF NOT EXISTS idx_izin_keluar_status ON public.izin_keluar(status_approval);
CREATE INDEX IF NOT EXISTS idx_izin_keluar_tgl ON public.izin_keluar(tanggal_izin DESC);
ALTER TABLE public.izin_keluar ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.izin_keluar TO anon, authenticated;
DROP POLICY IF EXISTS "KlikCuti RLS Policy izin_keluar" ON public.izin_keluar;
CREATE POLICY "KlikCuti RLS Policy izin_keluar" ON public.izin_keluar FOR ALL USING (true) WITH CHECK (true);`

function isMissingIzinKeluarTableError(err) {
  if (!err) return false
  const code = String(err.code || '').toUpperCase()
  const msg = String(err.message || '').toLowerCase()
  return (
    code === '42P01' ||
    code === 'PGRST205' ||
    msg.includes('could not find the table') ||
    (msg.includes('izin_keluar') && msg.includes('does not exist')) ||
    msg.includes('schema cache')
  )
}

function normalizeWaPhone(rawPhone) {
  const cleanWa = String(rawPhone || '').replace(/\D/g, '')
  if (!cleanWa) return ''
  return cleanWa.startsWith('0')
    ? '62' + cleanWa.slice(1)
    : (cleanWa.startsWith('8') ? '62' + cleanWa : cleanWa)
}

function formatIzinKeluarRow(r) {
  if (!r) return null
  return {
    id: r.id_izin,
    id_izin: r.id_izin,
    kategori: r.kategori === 'Hakim' ? 'Hakim' : 'ASN',
    tanggalIzin: toInputDate(r.tanggal_izin) || String(r.tanggal_izin || ''),
    tanggalDisplay: formatStrDate(r.tanggal_izin),
    nip: cleanNip(r.nip || ''),
    nama: r.nama_pegawai || '-',
    jabatan: r.jabatan || '-',
    golongan: r.golongan || '-',
    unit: r.unit_kerja || getAppSettingsSync().namaInstansi,
    jenisKepegawaian: r.jenis_kepegawaian || 'PNS',
    jamKeluar: String(r.jam_keluar || '').slice(0, 5),
    jamKembali: String(r.jam_kembali || '').slice(0, 5),
    jenisKeperluan: r.jenis_keperluan || 'Kepentingan Pribadi',
    keperluan: r.keperluan || '-',
    tujuanLokasi: r.tujuan_lokasi || '-',
    noHp: r.no_hp || '',
    namaPejabat: r.nama_pejabat || '-',
    nipPejabat: cleanNip(r.nip_pejabat || ''),
    jabatanPejabat: r.jabatan_pejabat || 'Pejabat Pemberi Izin',
    statusApproval: r.status_approval || 'Menunggu',
    tglApproval: r.tgl_approval ? toInputDate(r.tgl_approval) : '',
    tglApprovalDisplay: r.tgl_approval ? formatStrDate(r.tgl_approval) : '',
    catatanApproval: r.catatan_approval || '',
    noSurat: r.no_surat || '',
    createdAt: r.created_at || ''
  }
}

export async function getIzinKeluarList(kategori = '', nipFilter = '') {
  const sess = getSessionUserSync()
  const isAdmin = sess?.role === 'admin'
  const effectiveNip = isAdmin ? cleanNip(nipFilter || '') : cleanNip(sess?.username || '')
  const cleanKategori = kategori === 'Hakim' || kategori === 'ASN' ? kategori : ''

  let rows = []
  let needsTableSetup = false
  let source = isSupabaseConfigured() ? 'supabase' : (DEMO_ACTIVE ? 'demo' : 'local')

  if (isSupabaseConfigured()) {
    try {
      let query = supabase
        .from('izin_keluar')
        .select('*')
        .order('tanggal_izin', { ascending: false })
        .order('created_at', { ascending: false })

      if (cleanKategori) query = query.eq('kategori', cleanKategori)
      if (effectiveNip) query = query.eq('nip', effectiveNip)

      const { data, error } = await query
      if (error) {
        if (isMissingIzinKeluarTableError(error)) {
          needsTableSetup = true
          source = 'local_fallback'
          rows = getLocal('izin_keluar', INITIAL_IZIN_KELUAR)
        } else {
          throw error
        }
      } else {
        rows = Array.isArray(data) ? data : []
      }
    } catch (err) {
      console.warn('getIzinKeluarList fallback local:', err)
      source = 'local_fallback'
      rows = getLocal('izin_keluar', INITIAL_IZIN_KELUAR)
    }
  } else {
    rows = getLocal('izin_keluar', INITIAL_IZIN_KELUAR)
  }

  const filtered = rows
    .filter(r => {
      if (cleanKategori && r.kategori !== cleanKategori) return false
      if (effectiveNip && cleanNip(r.nip) !== effectiveNip) return false
      return true
    })
    .sort((a, b) => {
      const da = String(b.tanggal_izin || '').localeCompare(String(a.tanggal_izin || ''))
      if (da !== 0) return da
      return String(b.created_at || b.id_izin || '').localeCompare(String(a.created_at || a.id_izin || ''))
    })
    .map(formatIzinKeluarRow)
    .filter(Boolean)

  return {
    items: filtered,
    needsTableSetup,
    source
  }
}

/**
 * Menyelesaikan daftar penerima notifikasi pengajuan Izin Keluar sesuai Pengaturan Notifikasi WA
 * (dengan fallback ke Pejabat Pemberi Izin + Admin/Kepegawaian jika pengaturan khusus Izin Keluar belum diisi).
 */
export async function resolveIzinKeluarPengajuanRecipients({
  kategori = 'Hakim',
  namaPejabat = '',
  nipPejabat = '',
  jabatanPejabat = '',
  jenisKepegawaian = 'PNS'
} = {}) {
  const cleanKat = kategori === 'Hakim' ? 'Hakim' : 'ASN'
  const cleanNipPej = cleanNip(nipPejabat || '')
  const cleanNamaPej = String(namaPejabat || '').trim()
  const cleanJabPej = String(
    jabatanPejabat || (cleanKat === 'Hakim' ? 'Ketua Pengadilan Agama' : 'Atasan Langsung')
  ).trim()

  const ikConfigured = await getKontakPenerimaIzinKeluar(cleanKat, 'pengajuan')

  if (ikConfigured.configured) {
    return {
      configured: true,
      penerimaWa: dedupeKontakByNoHp(ikConfigured.contacts),
      waPejabat: null,
      waAdmins: ikConfigured.contacts
    }
  }

  let noWaPejabat = ''
  if (cleanNipPej || cleanNamaPej) {
    if (isSupabaseConfigured()) {
      try {
        let pegPejabat = null
        if (cleanNipPej) {
          const { data } = await supabase
            .from('pegawai')
            .select('no_wa')
            .eq('nip', cleanNipPej)
            .maybeSingle()
          pegPejabat = data
        } else if (cleanNamaPej) {
          const { data } = await supabase
            .from('pegawai')
            .select('no_wa')
            .ilike('nama_pegawai', cleanNamaPej)
            .maybeSingle()
          pegPejabat = data
        }
        if (pegPejabat?.no_wa) {
          noWaPejabat = normalizeWaPhone(pegPejabat.no_wa)
        }
      } catch (e) {
        console.warn('Lookup no_wa pejabat izin keluar gagal:', e)
      }
    } else {
      const localPegs = getLocal('pegawai', INITIAL_PEGAWAI)
      const foundPeg = localPegs.find(
        p =>
          (cleanNipPej && cleanNip(p.nip) === cleanNipPej) ||
          String(p.nama_pegawai || '').toLowerCase() === cleanNamaPej.toLowerCase()
      )
      if (foundPeg?.no_wa) {
        noWaPejabat = normalizeWaPhone(foundPeg.no_wa)
      }
    }
  }

  const waPejabat = {
    nama: cleanNamaPej,
    jabatan: cleanJabPej,
    noHp: noWaPejabat,
    roleType: 'pejabat'
  }

  const formType = String(jenisKepegawaian || 'PNS').toUpperCase() === 'PPPK' ? 'PPPK' : 'PNS'
  const adminContacts = await getKontakPejabatSDM(formType)
  const extraPegawaiContacts = []

  if (isSupabaseConfigured()) {
    try {
      const [{ data: petugasRows }, { data: kepegPegRows }] = await Promise.all([
        supabase.from('petugas_cuti').select('nip, nama_pegawai, jabatan'),
        supabase
          .from('pegawai')
          .select('nip, nama_pegawai, jabatan, no_wa, status')
          .ilike('jabatan', '%kepegawaian%')
      ])

      const petugasNips = (petugasRows || []).map(pt => cleanNip(pt.nip)).filter(Boolean)
      let petugasPegMap = new Map()
      if (petugasNips.length > 0) {
        const { data: pegAdminRows } = await supabase
          .from('pegawai')
          .select('nip, nama_pegawai, jabatan, no_wa, status')
          .in('nip', petugasNips)
        petugasPegMap = new Map((pegAdminRows || []).map(pa => [cleanNip(pa.nip), pa]))
      }

      for (const pt of petugasRows || []) {
        const cleanPtNip = cleanNip(pt.nip)
        const peg = petugasPegMap.get(cleanPtNip)
        if (peg && ['non aktif', 'mutasi'].includes(String(peg.status || '').toLowerCase())) continue
        const hpNorm = normalizeWaPhone(peg?.no_wa)
        if (hpNorm.length >= 9) {
          const jText = peg?.jabatan || pt.jabatan || 'Admin'
          const isKasubag = /kepegawaian/i.test(jText) && /kasub|kepala\s*sub/i.test(jText)
          extraPegawaiContacts.push({
            nama: peg?.nama_pegawai || pt.nama_pegawai,
            jabatan: isKasubag ? 'Kasubag Kepegawaian' : jText,
            noHp: hpNorm,
            nip: cleanPtNip,
            roleType: isKasubag ? 'kasubag' : 'admin'
          })
        }
      }

      for (const kp of kepegPegRows || []) {
        if (['non aktif', 'mutasi'].includes(String(kp.status || '').toLowerCase())) continue
        const hpNorm = normalizeWaPhone(kp.no_wa)
        if (hpNorm.length >= 9) {
          const isKasubag = /kasub|kepala\s*sub/i.test(kp.jabatan || '')
          extraPegawaiContacts.push({
            nama: kp.nama_pegawai,
            jabatan: isKasubag ? 'Kasubag Kepegawaian' : (kp.jabatan || 'Kepegawaian'),
            noHp: hpNorm,
            nip: cleanNip(kp.nip),
            roleType: isKasubag ? 'kasubag' : 'admin'
          })
        }
      }
    } catch (e) {
      console.warn('Lookup kontak admin & kasubag kepegawaian gagal:', e)
    }
  } else {
    const localPetugas = getLocal('petugas_cuti', INITIAL_PETUGAS_CUTI)
    const localPegs = getLocal('pegawai', INITIAL_PEGAWAI)
    for (const pt of localPetugas) {
      const peg = localPegs.find(p => cleanNip(p.nip) === cleanNip(pt.nip))
      const hpNorm = normalizeWaPhone(peg?.no_wa)
      if (hpNorm.length >= 9) {
        const jText = peg?.jabatan || pt.jabatan || 'Admin'
        const isKasubag = /kepegawaian/i.test(jText) && /kasub|kepala\s*sub/i.test(jText)
        extraPegawaiContacts.push({
          nama: pt.nama_pegawai || peg?.nama_pegawai,
          jabatan: isKasubag ? 'Kasubag Kepegawaian' : jText,
          noHp: hpNorm,
          nip: cleanNip(pt.nip),
          roleType: isKasubag ? 'kasubag' : 'admin'
        })
      }
    }
    for (const lp of localPegs) {
      if (!/kepegawaian/i.test(lp.jabatan || '')) continue
      const hpNorm = normalizeWaPhone(lp.no_wa)
      if (hpNorm.length >= 9) {
        const isKasubag = /kasub|kepala\s*sub/i.test(lp.jabatan || '')
        extraPegawaiContacts.push({
          nama: lp.nama_pegawai,
          jabatan: isKasubag ? 'Kasubag Kepegawaian' : lp.jabatan,
          noHp: hpNorm,
          nip: cleanNip(lp.nip),
          roleType: isKasubag ? 'kasubag' : 'admin'
        })
      }
    }
  }

  const waAdmins = [
    ...(adminContacts || []).map(a => ({ ...a, roleType: a.roleType || 'admin' })),
    ...extraPegawaiContacts
  ]

  return {
    configured: false,
    penerimaWa: dedupeKontakByNoHp([
      ...(waPejabat.noHp && waPejabat.noHp.length >= 9 ? [waPejabat] : []),
      ...waAdmins
    ]),
    waPejabat,
    waAdmins
  }
}

export async function submitIzinKeluar(payload) {
  const sess = getSessionUserSync()
  const isAdmin = sess?.role === 'admin'
  const cleanN = isAdmin ? cleanNip(payload.nip) : cleanNip(sess?.username || payload.nip)
  const kategori = payload.kategori === 'Hakim' ? 'Hakim' : 'ASN'

  if (!cleanN || !payload.nama || String(payload.nama).includes('Tidak Ditemukan')) {
    return { success: false, message: 'Data pemohon (NIP dan Nama) belum valid.' }
  }
  if (!payload.tanggalIzin) {
    return { success: false, message: 'Tanggal izin keluar wajib diisi.' }
  }
  if (kategori === 'Hakim' && (!payload.jamKeluar || !payload.jamKembali || payload.jamKembali <= payload.jamKeluar)) {
    return { success: false, message: 'Jam keluar dan jam kembali Hakim wajib valid (jam kembali > jam keluar).' }
  }
  if (payload.jamKeluar && payload.jamKembali && payload.jamKembali <= payload.jamKeluar) {
    return { success: false, message: 'Jam kembali harus lebih besar daripada jam keluar.' }
  }
  if (!String(payload.keperluan || '').trim()) {
    return { success: false, message: 'Uraian keperluan izin keluar wajib diisi.' }
  }
  if (!String(payload.namaPejabat || '').trim()) {
    return { success: false, message: 'Pejabat pemberi izin / atasan wajib dipilih atau diisi.' }
  }

  const nowIso = new Date().toISOString()
  const idIzin = `IK-${Date.now()}`
  const dataInsert = {
    id_izin: idIzin,
    kategori,
    tanggal_izin: toInputDate(payload.tanggalIzin) || new Date().toISOString().split('T')[0],
    nip: cleanN,
    nama_pegawai: String(payload.nama).trim(),
    jabatan: String(payload.jabatan || '-').trim(),
    golongan: String(payload.golongan || '-').trim(),
    unit_kerja: String(payload.unit || getAppSettingsSync().namaInstansi).trim(),
    jenis_kepegawaian: String(payload.jenisKepegawaian || 'PNS').toUpperCase(),
    jam_keluar: String(payload.jamKeluar || '08:00').trim(),
    jam_kembali: String(payload.jamKembali || '16:30').trim(),
    jenis_keperluan: String(payload.jenisKeperluan || 'Kepentingan Pribadi').trim(),
    keperluan: String(payload.keperluan).trim(),
    tujuan_lokasi: String(payload.tujuanLokasi || '-').trim() || '-',
    no_hp: String(payload.hp || '').trim(),
    nama_pejabat: String(payload.namaPejabat).trim(),
    nip_pejabat: cleanNip(payload.nipPejabat || ''),
    jabatan_pejabat: String(
      payload.jabatanPejabat || (kategori === 'Hakim' ? 'Ketua Pengadilan Agama' : 'Atasan Langsung')
    ).trim(),
    status_approval: 'Menunggu',
    tgl_approval: null,
    catatan_approval: '',
    no_surat: '',
    created_at: nowIso,
    updated_at: nowIso
  }

  let needsTableSetup = false
  let savedToCloud = false

  if (isSupabaseConfigured()) {
    try {
      const { error } = await supabase.from('izin_keluar').insert([dataInsert])
      if (error) {
        if (isMissingIzinKeluarTableError(error)) {
          needsTableSetup = true
        } else {
          return { success: false, message: `Gagal menyimpan izin keluar ke Supabase: ${error.message}` }
        }
      } else {
        savedToCloud = true
      }
    } catch (err) {
      return { success: false, message: `Gagal menyimpan izin keluar: ${err.message}` }
    }
  }

  const localList = getLocal('izin_keluar', INITIAL_IZIN_KELUAR)
  localList.unshift(dataInsert)
  setLocal('izin_keluar', localList)

  const formType = dataInsert.jenis_kepegawaian === 'PPPK' ? 'PPPK' : 'PNS'
  const { namaInstansi } = getAppSettingsSync()
  const waktuLabel =
    kategori === 'Hakim' || (payload.jamKeluar && payload.jamKembali)
      ? `${dataInsert.jam_keluar} s/d ${dataInsert.jam_kembali} WIB`
      : '-'
  const pesanWa =
    `🔔 *NOTIFIKASI PENGAJUAN IZIN KELUAR ${kategori.toUpperCase()} (KlikCuti)*\n` +
    `_${namaInstansi}_\n\n` +
    `Assalamu'alaikum Wr. Wb.\n` +
    `Diberitahukan terdapat permohonan *Izin Keluar Kantor (${kategori})* baru:\n\n` +
    `👤 *Pemohon:* ${dataInsert.nama_pegawai}\n` +
    `🆔 *NIP:* ${dataInsert.nip}\n` +
    `📅 *Tanggal:* ${formatStrDate(dataInsert.tanggal_izin)}\n` +
    `⏰ *Waktu:* ${waktuLabel}\n` +
    `📝 *Untuk Keperluan:* ${dataInsert.keperluan}\n` +
    `✍️ *Pejabat Pemberi Izin:* ${dataInsert.nama_pejabat} (${dataInsert.jabatan_pejabat})\n\n` +
    `Mohon berkenan untuk melakukan verifikasi & persetujuan pada Panel Admin aplikasi KlikCuti. Terima kasih.`

  const resolvedRecipients = await resolveIzinKeluarPengajuanRecipients({
    kategori,
    namaPejabat: dataInsert.nama_pejabat,
    nipPejabat: dataInsert.nip_pejabat,
    jabatanPejabat: dataInsert.jabatan_pejabat,
    jenisKepegawaian: dataInsert.jenis_kepegawaian
  })
  const { penerimaWa, waPejabat, waAdmins } = resolvedRecipients

  let fonnteSuccess = false
  const fonnteDetails = []
  for (const p of penerimaWa) {
    const resFonnte = await kirimPesanFonnte(p.noHp, pesanWa)
    fonnteDetails.push({
      nama: p.nama,
      jabatan: p.jabatan,
      roleType: p.roleType,
      noHp: p.noHp,
      ...resFonnte
    })
    if (resFonnte.success) fonnteSuccess = true
  }

  return {
    success: true,
    item: formatIzinKeluarRow(dataInsert),
    savedToCloud,
    needsTableSetup,
    penerimaWa,
    waPejabat,
    waAdmins,
    pesanWa,
    fonnteSuccess,
    fonnteDetails,
    message: needsTableSetup
      ? 'Permohonan izin keluar tersimpan lokal & menunggu persetujuan Admin (tabel izin_keluar di Supabase belum dibuat).'
      : 'Permohonan izin keluar berhasil diajukan dan menunggu persetujuan Admin!'
  }
}

export async function ubahStatusIzinKeluar(idIzin, payload = {}) {
  const adminCheck = assertAdminAccess()
  if (!adminCheck.ok) return { success: false, message: adminCheck.message }

  if (!idIzin) return { success: false, message: 'ID izin keluar tidak valid.' }
  const statusBaru = payload.status === 'Ditolak' ? 'Ditolak' : 'Disetujui'
  const tglApproval = toInputDate(payload.tglApproval) || new Date().toISOString().split('T')[0]
  const catatan = String(payload.catatan || '').trim()
  const noSurat = String(payload.noSurat || '').trim()
  const nowIso = new Date().toISOString()

  let existingRow = null
  const localList = getLocal('izin_keluar', INITIAL_IZIN_KELUAR)
  existingRow = localList.find(r => r.id_izin === idIzin) || null

  if (isSupabaseConfigured()) {
    try {
      const { data: sbRow } = await supabase
        .from('izin_keluar')
        .select('*')
        .eq('id_izin', idIzin)
        .maybeSingle()
      if (sbRow) existingRow = sbRow
    } catch {}
  }

  if (!existingRow) {
    return { success: false, message: 'Data permohonan izin keluar tidak ditemukan.' }
  }

  const updateFields = {
    status_approval: statusBaru,
    tgl_approval: tglApproval,
    catatan_approval: catatan,
    no_surat: noSurat,
    updated_at: nowIso
  }
  if (payload.namaPejabat) updateFields.nama_pejabat = String(payload.namaPejabat).trim()
  if (payload.nipPejabat !== undefined) updateFields.nip_pejabat = cleanNip(payload.nipPejabat)
  if (payload.jabatanPejabat) updateFields.jabatan_pejabat = String(payload.jabatanPejabat).trim()

  let needsTableSetup = false
  if (isSupabaseConfigured()) {
    try {
      const { error } = await supabase
        .from('izin_keluar')
        .update(updateFields)
        .eq('id_izin', idIzin)
      if (error) {
        if (isMissingIzinKeluarTableError(error)) {
          needsTableSetup = true
        } else {
          return { success: false, message: `Gagal memperbarui status izin keluar: ${error.message}` }
        }
      }
    } catch (err) {
      return { success: false, message: `Gagal memperbarui status izin keluar: ${err.message}` }
    }
  }

  const updatedRow = { ...existingRow, ...updateFields }
  const idx = localList.findIndex(r => r.id_izin === idIzin)
  if (idx >= 0) localList[idx] = updatedRow
  else localList.unshift(updatedRow)
  setLocal('izin_keluar', localList)

  const { namaInstansi } = getAppSettingsSync()
  const statusIcon = statusBaru === 'Disetujui' ? '✅' : '❌'
  const pesanWa =
    `🔔 *KEPUTUSAN IZIN KELUAR ${String(updatedRow.kategori || 'ASN').toUpperCase()} (KlikCuti)*\n` +
    `_${namaInstansi}_\n\n` +
    `Assalamu'alaikum Wr. Wb.\n` +
    `Yth. *${updatedRow.nama_pegawai}*\n` +
    `NIP: ${updatedRow.nip}\n\n` +
    `Permohonan Izin Keluar Kantor Anda telah diproses oleh Admin dengan keputusan:\n\n` +
    `📌 *Status:* *${statusBaru.toUpperCase()}* ${statusIcon}\n` +
    `📅 *Tanggal Izin:* ${formatStrDate(updatedRow.tanggal_izin)}\n` +
    `⏰ *Waktu:* ${updatedRow.jam_keluar} s/d ${updatedRow.jam_kembali} WIB\n` +
    `📝 *Keperluan:* ${updatedRow.keperluan}\n` +
    `💬 *Catatan:* ${catatan || '-'}\n\n` +
    (statusBaru === 'Disetujui'
      ? `Silakan membuka menu *Izin Keluar ${updatedRow.kategori} -> Riwayat & Cetak* pada aplikasi KlikCuti untuk mencetak surat izin Anda.`
      : `Silakan berkoordinasi lebih lanjut dengan Admin/Atasan Langsung. Terima kasih.`)

  let rawPhone = payload.manualPhone || updatedRow.no_hp || ''
  if (!rawPhone) {
    const localPeg = getLocal('pegawai', INITIAL_PEGAWAI).find(p => cleanNip(p.nip) === cleanNip(updatedRow.nip))
    if (localPeg?.no_wa) rawPhone = localPeg.no_wa
  }
  const normalizedWa = normalizeWaPhone(rawPhone)
  let fonnteResult = { success: false, reason: 'Nomor WhatsApp pemohon tidak tersedia' }
  if (payload.kirimWa !== false && normalizedWa.length >= 9) {
    fonnteResult = await kirimPesanFonnte(normalizedWa, pesanWa)
  }

  // Kirim juga pemberitahuan ke Penerima Notifikasi Persetujuan Izin Keluar (jika disetujui & dikonfigurasi)
  const penerimaPersetujuan = []
  let pesanWaPejabat = ''
  if (statusBaru === 'Disetujui' && payload.kirimWa !== false) {
    const ikPersetujuan = await getKontakPenerimaIzinKeluar(updatedRow.kategori || 'Hakim', 'persetujuan')
    if (ikPersetujuan.contacts.length > 0) {
      pesanWaPejabat =
        `✅ *PEMBERITAHUAN IZIN KELUAR DISETUJUI (KlikCuti)*\n` +
        `_${namaInstansi}_\n\n` +
        `Assalamu'alaikum Wr. Wb.\n` +
        `Diberitahukan bahwa permohonan *Izin Keluar Kantor (${updatedRow.kategori || 'ASN'})* berikut telah *DISETUJUI*:\n\n` +
        `👤 *Pemohon:* ${updatedRow.nama_pegawai}\n` +
        `🆔 *NIP:* ${updatedRow.nip}\n` +
        `📅 *Tanggal Izin:* ${formatStrDate(updatedRow.tanggal_izin)}\n` +
        `⏰ *Waktu:* ${updatedRow.jam_keluar} s/d ${updatedRow.jam_kembali} WIB\n` +
        `📝 *Keperluan:* ${updatedRow.keperluan}\n` +
        `✍️ *Pejabat Pemberi Izin:* ${updatedRow.nama_pejabat || '-'}\n` +
        `💬 *Catatan:* ${catatan || '-'}\n\n` +
        `Pemberitahuan ini dikirim otomatis kepada penerima notifikasi Izin Keluar Kantor. Terima kasih.`

      for (const pj of ikPersetujuan.contacts) {
        if (pj.noHp && pj.noHp !== normalizedWa) {
          const resPj = await kirimPesanFonnte(pj.noHp, pesanWaPejabat)
          penerimaPersetujuan.push({
            id: pj.id,
            nama: pj.nama,
            jabatan: pj.jabatan,
            noHp: pj.noHp,
            fonnteResult: resPj
          })
        } else if (pj.noHp && pj.noHp === normalizedWa) {
          penerimaPersetujuan.push({
            id: pj.id,
            nama: pj.nama,
            jabatan: pj.jabatan,
            noHp: pj.noHp,
            fonnteResult
          })
        }
      }
    }
  }

  return {
    success: true,
    item: formatIzinKeluarRow(updatedRow),
    needsTableSetup,
    pesanWa,
    pesanWaPejabat,
    penerimaPersetujuan,
    waUrl: normalizedWa
      ? `https://api.whatsapp.com/send?phone=${normalizedWa}&text=${encodeURIComponent(pesanWa)}`
      : `https://api.whatsapp.com/send?text=${encodeURIComponent(pesanWa)}`,
    fonnteSuccess: fonnteResult.success,
    fonnteReason: fonnteResult.reason || '',
    message: `Permohonan izin keluar berhasil diubah menjadi ${statusBaru}!`
  }
}

export async function editIzinKeluar(idIzin, payload = {}) {
  const adminCheck = assertAdminAccess()
  if (!adminCheck.ok) return { success: false, message: adminCheck.message }

  if (!idIzin) return { success: false, message: 'ID izin keluar tidak valid.' }

  const tanggalIzin = toInputDate(payload.tanggalIzin)
  const jamKeluar = String(payload.jamKeluar || '').trim()
  const jamKembali = String(payload.jamKembali || '').trim()
  const keperluan = String(payload.keperluan || '').trim()
  const namaPejabat = String(payload.namaPejabat || '').trim()

  if (!tanggalIzin) {
    return { success: false, message: 'Tanggal izin keluar wajib diisi.' }
  }
  if (!jamKeluar || !jamKembali || jamKembali <= jamKeluar) {
    return { success: false, message: 'Jam kembali harus lebih akhir daripada jam keluar.' }
  }
  if (!keperluan) {
    return { success: false, message: 'Uraian keperluan wajib diisi.' }
  }
  if (!namaPejabat) {
    return { success: false, message: 'Pejabat pemberi izin wajib dipilih.' }
  }

  const localList = getLocal('izin_keluar', INITIAL_IZIN_KELUAR)
  let existingRow = localList.find(r => r.id_izin === idIzin) || null

  if (isSupabaseConfigured()) {
    try {
      const { data: sbRow } = await supabase
        .from('izin_keluar')
        .select('*')
        .eq('id_izin', idIzin)
        .maybeSingle()
      if (sbRow) existingRow = sbRow
    } catch {}
  }

  if (!existingRow) {
    return { success: false, message: 'Data izin keluar tidak ditemukan.' }
  }

  const updateFields = {
    tanggal_izin: tanggalIzin,
    jam_keluar: jamKeluar,
    jam_kembali: jamKembali,
    keperluan,
    nama_pejabat: namaPejabat,
    nip_pejabat: cleanNip(payload.nipPejabat || ''),
    jabatan_pejabat: String(payload.jabatanPejabat || existingRow.jabatan_pejabat || 'Pejabat Pemberi Izin').trim(),
    updated_at: new Date().toISOString()
  }
  if (payload.noHp !== undefined) {
    updateFields.no_hp = String(payload.noHp || '').trim()
  }

  if (isSupabaseConfigured()) {
    try {
      const { error } = await supabase
        .from('izin_keluar')
        .update(updateFields)
        .eq('id_izin', idIzin)
      if (error && !isMissingIzinKeluarTableError(error)) {
        return { success: false, message: `Gagal memperbarui data izin keluar: ${error.message}` }
      }
    } catch (err) {
      return { success: false, message: `Gagal memperbarui data izin keluar: ${err.message}` }
    }
  }

  const updatedRow = { ...existingRow, ...updateFields }
  const idx = localList.findIndex(r => r.id_izin === idIzin)
  if (idx >= 0) localList[idx] = updatedRow
  else localList.unshift(updatedRow)
  setLocal('izin_keluar', localList)

  return {
    success: true,
    item: formatIzinKeluarRow(updatedRow),
    message: 'Data izin keluar berhasil diperbarui!'
  }
}

export async function deleteIzinKeluar(idIzin) {
  if (!idIzin) return { success: false, message: 'ID izin keluar tidak valid.' }
  const sess = getSessionUserSync()
  const isAdmin = sess?.role === 'admin'
  const cleanUserNip = cleanNip(sess?.username || '')

  const localList = getLocal('izin_keluar', INITIAL_IZIN_KELUAR)
  const targetLocal = localList.find(r => r.id_izin === idIzin)

  if (!isAdmin && targetLocal && cleanNip(targetLocal.nip) !== cleanUserNip) {
    return { success: false, message: 'Anda hanya dapat menghapus data izin keluar pribadi.' }
  }

  if (isSupabaseConfigured()) {
    try {
      let query = supabase.from('izin_keluar').delete().eq('id_izin', idIzin)
      if (!isAdmin && cleanUserNip) {
        query = query.eq('nip', cleanUserNip)
      }
      const { error } = await query
      if (error && !isMissingIzinKeluarTableError(error)) {
        return { success: false, message: `Gagal menghapus data izin keluar: ${error.message}` }
      }
    } catch (err) {
      return { success: false, message: err.message }
    }
  }

  const nextLocal = localList.filter(r => r.id_izin !== idIzin)
  setLocal('izin_keluar', nextLocal)
  return { success: true, message: 'Data izin keluar berhasil dihapus.' }
}



