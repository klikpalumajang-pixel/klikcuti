import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'
import { setTimeout as delay } from 'node:timers/promises'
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
} from '../src/lib/demoData.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const ROOT_DIR = path.resolve(__dirname, '..')

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const PORT_STD = 5182
const PORT_DEMO = 5183
const APP_URL_STD = `http://127.0.0.1:${PORT_STD}`
const APP_URL_DEMO = `http://127.0.0.1:${PORT_DEMO}`

const DOCS_ASSETS = path.resolve(ROOT_DIR, 'docs/manual-assets')
const PUBLIC_ASSETS = path.resolve(ROOT_DIR, 'public/manual-assets')

for (const dir of [DOCS_ASSETS, PUBLIC_ASSETS]) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }
  for (const oldFile of ['02_aktivasi_akun.png', '03_lupa_pin.png']) {
    const p = path.join(dir, oldFile)
    if (fs.existsSync(p)) fs.unlinkSync(p)
  }
}

function saveToAll(fileName, buffer) {
  fs.writeFileSync(path.join(DOCS_ASSETS, fileName), buffer)
  fs.writeFileSync(path.join(PUBLIC_ASSETS, fileName), buffer)
  console.log(`[OK] Saved ${fileName} (${buffer.length} bytes)`)
}

async function waitForServer(url, retries = 40) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url)
      if (res.ok) return true
    } catch {
      // retry
    }
    await delay(500)
  }
  throw new Error(`Server did not respond on ${url}`)
}

function startVite(args, envExtra = {}) {
  return spawn(process.execPath, ['node_modules/vite/bin/vite.js', ...args], {
    cwd: ROOT_DIR,
    env: { ...process.env, ...envExtra },
    stdio: ['ignore', 'pipe', 'pipe']
  })
}

async function seedLocalStorage(page, prefix = 'klikcuti_') {
  const payload = {
    pegawai: DEMO_PEGAWAI,
    users: DEMO_USERS,
    masa_kerja: DEMO_MASA_KERJA,
    master_cuti: DEMO_MASTER_CUTI,
    master_libur: DEMO_MASTER_LIBUR,
    petugas_cuti: DEMO_PETUGAS_CUTI,
    atasan_pns: DEMO_ATASAN_PNS,
    atasan_pppk: DEMO_ATASAN_PPPK,
    pemberi_cuti: DEMO_PEMBERI_CUTI,
    penerima_notifikasi: DEMO_PENERIMA_NOTIFIKASI,
    master_kgb: DEMO_MASTER_KGB,
    pengajuan_cuti: DEMO_PENGAJUAN_CUTI,
    izin_keluar: DEMO_IZIN_KELUAR,
    app_settings: {
      ...DEMO_APP_SETTINGS,
      namaInstansi: 'Pengadilan Agama Lumajang'
    }
  }
  await page.evaluate(
    ({ pfx, data }) => {
      localStorage.clear()
      for (const [k, v] of Object.entries(data)) {
        localStorage.setItem(`${pfx}${k}`, JSON.stringify(v))
      }
    },
    { pfx: prefix, data: payload }
  )
}

