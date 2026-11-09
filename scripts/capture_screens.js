import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const APP_URL = 'http://localhost:5180';

const DOCS_ASSETS = path.resolve(__dirname, '../docs/manual-assets');
const PUBLIC_ASSETS = path.resolve(__dirname, '../public/manual-assets');
const ARTIFACT_ASSETS = 'C:\\Users\\USER\\.gemini\\antigravity-ide\\brain\\791ef296-d856-455a-bcad-5eb93affe025\\manual-assets';

for (const dir of [DOCS_ASSETS, PUBLIC_ASSETS, ARTIFACT_ASSETS]) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function saveToAll(fileName, buffer) {
  fs.writeFileSync(path.join(DOCS_ASSETS, fileName), buffer);
  fs.writeFileSync(path.join(PUBLIC_ASSETS, fileName), buffer);
  fs.writeFileSync(path.join(ARTIFACT_ASSETS, fileName), buffer);
  console.log(`[OK] Saved ${fileName} (${buffer.length} bytes) to all asset directories.`);
}

async function run() {
  console.log('Launching headless browser...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    defaultViewport: { width: 1366, height: 768, deviceScaleFactor: 1.5 },
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  const wait = (ms) => new Promise((res) => setTimeout(res, ms));

  try {
    // ==========================================
    // 1. LOGIN SCREENS (UNAUTHENTICATED)
    // ==========================================
    console.log('1. Navigating to Login Screen...');
    await page.goto(APP_URL, { waitUntil: 'networkidle2' });
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'networkidle2' });
    await wait(1200);

    // Fill login dummy input for visual clarity
    await page.evaluate(() => {
      const inputs = document.querySelectorAll('input');
      if (inputs[0]) inputs[0].value = '197805142006041014';
      if (inputs[1]) inputs[1].value = '123456';
    });
    await wait(300);
    let buf = await page.screenshot({ fullPage: false });
    saveToAll('01_login.png', buf);

    // 2. Tab Aktivasi Akun (Register)
    console.log('2. Capturing Tab Aktivasi Akun...');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const regBtn = btns.find((b) => b.textContent.includes('Daftar Akun'));
      if (regBtn) regBtn.click();
    });
    await wait(800);
    await page.evaluate(() => {
      const inputs = document.querySelectorAll('input');
      if (inputs[0]) inputs[0].value = '199001012022031005';
      if (inputs[1]) inputs[1].value = '123456';
      if (inputs[2]) inputs[2].value = '123456';
    });
    await wait(300);
    buf = await page.screenshot({ fullPage: false });
    saveToAll('02_aktivasi_akun.png', buf);

    // 3. Tab Lupa PIN
    console.log('3. Capturing Tab Lupa PIN...');
    // Click Kembali ke Login first
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const backBtn = btns.find((b) => b.textContent.includes('Kembali ke Login'));
      if (backBtn) backBtn.click();
    });
    await wait(500);
    // Click Lupa PIN
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const forgotBtn = btns.find((b) => b.textContent.includes('Lupa PIN'));
      if (forgotBtn) forgotBtn.click();
    });
    await wait(800);
    await page.evaluate(() => {
      const inputs = document.querySelectorAll('input');
      if (inputs[0]) inputs[0].value = '197805142006041014';
      if (inputs[1]) inputs[1].value = '081234567890';
      if (inputs[2]) inputs[2].value = '654321';
    });
    await wait(300);
    buf = await page.screenshot({ fullPage: false });
    saveToAll('03_lupa_pin.png', buf);

    // ==========================================
    // 4. PEGAWAI SCREENS (Achmad Chozin, S.H.)
    // ==========================================
    console.log('Setting Pegawai session...');
    await page.evaluate(() => {
      const pegawaiSession = {
        username: '197805142006041014',
        role: 'pegawai',
        nama: 'Achmad Chozin, S.H.',
        jabatan: 'Sekretaris',
        linkBarcode: ''
      };
      localStorage.setItem('klikcuti_user_session', JSON.stringify(pegawaiSession));
    });

    await page.goto(APP_URL, { waitUntil: 'networkidle2' });
    await wait(1500);

    // 4. Dashboard Pegawai
    console.log('4. Capturing Dashboard Pegawai...');
    buf = await page.screenshot({ fullPage: false });
    saveToAll('04_dashboard_pegawai.png', buf);

    // 5. Kuota Cuti
    console.log('5. Capturing Kuota Cuti...');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('aside button'));
      const btn = btns.find((b) => b.textContent.includes('Informasi Kuota Cuti'));
      if (btn) btn.click();
    });
    await wait(1000);
    buf = await page.screenshot({ fullPage: false });
    saveToAll('05_kuota_cuti.png', buf);

    // 6. Formulir Pengajuan Cuti (Bagian Atas)
    console.log('6. Capturing Formulir Pengajuan Cuti...');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('aside button'));
      const btn = btns.find((b) => b.textContent.includes('Ajukan Permohonan Cuti'));
      if (btn) btn.click();
    });
    await wait(1000);
    buf = await page.screenshot({ fullPage: false });
    saveToAll('06_pengajuan_cuti.png', buf);

    // 7. Formulir Pengajuan Cuti (Scroll Bawah)
    console.log('7. Capturing Formulir Pengajuan Cuti (Bagian Bawah)...');
    await page.evaluate(() => {
      const main = document.querySelector('main');
      if (main) main.scrollTop = 580;
    });
    await wait(800);
    buf = await page.screenshot({ fullPage: false });
    saveToAll('07_pengajuan_cuti_bawah.png', buf);

    // 8. Riwayat Cuti
    console.log('8. Capturing Riwayat Cuti...');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('aside button'));
      const btn = btns.find((b) => b.textContent.includes('Riwayat Pengajuan Cuti'));
      if (btn) btn.click();
    });
    await wait(1000);
    buf = await page.screenshot({ fullPage: false });
    saveToAll('08_riwayat_pengajuan.png', buf);

    // 9. Profil & TTE
    console.log('9. Capturing Profil Pegawai & TTE...');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('aside button'));
      const btn = btns.find((b) => b.textContent.includes('Profil & TTE Digital'));
      if (btn) btn.click();
    });
    await wait(1200);
    buf = await page.screenshot({ fullPage: false });
    saveToAll('09_profil_pegawai.png', buf);

    // ==========================================
    // 10. ADMIN SCREENS (Super Admin)
    // ==========================================
    console.log('Setting Admin session...');
    await page.evaluate(() => {
      const adminSession = {
        username: 'admin',
        role: 'admin',
        nama: 'Administrator Sistem',
        jabatan: 'Super Admin',
        linkBarcode: ''
      };
      localStorage.setItem('klikcuti_user_session', JSON.stringify(adminSession));
    });

    await page.goto(APP_URL, { waitUntil: 'networkidle2' });
    await wait(1500);

    // 10. Admin Persetujuan Cuti
    console.log('10. Capturing Admin Persetujuan...');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('aside button'));
      const btn = btns.find((b) => b.textContent.includes('Verifikasi & Persetujuan'));
      if (btn) btn.click();
    });
    await wait(1000);
    buf = await page.screenshot({ fullPage: false });
    saveToAll('10_admin_persetujuan.png', buf);

    // 11. Modal Keputusan Approval
    console.log('11. Capturing Modal Keputusan Approval...');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const keputusanBtn = btns.find((b) => b.textContent.includes('Keputusan'));
      if (keputusanBtn) keputusanBtn.click();
    });
    await wait(800);
    buf = await page.screenshot({ fullPage: false });
    saveToAll('11_admin_modal_approval.png', buf);

    // Close modal
    await page.evaluate(() => {
      const closeBtn = document.querySelector('div.fixed button');
      if (closeBtn) closeBtn.click();
    });
    await wait(500);

    // 12. Cetak Formulir PNS
    console.log('12. Capturing Cetak Formulir PNS...');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('aside button'));
      const btn = btns.find((b) => b.textContent.includes('Cetak Formulir Cuti'));
      if (btn) btn.click();
    });
    await wait(1200);
    buf = await page.screenshot({ fullPage: false });
    saveToAll('12_admin_cetak_pns.png', buf);

    // 13. Cetak Formulir PPPK
    console.log('13. Capturing Cetak Formulir PPPK...');
    await page.evaluate(() => {
      const selects = Array.from(document.querySelectorAll('select'));
      const formSelect = selects.find((s) => Array.from(s.options).some((o) => o.value === 'PPPK'));
      if (formSelect) {
        formSelect.value = 'PPPK';
        formSelect.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    await wait(1000);
    buf = await page.screenshot({ fullPage: false });
    saveToAll('13_admin_cetak_pppk.png', buf);

    // 14. Master Data - Users
    console.log('14. Capturing Master Users...');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('aside button'));
      const btn = btns.find((b) => b.textContent.includes('Akun Login (Users)'));
      if (btn) btn.click();
    });
    await wait(1000);
    buf = await page.screenshot({ fullPage: false });
    saveToAll('14_admin_master_users.png', buf);

    // 15. Master Data - Pegawai
    console.log('15. Capturing Master Pegawai...');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('aside button'));
      const btn = btns.find((b) => b.textContent.includes('Master Data Pegawai'));
      if (btn) btn.click();
    });
    await wait(1000);
    buf = await page.screenshot({ fullPage: false });
    saveToAll('15_admin_master_pegawai.png', buf);

    // 16. Master Data - Kuota Cuti
    console.log('16. Capturing Master Cuti...');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('aside button'));
      const btn = btns.find((b) => b.textContent.includes('Kuota Cuti Pegawai'));
      if (btn) btn.click();
    });
    await wait(1000);
    buf = await page.screenshot({ fullPage: false });
    saveToAll('16_admin_master_cuti.png', buf);

    // 17. Master Data - Libur Nasional
    console.log('17. Capturing Master Libur...');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('aside button'));
      const btn = btns.find((b) => b.textContent.includes('Hari Libur Nasional'));
      if (btn) btn.click();
    });
    await wait(1000);
    buf = await page.screenshot({ fullPage: false });
    saveToAll('17_admin_master_libur.png', buf);

    // ==========================================
    // 18 & 19. MOBILE VIEWPORTS (SMARTPHONE)
    // ==========================================
    console.log('18. Capturing Mobile Viewport (Beranda)...');
    await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    await page.evaluate(() => {
      const pegawaiSession = {
        username: '197805142006041014',
        role: 'pegawai',
        nama: 'Achmad Chozin, S.H.',
        jabatan: 'Sekretaris',
        linkBarcode: ''
      };
      localStorage.setItem('klikcuti_user_session', JSON.stringify(pegawaiSession));
    });
    await page.goto(APP_URL, { waitUntil: 'networkidle2' });
    await wait(1200);
    buf = await page.screenshot({ fullPage: false });
    saveToAll('18_mobile_beranda.png', buf);

    console.log('19. Capturing Mobile Viewport (Pengajuan Cuti)...');
    await page.evaluate(() => {
      const navButtons = Array.from(document.querySelectorAll('nav button'));
      const ajukanBtn = navButtons.find((b) => b.textContent.includes('Ajukan'));
      if (ajukanBtn) ajukanBtn.click();
    });
    await wait(1000);
    buf = await page.screenshot({ fullPage: false });
    saveToAll('19_mobile_pengajuan.png', buf);

    console.log('\n--- ALL 19 SCREENSHOTS PERFECTLY CAPTURED AND SAVED! ---');
  } catch (err) {
    console.error('Error during screenshot capture:', err);
  } finally {
    await browser.close();
  }
}

run();
