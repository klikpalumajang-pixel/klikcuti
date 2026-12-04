# Panduan Persiapan & Distribusi Aplikasi KlikCuti ke Instansi Lain (Anti Cross-Data)

Dokumen ini merupakan panduan teknis langkah demi langkah yang wajib dijalankan **sebelum membagikan atau memasang (deploy) aplikasi KlikCuti ke instansi / satuan kerja lain** di luar Pengadilan Agama Lumajang.

Tujuan utama panduan ini adalah menjamin:
1. **Nol Cross-Data (Isolasi Total 100%)**: Database, pengajuan cuti, kuota pegawai, akun login, dan notifikasi WhatsApp instansi baru tidak tercampur dengan milik PA Lumajang.
2. **Keamanan Kredensial & Kuota API**: Kunci Supabase, token Fonnte WhatsApp Gateway, dan tautan Spreadsheet milik PA Lumajang tidak ikut terpakai oleh instansi lain.
3. **Kesiapan Identitas Satker Baru**: Nama Pengadilan Agama, tahun berjalan kuota cuti, format nomor surat dinas, kop laporan, dan pejabat penandatangan sesuai dengan instansi penerima.

---

## Arsitektur Isolasi yang Disarankan

Untuk mencegah risiko *cross-data* antar instansi secara mutlak, gunakan model **Dedicated Single-Tenant per Satuan Kerja**:

> **1 Instansi / Satker = 1 Project Supabase + 1 Hosting (Vercel/Server) + 1 Token Fonnte WA + 1 Repositori/Salinan Rilis Bersih**

Jangan pernah membagikan URL aplikasi aktif milik PA Lumajang atau Project URL & Anon Key Supabase PA Lumajang untuk dipakai bersama oleh instansi lain.

---

## Tahap 1: Pembersihan Kode & Kredensial PA Lumajang (Sebelum Dibagikan)

Sebelum mengarsipkan ZIP atau melakukan *clone* repositori untuk instansi lain, pastikan titik-titik berikut sudah dibersihkan:

### 1.1 Hapus Fallback Hardcoded Supabase PA Lumajang
- **File:** `src/lib/supabase.js` (baris 4–5)
- **Masalah:** Variabel `supabaseUrl` dan `supabaseAnonKey` masih memiliki nilai cadangan (*fallback*) hardcoded menuju Supabase milik PA Lumajang. Jika instansi lain lupa mengatur `.env`, aplikasi mereka akan otomatis membaca dan menulis ke database PA Lumajang.
- **Tindakan Wajib:** Ubah menjadi murni membaca *environment variable* tanpa fallback milik PA Lumajang:
  ```js
  const supabaseUrl = env.VITE_SUPABASE_URL || ''
  const supabaseAnonKey = env.VITE_SUPABASE_ANON_KEY || ''
  ```

### 1.2 Hapus Hardcoded Google Spreadsheet ID (`Sync DB`)
- **File:** `src/services/api.js` (baris 3036)
- **Masalah:** Konstanta `SPREADSHEET_ID` masih mengarah ke Google Spreadsheet milik PA Lumajang. Jika Admin instansi lain menekan tombol **Sync** di header atas, data `Master_Cuti` dan `Pengajuan_Cuti` milik PA Lumajang akan tertarik ke database mereka.
- **Tindakan Wajib:**
  - Kosongkan `SPREADSHEET_ID`, atau ambil dari variabel lingkungan `VITE_SPREADSHEET_ID`, atau nonaktifkan tombol **Sync** pada `Navbar.jsx` jika instansi lain tidak memakai sinkronisasi Google Sheets.

### 1.3 Hapus Fallback Token Fonnte WhatsApp PA Lumajang
- **File:** `src/services/api.js` (baris 1614)
- **Masalah:** `FONNTE_TOKEN` masih memiliki nilai fallback token milik PA Lumajang. Jika instansi lain tidak mengisi `VITE_FONNTE_TOKEN`, pesan WA mereka akan memotong kuota dan terkirim dari perangkat WA PA Lumajang.
- **Tindakan Wajib:** Ubah fallback menjadi string kosong `''` agar murni menggunakan `VITE_FONNTE_TOKEN` dari `.env` instansi tujuan:
  ```js
  const FONNTE_TOKEN =
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_FONNTE_TOKEN) ||
    (typeof process !== 'undefined' && process.env?.VITE_FONNTE_TOKEN) ||
    ''
  ```

