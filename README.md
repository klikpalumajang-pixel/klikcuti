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
   - **Notifikasi WhatsApp Otomatis**: Terintegrasi gateway Fonnte server-side (`/api/fonnte`) dan tombol pesan WhatsApp ke Verifikator / Kepegawaian.

4. **Layanan Izin Keluar Kantor (Hakim PERMA 7/2016 & ASN)**:
   - Menu expandable **Izin Keluar** (*Izin Keluar Hakim* & *Izin Keluar ASN*) pada Menu Utama.
   - Dropdown pejabat pemberi izin menyaring **Ketua** dan **Wakil Ketua** (auto Jabatan untuk Hakim tanpa NIP Pejabat & tanpa No. HP; auto Jabatan & NIP Pejabat untuk ASN), serta menampilkan kolom **Hari** otomatis.
   - Klik tombol pengajuan otomatis menyimpan ke Supabase dan mengirim notifikasi WhatsApp ke **Pejabat terpilih (Ketua/Wakil Ketua)**, **Admin**, dan **Kasubag Kepegawaian** tanpa pengiriman manual.
   - Tab **Riwayat & Cetak** untuk memantau status approval dan mencetak formulir yang telah disetujui.

5. **Verifikasi & Persetujuan Terpadu (Panel Admin)**:
   - Menu **Verifikasi & Persetujuan** mencakup dua tab: **Persetujuan Cuti** dan **Persetujuan Izin Keluar**.
   - Pada *Persetujuan Cuti*: keputusan *Disetujui, Ada Perubahan, Ditangguhkan, Ditolak*, generator nomor surat (`KPA`/`SEK`), pemotongan & pengembalian kuota otomatis (`n-2 → n-1 → n`), edit, dan hapus.
   - Pada *Persetujuan Izin Keluar*: verifikasi *Disetujui / Ditolak* dengan WA notifikasi otomatis ke pemohon, tombol **Edit** data izin keluar, serta **Hapus**.

6. **Cetak Formulir Resmi (Cuti Standar BKN/MA & Izin Keluar)**:
   - Sub-menu **Cetak Formulir → Formulir Cuti**: format siap A4 untuk blangko Cuti PNS dan Cuti PPPK lengkap dengan 4 QR Code TTE (*Pemohon, Atasan Langsung, Paraf Petugas Cuti, Pejabat Pemberi Cuti*).
   - Sub-menu **Cetak Formulir → Formulir Izin Keluar**: format siap A4 sesuai template resmi **Izin Keluar Hakim (PERMA 7/2016)** dan **Izin Keluar ASN**, lengkap dengan Kop Surat satker dinamis dan TTE digital.

7. **Manajemen 9 Master Data, Rekapitulasi, & Informasi Pencipta**:
   - CRUD lengkap: Akun (Users), Pegawai, Masa Kerja, Kuota Cuti, Hari Libur (pemilih kalender interaktif), Petugas Cuti, Atasan PNS, Atasan PPPK, dan Pejabat Pemberi Cuti.
   - **Rekapitulasi Cuti**: rekap bulanan/tahunan, ekspor CSV, serta Berita Acara Rekapitulasi Sisa Cuti Akhir Desember.
   - **Pengaturan Notifikasi (WA)**: konfigurasi token Fonnte terenkripsi AES-256-GCM, penerima pengajuan/persetujuan, dan pratinjau format pesan.
   - **Informasi Pencipta**: menu khusus pada Menu Utama yang menampilkan profil pencipta dan pernyataan perlindungan hak cipta.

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
| `izin_keluar` | Transaksi permohonan izin keluar kantor (Hakim & ASN) | `id_izin` (VARCHAR) | `kategori` (`Hakim`/`ASN`), `tanggal_izin`, `nip`, `jam_keluar`, `jam_kembali`, `keperluan`, `nama_pejabat`, `status_approval`, dll. |
| `petugas_cuti` | Petugas yang memparaf cuti | `id` (BIGSERIAL) | `nip`, `nama_pegawai`, `jabatan` |
| `atasan_pns` | Daftar atasan langsung PNS | `id` (BIGSERIAL) | `nama_pegawai`, `nip` |
| `atasan_pppk` | Daftar atasan langsung PPPK | `id` (BIGSERIAL) | `nama_pegawai`, `nip` |
| `pemberi_cuti` | Daftar pejabat pemberi cuti | `id` (BIGSERIAL) | `nama_pegawai`, `nip` |
| `penerima_notifikasi` | Daftar penerima notifikasi WhatsApp | `id` (BIGSERIAL) | `nip`, `nama`, `jabatan`, `no_hp`, `is_active`, `tipe_notif` |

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

