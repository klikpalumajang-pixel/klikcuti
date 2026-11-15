# KlikCuti (Kanal Layanan Informasi Kepegawaian untuk Cuti)
### Pengadilan Agama Lumajang — Versi Modern (React + Vite + Tailwind CSS + Supabase)

Proyek ini merupakan hasil migrasi dan modernisasi menyeluruh dari aplikasi lama yang sebelumnya berbasis **Google Apps Script (GAS)** dan **Google Sheets** menjadi aplikasi web modern berstandar industri dengan teknologi **React 19, Vite, Tailwind CSS, dan Supabase Database**.

Aplikasi ini dirancang responsif secara penuh sehingga dapat dibuka dengan nyaman di **HP (iOS & Android)** menggunakan *Bottom Navigation Bar* maupun di **Laptop / Komputer Desktop** dengan *Sidebar Navigation*.

---

## 📋 Daftar Isi
1. [Fitur-Fitur Utama](#-fitur-fitur-utama)
2. [Analisis Struktur Tabel & Skema Database](#-analisis-struktur-tabel--skema-database)
3. [Panduan Setup Supabase](#-panduan-setup-supabase)
4. [Konfigurasi Environment (.env)](#-konfigurasi-environment-env)
5. [Cara Menjalankan Aplikasi](#-cara-menjalankan-aplikasi)
6. [Akun Pengguna Default (Uji Coba)](#-akun-pengguna-default-uji-coba)
7. [Struktur Direktori Proyek](#-struktur-direktori-proyek)

---

## 🚀 Fitur-Fitur Utama

1. **Autentikasi Pegawai & Administrator**:
   - Login menggunakan NIP (18 digit) atau `admin` dan PIN (default: `123456`).
   - Aktivasi Akun (Registrasi) untuk pegawai baru yang terdaftar di master pegawai.
   - Fitur Lupa PIN / Reset PIN dengan verifikasi nomor WhatsApp.
   - Pengecekan status kepegawaian (Aktif, Non Aktif, Mutasi).

2. **Dashboard & Informasi Kuota Cuti**:
   - Menghitung hak cuti tahunan dengan rumus baku kepegawaian:  
     $$\text{Total Hak} = (n-2) + (n-1) + (n)$$
   - Menampilkan sisa hak cuti tahun berjalan $(n)$, sisa tahun lalu $(n-1)$, dan sisa 2 tahun lalu $(n-2)$.
   - Menampilkan kuota dan sisa cuti lainnya:
     - Cuti Sakit (Hak: 14 hari)
     - Cuti Alasan Penting (Hak: 30 hari)
     - Cuti Besar / Haji (Hak: 90 hari)
     - Cuti Melahirkan (Hak: 90 hari)
     - Cuti Di Luar Tanggungan Negara / CLTN (Hak: 1096 hari / 3 tahun)
   - Barcode QR Tanda Tangan Digital (TTE) terintegrasi langsung di aplikasi.

3. **Formulir Pengajuan Cuti Interaktif**:
   - Auto-fill identitas pemohon: Nama, Jabatan, Golongan, Unit Kerja, dan Masa Kerja otomatis.
   - **Perhitungan Masa Kerja Presisi**: Dihitung secara matematis dari tanggal TMT hingga tanggal pengajuan cuti.
   - **Kalkulasi Hari Kerja Otomatis**: Menghitung lama cuti secara akurat dengan mengecualikan hari Sabtu, Minggu, serta tanggal libur nasional pada tabel `master_libur`.
   - Dropdown Atasan Langsung dinamis (otomatis difilter sesuai status Blangko PNS / PPPK) dan Pejabat Pemberi Cuti beserta auto-fill NIP.
   - Upload file bukti / surat dokter (maks 2MB).
   - Validasi bentrok tanggal (overlap check) dan validasi sisa kuota sebelum permohonan dikirim.
   - **Notifikasi WhatsApp Otomatis**: Terintegrasi tombol pesan WhatsApp ke Analis SDM dan Sekretaris.

4. **Verifikasi & Persetujuan Cuti (Panel Admin)**:
   - Antrean pengajuan cuti pegawai yang masuk.
   - Keputusan persetujuan: *Disetujui, Ada Perubahan, Ditangguhkan, Ditolak*.
   - Generator format Nomor Surat Cuti resmi:
     - Format KPA: `xxxx/KPA.W13-A8/KP5.3/X/2026`
     - Format SEK: `xxxx/SEK.W13-A8/KP5.3/X/2026`
   - **Pemotongan & Pengembalian Kuota Otomatis**: Jika disetujui, kuota otomatis terpotong (dari $n-2 \to n-1 \to n$). Jika status dibatalkan/ditolak, kuota otomatis dikembalikan.
   - Fitur Edit dan Hapus pengajuan oleh admin.

5. **Cetak Formulir Cuti Resmi (Standar BKN / Mahkamah Agung)**:
   - Format standar cetak siap A4 untuk blangko Cuti PNS dan Cuti PPPK.
   - Menampilkan 4 QR Code Tanda Tangan Digital (TTE) resmi:
     1. TTE Pemohon
     2. TTE Atasan Langsung
     3. Paraf QR Petugas Cuti (Kepegawaian)
     4. TTE Pejabat Pemberi Cuti
   - Tombol print langsung yang otomatis mengatur layout cetak browser.

6. **Manajemen 9 Master Data (Panel Admin)**:
   - CRUD lengkap: Akun (Users), Pegawai, Masa Kerja, Kuota Cuti, Hari Libur, Petugas Cuti, Atasan PNS, Atasan PPPK, dan Pejabat Pemberi Cuti.
   - Kolom kalkulasi otomatis (Total Masa Kerja Saat Ini dan Sisa Kuota Cuti).

---

## 🗄️ Analisis Struktur Tabel & Skema Database

Seluruh logika tabel Google Sheets lama telah dikonversi menjadi skema database relasional PostgreSQL di Supabase melalui file [`schema.sql`](file:///c:/Users/USER/Documents/klikcuti/schema.sql):

| Nama Tabel Supabase | Deskripsi Tabel | Primary Key | Kolom Kunci / Keterangan |
| :--- | :--- | :--- | :--- |
| `pegawai` | Master data seluruh aparatur | `nip` (VARCHAR) | `nama_pegawai`, `no_wa`, `jabatan`, `golongan`, `unit_kerja`, `link_barcode_ttd`, `jenis_kepegawaian`, `status` |
| `users` | Akun autentikasi login | `id` (UUID) | `username` (NIP/admin, UNIQUE), `password` (Hash SHA-256), `role` (`pegawai`/`admin`) |
| `masa_kerja` | Data dasar masa kerja & TMT | `nip` (VARCHAR) | `masa_kerja_tahun`, `masa_kerja_bulan`, `tmt` (DATE) |
| `master_cuti` | Kuota & pencatatan cuti yang diambil | `nip` (VARCHAR) | `n`, `n_1`, `n_2`, `kuota_besar`, `kuota_sakit`, `kuota_melahirkan`, `kuota_penting`, `kuota_cltn`, `diambil_n`, dll. |
| `master_libur` | Hari libur nasional & cuti bersama | `id` (BIGSERIAL) | `tanggal_libur` (DATE, UNIQUE), `keterangan` |
| `pengajuan_cuti` | Transaksi permohonan cuti | `id_cuti` (VARCHAR) | `tanggal_pengajuan`, `nip`, `mulai`, `sampai`, `lama_cuti`, `jenis_cuti`, `status_approval`, `no_surat`, dll. |
| `petugas_cuti` | Petugas yang memparaf cuti | `id` (BIGSERIAL) | `nip`, `nama_pegawai`, `jabatan` |
| `atasan_pns` | Daftar atasan langsung PNS | `id` (BIGSERIAL) | `nama_pegawai`, `nip` |
| `atasan_pppk` | Daftar atasan langsung PPPK | `id` (BIGSERIAL) | `nama_pegawai`, `nip` |
| `pemberi_cuti` | Daftar pejabat pemberi cuti | `id` (BIGSERIAL) | `nama_pegawai`, `nip` |

---

## 🛠️ Panduan Setup Supabase

1. Buka [Supabase Dashboard](https://supabase.com/dashboard) dan buat project baru (atau gunakan project yang sudah ada).
2. Di menu navigasi sebelah kiri Supabase, klik **SQL Editor**.
3. Klik **New query**, lalu salin dan tempelkan seluruh isi file [`schema.sql`](file:///c:/Users/USER/Documents/klikcuti/schema.sql).
4. Klik tombol **Run** untuk mengeksekusi skrip SQL. Seluruh tabel, index, trigger inisialisasi pegawai otomatis, RLS policies, dan initial seed data akan langsung terpasang.
5. Masuk ke **Project Settings** $\to$ **API**, lalu catat:
   - **Project URL**
   - **Project API keys** (pilih yang **`anon` / `public`**)

---

## ⚙️ Konfigurasi Environment (.env)

Buat atau perbarui file `.env` di root direktori proyek ini (contoh tersedia di `.env.example`):

```env
VITE_SUPABASE_URL=https://xxxxxxxxxxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

> **Catatan Mode Demo / Mock Offline:**  
> Jika URL Supabase belum diisi, aplikasi Klikcuti akan **secara otomatis berjalan dalam Mode Demo / Local Storage Mock** dengan data contoh lengkap! Anda dapat langsung login dan mencoba semua fiturnya tanpa ada pesan error crash. Begitu variabel `.env` diisi, aplikasi akan langsung berpindah menggunakan koneksi Supabase Cloud secara otomatis.

---

## 💻 Cara Menjalankan Aplikasi

Pastikan Node.js sudah terpasang di komputer Anda.

1. **Install dependensi (jika belum):**
   ```bash
   npm install
   ```

2. **Jalankan server pengembangan (Development):**
   ```bash
   npm run dev
   ```
   Buka peramban di `http://localhost:5173/`.

3. **Build produksi (Production bundle):**
   ```bash
   npm run build
   ```

---

## 🔑 Akun Pengguna Default (Uji Coba)

| Role | Username / NIP | PIN / Password | Keterangan |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `admin` | `123456` | Memiliki akses penuh ke panel persetujuan, cetak formulir, dan 9 master data |
| **Pegawai (Sekretaris)** | `197805142006041014` | `123456` | Achmad Chozin, S.H. (Masa kerja 18 thn 2 bln) |
| **Pegawai (Analis SDM)** | `199411262019032008` | `123456` | Nindyra Ayu Sagita, S.Sos. |
| **Pegawai (Kasubbag Ortala)** | `197011061994032004` | `123456` | Mas Khabibah Nur, S.H. |
| **Pegawai (Prakom)** | `199001012022031005` | `123456` | Budi Santoso, S.Kom. |

---

## 📁 Struktur Direktori Proyek

```text
klikcuti/
├── public/
│   ├── logo-klikcuti.png       # Logo aplikasi Klikcuti
│   ├── logo_instansi.png       # Logo Pengadilan Agama Lumajang
│   └── dashboard-klikcuti.jpeg # Banner visual beranda aplikasi (3168x1344)
├── src/
│   ├── components/
│   │   ├── AdminCetak.jsx      # Panel admin cetak formulir cuti
│   │   ├── AdminMasterCrud.jsx # Panel admin kelola 9 master data
│   │   ├── AdminPersetujuan.jsx# Panel antrean verifikasi & keputusan cuti
│   │   ├── BottomNav.jsx       # Navigasi bawah untuk smartphone (iOS/Android)
│   │   ├── CetakFormulir.jsx   # Template cetak A4 resmi BKN / MA dengan 4 QR TTE
│   │   ├── DashboardTab.jsx    # Beranda pengantar & info ringkas
│   │   ├── KuotaTab.jsx        # Halaman informasi kuota cuti tahunan & lainnya
│   │   ├── LoginView.jsx       # Layar login, aktivasi akun, & reset PIN
│   │   ├── Navbar.jsx          # Header navigasi desktop & mobile
│   │   ├── PengajuanTab.jsx    # Form pengajuan cuti + WhatsApp notification
│   │   ├── ProfilTab.jsx       # Profil pegawai & TTE QR Code besar
│   │   ├── RiwayatTab.jsx      # Riwayat pengajuan cuti pemohon
│   │   └── Sidebar.jsx         # Sidebar navigasi desktop & drawer mobile
│   ├── lib/
│   │   ├── supabase.js         # Inisialisasi Supabase client (@supabase/supabase-js)
│   │   └── utils.js            # Fungsi helper: kalkulasi tanggal, masa kerja, hash, QR
│   ├── services/
│   │   └── api.js              # Service layer Supabase + Mock fallback lengkap
│   ├── App.jsx                 # Komponen utama & state management
│   ├── index.css               # Styling Tailwind CSS & print media query
│   └── main.jsx                # Entry point aplikasi
├── .env.example                # Panduan konfigurasi Supabase
├── index.html                  # HTML template dengan viewport mobile & PWA meta tags
├── package.json                # Dependensi proyek
├── schema.sql                  # Skrip SQL lengkap untuk Supabase SQL Editor
└── vite.config.js              # Konfigurasi Vite & Tailwind CSS
```

---
Dibuat dengan dedikasi untuk **Pengadilan Agama Lumajang** — &copy; bangQo-2026.