### 1.4 Jangan Sertakan File Kredensial & Build Lokal
Saat membagikan folder proyek ke instansi lain, **hapus / kecualikan** file dan folder berikut:
- `.env` (berisi kunci Supabase & token Fonnte PA Lumajang)
- `.env.local` (berisi token CLI Vercel)
- `.vercel/` (tautan proyek Vercel milik PA Lumajang)
- `dist/` & `node_modules/` (instansi tujuan akan menjalankan `npm install` dan `npm run build` ulang)
- Folder `scratch/` (berisi skrip uji coba/migrasi internal PA Lumajang)

Pastikan file `.env.example` tetap disertakan sebagai templat konfigurasi bagi instansi penerima.

### 1.5 Bersihkan Data Contoh (`INITIAL_*`) di Kode Klien
- **File:** `src/services/api.js` (baris 9–700)
- **Masalah:** Array `INITIAL_PEGAWAI`, `INITIAL_USERS`, `INITIAL_MASA_KERJA`, `INITIAL_MASTER_CUTI`, `INITIAL_PETUGAS_CUTI`, `INITIAL_ATASAN_PNS`, `INITIAL_ATASAN_PPPK`, `INITIAL_PEMBERI_CUTI`, `INITIAL_PENERIMA_NOTIFIKASI`, dan `INITIAL_PENGAJUAN` masih berisi data pegawai dan nomor WA PA Lumajang.
- **Tindakan Wajib:** Kosongkan array seed pegawai/pengajuan/pejabat tersebut (sisakan hanya akun default `admin` pada `INITIAL_USERS` dan daftar libur nasional pada `INITIAL_MASTER_LIBUR`) agar mode offline/local fallback tidak pernah menampilkan data PA Lumajang.

---

## Tahap 2: Penyesuaian Kode Satker, Surat, & Kop Laporan

Meskipun nama satuan kerja pada Dashboard dan tahun berjalan pada menu Informasi Kuota Cuti sudah dapat diubah langsung oleh Admin melalui antarmuka web, beberapa bagian di bawah ini masih bersifat spesifik dan perlu disesuaikan:

1. **Kode Satker Nomor Surat (`W13-A8`):**
   - **File:** `src/components/AdminPersetujuan.jsx` (baris 118, 533, 544)
   - Format tombol otomatis nomor surat saat ini memakai `xxxx/KPA.W13-A8/KP5.3/...` dan `xxxx/SEK.W13-A8/KP5.3/...`.
   - Ganti `W13-A8` sesuai kode satker Pengadilan Agama tujuan (atau sediakan di pengaturan aplikasi).

2. **Kop Surat & Penandatangan Statis pada Rekapitulasi Cuti:**
   - **File:** `src/components/AdminRekapitulasi.jsx` (baris 1274–1290 dan 1466–1490)
   - Bagian kop cetak laporan masih mencantumkan *Pengadilan Tinggi Agama Surabaya* dan alamat jalan PA Lumajang, serta blok tanda tangan masih mencantumkan nama/NIP pejabat PA Lumajang secara statis.
   - Sesuaikan nama PTA tingkat banding, alamat instansi, serta nama/NIP Sekretaris, Kasubbag Kepegawaian, dan Analis SDM Aparatur dengan pejabat instansi tujuan.

3. **Buku Panduan & Aset Dokumentasi (Opsional):**
   - File `MANUAL_BOOK.md` dan `docs/MANUAL_BOOK.md` dapat disesuaikan apabila instansi tujuan ingin mengganti nama/tangkapan layar contoh PA Lumajang.

---

## Tahap 3: Penyiapan Database Supabase Baru di Instansi Tujuan