## 🔑 Akun Pengguna Uji Coba (Mode Demo)

Pada mode demo (`npm run dev:demo` / `.env.demo`), login dapat dilakukan 1-klik dengan PIN default `123456`:

| Role | Username / NIP | PIN / Password | Keterangan |
| :--- | :--- | :--- | :--- |
| **Admin Demo** | `admin` | `123456` | Akses penuh: Verifikasi & Persetujuan (Cuti & Izin Keluar), Cetak Formulir, Rekapitulasi, Pengaturan WA, & 9 Master Data |
| **Hakim Demo** | `197906122005021007` | `123456` | Drs. H. Ridwan Hakim, M.H. — uji coba Izin Keluar Hakim (PERMA 7/2016) & Cuti |
| **Pegawai PNS Demo** | `199204152019031005` | `123456` | Budi Santoso, S.H. — uji coba Cuti PNS & Izin Keluar ASN |
| **Pegawai PPPK Demo** | `199509082024212006` | `123456` | Dewi Lestari, A.Md. — uji coba Cuti PPPK & Izin Keluar ASN |

> Untuk persiapan dan penyebaran aplikasi produksi di satuan kerja baru, ikuti langkah lengkap di [`PANDUAN_PERSIAPAN_INSTANSI_LAIN.md`](PANDUAN_PERSIAPAN_INSTANSI_LAIN.md).

---

## 📁 Struktur Direktori Proyek

```text
klikcuti/
├── public/
│   ├── logo-klikcuti.png       # Logo aplikasi Klikcuti
│   ├── logo_instansi.png       # Logo Pengadilan Agama Lumajang
│   └── dashboard-klikcuti.jpeg # Banner visual beranda aplikasi (3168x1344)
├── api/
│   └── fonnte.js                       # Serverless proxy Fonnte WA & enkripsi AES-256-GCM
├── src/
│   ├── components/
│   │   ├── AdminCetak.jsx              # Panel admin cetak Formulir Cuti & Formulir Izin Keluar
│   │   ├── AdminMasterCrud.jsx         # Panel admin kelola 9 master data
│   │   ├── AdminPersetujuan.jsx        # Panel verifikasi Cuti & pengalih Izin Keluar
│   │   ├── AdminPersetujuanIzinKeluar.jsx # Panel approval, edit, & hapus Izin Keluar
│   │   ├── AdminRekapitulasi.jsx       # Panel rekapitulasi bulanan/tahunan & akhir Desember
│   │   ├── BottomNav.jsx               # Navigasi bawah untuk smartphone (iOS/Android)
│   │   ├── CetakFormulir.jsx           # Template cetak A4 cuti PNS/PPPK dengan 4 QR TTE
│   │   ├── CetakIzinKeluar.jsx         # Template cetak A4 Izin Keluar Hakim (PERMA 7/2016) & ASN
│   │   ├── DashboardTab.jsx            # Beranda & ringkasan kuota + identitas satker dinamis
│   │   ├── InformasiPenciptaTab.jsx    # Halaman khusus Informasi Pencipta KlikCuti
│   │   ├── IzinKeluarTab.jsx           # Form pengajuan & riwayat Izin Keluar Hakim / ASN
│   │   ├── KetentuanCutiTab.jsx        # Perhitungan Cuti Tahunan & simulator N-2 → N-1 → N
│   │   ├── KuotaTab.jsx                # Halaman informasi kuota cuti tahunan & lainnya
│   │   ├── LoginView.jsx               # Layar login & akses cepat mode demo
│   │   ├── Navbar.jsx                  # Header navigasi desktop & mobile
│   │   ├── PengajuanTab.jsx            # Form pengajuan cuti + WhatsApp notification
│   │   ├── PengaturanNotifikasiTab.jsx # Pengaturan gateway WA, penerima, & pratinjau pesan
│   │   ├── ProfilTab.jsx               # Profil pegawai, TTE QR Code, & ganti PIN
│   │   ├── RiwayatTab.jsx              # Riwayat pengajuan cuti pemohon
│   │   └── Sidebar.jsx                 # Sidebar navigasi desktop & drawer mobile
│   ├── lib/
│   │   ├── demoData.js                 # Dataset fiktif lengkap untuk mode demo terisolasi
│   │   ├── supabase.js                 # Inisialisasi Supabase client (@supabase/supabase-js)
│   │   └── utils.js                    # Fungsi helper: kalkulasi tanggal, masa kerja, hash, QR
│   ├── services/
│   │   └── api.js                      # Service layer Supabase + Mock/Demo fallback lengkap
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