async function run() {
  const serverStd = startVite(
    ['--host', '127.0.0.1', '--port', String(PORT_STD), '--strictPort'],
    { VITE_SUPABASE_OFFLINE: 'true', VITE_DEMO_MODE: 'false' }
  )
  const serverDemo = startVite(
    ['--mode', 'demo', '--host', '127.0.0.1', '--port', String(PORT_DEMO), '--strictPort'],
    {}
  )

  let browser
  try {
    await waitForServer(APP_URL_STD)
    await waitForServer(APP_URL_DEMO)

    browser = await puppeteer.launch({
      executablePath: CHROME_PATH,
      headless: 'new',
      defaultViewport: { width: 1366, height: 820, deviceScaleFactor: 1.5 },
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    })

    const page = await browser.newPage()

    // 1. Login Standard
    await page.goto(APP_URL_STD, { waitUntil: 'networkidle2' })
    await seedLocalStorage(page, 'klikcuti_')
    await page.reload({ waitUntil: 'networkidle2' })
    await delay(800)
    await page.evaluate(() => {
      const inputs = document.querySelectorAll('input')
      if (inputs[0]) inputs[0].value = '199204152019031005'
      if (inputs[1]) inputs[1].value = '123456'
    })
    await delay(200)
    saveToAll('01_login.png', await page.screenshot({ fullPage: false }))

    // 2. Demo Login Screenshot
    await page.goto(APP_URL_DEMO, { waitUntil: 'networkidle2' })
    await delay(800)
    saveToAll('22_versi_demo_login.png', await page.screenshot({ fullPage: false }))

    // 3. Pegawai Screens (Budi Santoso, S.H.)
    await page.goto(APP_URL_STD, { waitUntil: 'networkidle2' })
    await seedLocalStorage(page, 'klikcuti_')
    await page.evaluate(() => {
      localStorage.setItem(
        'klikcuti_user_session',
        JSON.stringify({
          username: '199204152019031005',
          role: 'pegawai',
          nama: 'Budi Santoso, S.H.',
          jabatan: 'Analis Perkara Peradilan',
          linkBarcode: 'https://klikcuti.vercel.app/tte/199204152019031005'
        })
      )
    })
    await page.goto(APP_URL_STD, { waitUntil: 'networkidle2' })
    await delay(1000)
    saveToAll('04_dashboard_pegawai.png', await page.screenshot({ fullPage: false }))

    // 3b. Perhitungan Cuti Tahunan
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('aside button')).find((b) =>
        b.textContent.includes('Perhitungan Cuti Tahunan')
      )
      if (btn) btn.click()
    })
    await delay(800)
    saveToAll('04c_perhitungan_cuti_tahunan.png', await page.screenshot({ fullPage: false }))

    // 4. Kuota Cuti
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('aside button')).find((b) =>
        b.textContent.includes('Informasi Kuota Cuti')
      )
      if (btn) btn.click()
    })
    await delay(800)
    saveToAll('05_kuota_cuti.png', await page.screenshot({ fullPage: false }))

    // 5 & 6. Formulir Pengajuan Cuti (Atas & Bawah)
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('aside button')).find((b) =>
        b.textContent.includes('Ajukan Permohonan Cuti')
      )
      if (btn) btn.click()
    })
    await delay(800)
    saveToAll('06_pengajuan_cuti.png', await page.screenshot({ fullPage: false }))
    await page.evaluate(() => {
      const main = document.querySelector('main')
      if (main) main.scrollTop = 620
    })
    await delay(500)
    saveToAll('07_pengajuan_cuti_bawah.png', await page.screenshot({ fullPage: false }))

    // 7. Riwayat Pengajuan Cuti
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('aside button')).find((b) =>
        b.textContent.includes('Riwayat Pengajuan Cuti')
      )
      if (btn) btn.click()
    })
    await delay(800)
    saveToAll('08_riwayat_pengajuan.png', await page.screenshot({ fullPage: false }))

    // 7b. Izin Keluar ASN (Budi Santoso, S.H.)
    await page.evaluate(() => {
      const toggle = Array.from(document.querySelectorAll('aside button')).find((b) =>
        b.textContent.trim().startsWith('Izin Keluar') && !b.textContent.includes('Hakim') && !b.textContent.includes('ASN')
      )
      if (toggle) toggle.click()
    })
    await delay(300)
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('aside button')).find((b) =>
        b.textContent.includes('Izin Keluar ASN')
      )
      if (btn) btn.click()
    })
    await delay(800)
    saveToAll('07c_izin_keluar_asn.png', await page.screenshot({ fullPage: false }))

    // 8. Profil & TTE Digital
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('aside button')).find((b) =>
        b.textContent.includes('Profil & TTE Digital')
      )
      if (btn) btn.click()
    })
    await delay(1000)
    saveToAll('09_profil_pegawai.png', await page.screenshot({ fullPage: false }))

    // 8b. Informasi Pencipta
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('aside button')).find((b) =>
        b.textContent.includes('Informasi Pencipta')
      )
      if (btn) btn.click()
    })
    await delay(800)
    saveToAll('04d_informasi_pencipta.png', await page.screenshot({ fullPage: false }))

    // 8c. Hakim Screen -> Izin Keluar Hakim
    await page.evaluate(() => {
      localStorage.setItem(
        'klikcuti_user_session',
        JSON.stringify({
          username: '197906122005021007',
          role: 'pegawai',
          nama: 'Drs. H. Ridwan Hakim, M.H.',
          jabatan: 'Hakim Madya Muda',
          linkBarcode: 'https://klikcuti.vercel.app/tte/197906122005021007'
        })
      )
    })
    await page.goto(APP_URL_STD, { waitUntil: 'networkidle2' })
    await delay(800)
    await page.evaluate(() => {
      const toggle = Array.from(document.querySelectorAll('aside button')).find((b) =>
        b.textContent.trim().startsWith('Izin Keluar') && !b.textContent.includes('Hakim') && !b.textContent.includes('ASN')
      )
      if (toggle) toggle.click()
    })
    await delay(300)
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('aside button')).find((b) =>
        b.textContent.includes('Izin Keluar Hakim')
      )
      if (btn) btn.click()
    })
    await delay(800)
    saveToAll('07b_izin_keluar_hakim.png', await page.screenshot({ fullPage: false }))

    // 9. Admin Screens
    await page.evaluate(() => {
      localStorage.setItem(
        'klikcuti_user_session',
        JSON.stringify({
          username: 'admin',
          role: 'admin',
          nama: 'Administrator Sistem',
          jabatan: 'Super Admin',
          linkBarcode: ''
        })
      )
    })
    await page.goto(APP_URL_STD, { waitUntil: 'networkidle2' })
    await delay(1000)

    // Dashboard Admin scrolled to Ivory Creator Card
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('aside button')).find((b) =>
        b.textContent.trim() === 'Dashboard'
      )
      if (btn) btn.click()
    })
    await delay(800)
    await page.evaluate(() => {
      const h3 = Array.from(document.querySelectorAll('h3')).find((el) =>
        (el.textContent || '').includes('Tentang Pencipta KlikCuti')
      )
      if (h3) h3.scrollIntoView({ block: 'center' })
    })
    await delay(400)
    saveToAll('04b_dashboard_pencipta.png', await page.screenshot({ fullPage: false }))

    // Admin Persetujuan (Cuti & Izin Keluar)
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('aside button')).find((b) =>
        b.textContent.includes('Verifikasi & Persetujuan')
      )
      if (btn) btn.click()
    })
    await delay(800)
    saveToAll('10_admin_persetujuan.png', await page.screenshot({ fullPage: false }))

    // Switch to Persetujuan Izin Keluar
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('main button')).find((b) =>
        b.textContent.includes('Persetujuan Izin Keluar')
      )
      if (btn) btn.click()
    })
    await delay(800)
    saveToAll('10b_admin_persetujuan_izin_keluar.png', await page.screenshot({ fullPage: false }))

    // Switch back to Persetujuan Cuti for Modal Keputusan
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('main button')).find((b) =>
        b.textContent.includes('Persetujuan Cuti')
      )
      if (btn) btn.click()
    })
    await delay(600)

    // Modal Keputusan
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find((b) =>
        b.textContent.includes('Keputusan')
      )
      if (btn) btn.click()
    })
    await delay(600)
    saveToAll('11_admin_modal_approval.png', await page.screenshot({ fullPage: false }))
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'))
      const batal = btns.find((b) => /batal|tutup|×/i.test(b.textContent || ''))
      if (batal) batal.click()
    })
    await delay(400)

    // Cetak Formulir Cuti (PNS & PPPK) dan Formulir Izin Keluar (Hakim & ASN)
    await page.evaluate(() => {
      const toggle = Array.from(document.querySelectorAll('aside button')).find((b) =>
        b.textContent.trim().startsWith('Cetak Formulir') && !b.textContent.includes('Formulir Cuti') && !b.textContent.includes('Formulir Izin')
      )
      if (toggle) toggle.click()
    })
    await delay(300)
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('aside button')).find((b) =>
        b.textContent.includes('Formulir Cuti')
      )
      if (btn) btn.click()
    })
    await delay(1000)
    saveToAll('12_admin_cetak_pns.png', await page.screenshot({ fullPage: false }))
    await page.evaluate(() => {
      const selects = Array.from(document.querySelectorAll('select'))
      const formSelect = selects.find((s) => Array.from(s.options).some((o) => o.value === 'PPPK'))
      if (formSelect) {
        formSelect.value = 'PPPK'
        formSelect.dispatchEvent(new Event('change', { bubbles: true }))
      }
    })
    await delay(800)
    saveToAll('13_admin_cetak_pppk.png', await page.screenshot({ fullPage: false }))

    // Cetak Formulir Izin Keluar Hakim & ASN
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('aside button')).find((b) =>
        b.textContent.includes('Formulir Izin Keluar')
      )
      if (btn) btn.click()
    })
    await delay(900)
    saveToAll('13b_admin_cetak_izin_keluar_hakim.png', await page.screenshot({ fullPage: false }))
    await page.evaluate(() => {
      const select = Array.from(document.querySelectorAll('main select')).find((s) =>
        Array.from(s.options).some((o) => o.textContent.includes('ASN'))
      )
      if (select) {
        const asnOpt = Array.from(select.options).find((o) => o.textContent.includes('ASN'))
        if (asnOpt) {
          select.value = asnOpt.value
          select.dispatchEvent(new Event('change', { bubbles: true }))
        }
      }
    })
    await delay(700)
    saveToAll('13c_admin_cetak_izin_keluar_asn.png', await page.screenshot({ fullPage: false }))

    // Rekapitulasi Cuti
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('aside button')).find((b) =>
        b.textContent.includes('Rekapitulasi Cuti')
      )
      if (btn) btn.click()
    })
    await delay(800)
    saveToAll('21_admin_rekapitulasi.png', await page.screenshot({ fullPage: false }))

    // Pengaturan Notifikasi + Pratinjau Persetujuan
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('aside button')).find((b) =>
        b.textContent.includes('Pengaturan Notifikasi')
      )
      if (btn) btn.click()
    })
    await delay(800)
    saveToAll('20_admin_pengaturan_notifikasi.png', await page.screenshot({ fullPage: false }))
    await page.evaluate(() => {
      const h = Array.from(document.querySelectorAll('h3, h4, div, span')).find((el) =>
        (el.textContent || '').includes('Pratinjau Format Pesan Notifikasi')
      )
      if (h) h.scrollIntoView({ block: 'center' })
    })
    await delay(400)
    saveToAll('20b_admin_pratinjau_notifikasi.png', await page.screenshot({ fullPage: false }))

    // Master Data - Users, Pegawai, Kuota Cuti, Hari Libur (+ Kalender Modal)
    for (const [label, fname] of [
      ['Akun Login (Users)', '14_admin_master_users.png'],
      ['Master Data Pegawai', '15_admin_master_pegawai.png'],
      ['Kuota Cuti Pegawai', '16_admin_master_cuti.png'],
      ['Hari Libur Nasional', '17_admin_master_libur.png']
    ]) {
      await page.evaluate((lbl) => {
        const btn = Array.from(document.querySelectorAll('aside button')).find((b) =>
          b.textContent.includes(lbl)
        )
        if (btn) btn.click()
      }, label)
      await delay(700)
      saveToAll(fname, await page.screenshot({ fullPage: false }))
    }

    // Open Add Holiday Calendar Modal
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find((b) =>
        /Tambah.*Hari Libur|Tambah Data/i.test(b.textContent || '')
      )
      if (btn) btn.click()
    })
    await delay(600)
    saveToAll('17b_admin_master_libur_kalender.png', await page.screenshot({ fullPage: false }))

    // Mobile Viewports
    await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })
    await page.evaluate(() => {
      localStorage.setItem(
        'klikcuti_user_session',
        JSON.stringify({
          username: '199204152019031005',
          role: 'pegawai',
          nama: 'Budi Santoso, S.H.',
          jabatan: 'Analis Perkara Peradilan',
          linkBarcode: ''
        })
      )
    })
    await page.goto(APP_URL_STD, { waitUntil: 'networkidle2' })
    await delay(900)
    saveToAll('18_mobile_beranda.png', await page.screenshot({ fullPage: false }))

    await page.evaluate(() => {
      const ajukanBtn = Array.from(document.querySelectorAll('nav button')).find((b) =>
        b.textContent.includes('Ajukan')
      )
      if (ajukanBtn) ajukanBtn.click()
    })
    await delay(700)
    saveToAll('19_mobile_pengajuan.png', await page.screenshot({ fullPage: false }))

    console.log('\n--- ALL UPDATED MANUAL BOOK SCREENSHOTS SAVED! ---')
  } finally {
    if (browser) await browser.close()
    serverStd.kill('SIGTERM')
    serverDemo.kill('SIGTERM')
  }
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