Instansi penerima **wajib membuat Project Supabase baru** (gratis/pro di [supabase.com](https://supabase.com)), lalu menjalankan skrip SQL pada **SQL Editor**:

1. Buka file `schema.sql` dan **hapus** bagian data contoh pegawai/KGB PA Lumajang (baris 345 ke bawah yang berisi NIP pegawai PA Lumajang).
2. Pastikan tabel-tabel berikut berhasil dibuat beserta RLS (*Row Level Security*):
   - `users` (termasuk akun default `admin` dan baris konfigurasi `__cfg_tahun_kuota` & `__cfg_nama_instansi` dengan `role = 'config'`)
   - `pegawai`
   - `masa_kerja`
   - `master_cuti`
   - `master_libur` (isi hari libur nasional & cuti bersama tahun berjalan)
   - `pengajuan_cuti`
   - `petugas_cuti`
   - `atasan_pns`
   - `atasan_pppk`
   - `pemberi_cuti`
   - `penerima_notifikasi` (daftar pejabat/staf penerima notifikasi WA saat pengajuan masuk)
3. Pastikan *trigger* `handle_new_pegawai` dan `handle_update_pegawai_nama` aktif agar setiap penambahan pegawai otomatis membuatkan akun login, baris masa kerja, dan kuota cuti.
4. Pastikan **Project URL** dan **Anon Public Key** diambil dari menu **Project Settings → API** pada Supabase milik instansi tujuan tersebut.

---

## Tahap 4: Konfigurasi Environment & Deploy Hosting

Buat file `.env` (untuk lokal) dan atur **Environment Variables** pada Vercel / hosting instansi tujuan dengan nilai milik mereka sendiri:

```env
VITE_SUPABASE_URL=https://<project-ref-instansi-baru>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon-key-instansi-baru>
VITE_FONNTE_TOKEN=<token-fonnte-wa-instansi-baru>
```

Kemudian lakukan deploy atau jalankan build produksi:
```bash
npm install
npm run build
```

---

## Tahap 5: Setup Awal oleh Admin Instansi Tujuan (Setelah Aplikasi Live)

Setelah aplikasi berhasil dibuka di URL baru, minta Admin kepegawaian instansi penerima menjalankan urutan berikut:

1. **Login sebagai Administrator:**
   - Masuk menggunakan username `admin` dan PIN default `123456`.
   - **Segera ubah PIN default `123456`** melalui menu **Kelola Master Data → Akun Login (Users)** demi keamanan.
2. **Atur Nama Pengadilan Agama & Tahun Berjalan:**
   - Di menu **Dashboard Pengantar**, klik tombol **`Ubah`** pada badge satuan kerja, ketik nama Pengadilan Agama mereka (misal: *Pengadilan Agama ...*), lalu klik **Simpan Satker**. Perubahan ini langsung tersimpan di Supabase Cloud dan berlaku untuk seluruh pegawai.
   - Di menu **Informasi Kuota Cuti**, klik **`Ubah Tahun`** untuk memastikan tahun kuota aktif sesuai tahun berjalan (misal `2026`).
3. **Isi 10 Master Data Instansi Baru:**
   - **Master Data Pegawai**: Impor/input seluruh data ASN (PNS & PPPK) instansi tujuan beserta NIP, No. WA aktif, Jabatan, Golongan, Unit Kerja, dan Jenis Kepegawaian.
   - **Masa Kerja Pegawai**: Sesuaikan tahun/bulan masa kerja dan TMT masing-masing pegawai.
   - **Kuota Cuti Pegawai**: Sesuaikan hak cuti tahunan `n`, `n-1`, `n-2` serta sisa yang sudah diambil.
   - **Hari Libur Nasional**: Periksa/tambahkan tanggal merah & cuti bersama tahun berjalan.
   - **Petugas Cuti (Paraf)**, **Atasan PNS**, **Atasan PPPK**, dan **Pejabat Pemberi Cuti**: Isi sesuai struktur pimpinan di instansi tujuan.
   - **Pengaturan Notifikasi (WA)**: Daftarkan nomor WA Kasubbag Kepegawaian / Analis SDM / Sekretaris instansi tujuan dan lakukan **Tes Kirim WA** untuk memastikan koneksi Fonnte berjalan.

---

## Tahap 6: Checklist Uji Verifikasi Anti Cross-Data

Sebelum membagikan link aplikasi kepada seluruh pegawai di instansi baru, lakukan pengujian cepat berikut:

- [ ] **Cek Status Koneksi:** Klik indikator *Supabase Cloud* di pojok kanan atas dan pastikan terhubung tanpa error.
- [ ] **Cek Daftar Pegawai:** Buka *Master Data Pegawai* — pastikan hanya berisi pegawai instansi tujuan (tidak ada satupun nama/NIP pegawai PA Lumajang).
- [ ] **Cek Identitas Tampilan:** Pastikan nama Pengadilan Agama pada Dashboard, formulir cetak, dan QR Code sudah berubah ke nama instansi baru.
- [ ] **Cek Pengajuan & Notifikasi WA:** Uji ajukan 1 permohonan cuti percobaan; pastikan notifikasi WA masuk ke nomor pengelola instansi baru (bukan ke PA Lumajang), lalu hapus pengajuan percobaan tersebut.
- [ ] **Cek Persetujuan & Cetak Form:** Pastikan format nomor surat (`KPA`/`SEK`) dan kop formulir cetak A4 sudah sesuai kode satker instansi baru.
- [ ] **Cek Keamanan Admin:** Pastikan PIN `admin` tidak lagi `123456` dan coba login menggunakan 1 akun pegawai biasa untuk memastikan menu Panel Admin tidak dapat diakses oleh pegawai.
