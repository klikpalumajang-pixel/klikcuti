# Panduan Persiapan & Distribusi Aplikasi KlikCuti ke Instansi Lain (Anti Cross-Data)

Dokumen ini merupakan panduan teknis langkah demi langkah untuk menyiapkan **aplikasi KlikCuti** pada **instansi / satuan kerja baru** di luar PA Lumajang agar berjalan lancar dengan isolasi data total (**nol cross-data**).

---

## Status Kesiapan Source Code (Bersih & Siap Multi-Instansi)

Source code aplikasi KlikCuti ini **sudah dikonfigurasi bersih** agar aman dibagikan ke instansi lain:
- Tidak ada lagi *hardcoded fallback* URL atau Anon Key Supabase PA Lumajang di [src/lib/supabase.js](src/lib/supabase.js) (wajib disetel melalui `.env` / Environment Variables).
- Tidak ada lagi *hardcoded* Token Fonnte WhatsApp maupun ID Google Spreadsheet PA Lumajang di [src/services/api.js](src/services/api.js) (seluruhnya membaca dari `.env`).
- Data awal (`INITIAL_*` pada `src/services/api.js` dan [schema.sql](schema.sql)) sudah bersih tanpa NIP, nama, pengajuan, maupun nomor WA pegawai PA Lumajang.
- Aplikasi sudah dilengkapi menu **Perhitungan Cuti Tahunan** (di bawah *Dashboard*) yang menjelaskan **Ketentuan Penggunaan Cuti Tahunan** beserta urutan pemotongan otomatis (`N-2 → N-1 → N`) dan simulator interaktif.
- Aplikasi sudah dilengkapi modul **Izin Keluar Kantor** (*Izin Keluar Hakim* sesuai PERMA Nomor 7 Tahun 2016 & *Izin Keluar ASN* di *Menu Utama*), persetujuan dan fitur **Edit** di menu **Verifikasi & Persetujuan** (*tab Persetujuan Izin Keluar*), **Cetak Formulir** terpadu (*Formulir Cuti* & *Formulir Izin Keluar*), notifikasi WhatsApp otomatis (ke Ketua/Wakil Ketua terpilih, Admin, dan Kasubag Kepegawaian), serta menu **Informasi Pencipta** di *Menu Utama*.
- **Nama Pengadilan Agama**, **Tahun Kuota**, **Kode Satker Nomor Surat**, **Pengadilan Tinggi Agama**, **Alamat & Kontak Kop Surat (Website, Email, Telepon)**, **Logo Kop Surat (Instansi)**, **Struktur Baris 1–2 Kop Surat**, serta **Penandatangan Laporan** sudah **100% dinamis** dan dapat langsung diatur Admin lewat menu **Panel Admin → Pengaturan Kop Surat** (termasuk Kop Surat dan TTE pada **Formulir Cetak Izin Keluar Hakim & ASN** serta **Rekapitulasi Cuti**).

### Arsitektur Isolasi
> **1 Instansi / Satker = 1 Project Supabase + 1 Hosting (Vercel/Server) + 1 Token Fonnte WA + Salinan Kode Bersih**

### File Lokal yang Wajib Dikecualikan Saat Membagikan Folder Secara Manual
Jika Anda membagikan folder proyek dalam bentuk ZIP/salinan (bukan lewat `git clone`), **jangan sertakan**:
- `.env` dan `.env.local` (berisi kredensial Supabase, Fonnte, & Vercel Anda)
- `.vercel/` (tautan proyek hosting Anda)
- `dist/`, `node_modules/`, dan `scratch/`

Pastikan file `.env.example` tetap disertakan sebagai templat konfigurasi bagi instansi penerima.

---

## Tahap 1: Penyiapan Database Supabase Baru di Instansi Tujuan

Instansi penerima **wajib membuat Project Supabase baru** di [supabase.com](https://supabase.com), lalu menjalankan seluruh isi file `schema.sql` pada **SQL Editor** Supabase baru tersebut:

1. Jalankan `schema.sql` langsung (sudah bersih tanpa data pegawai satker lain).
2. Pastikan tabel-tabel berikut terbentuk beserta kebijakan RLS (*Row Level Security*):
   - `users` (berisi akun awal `admin` dan 9 baris konfigurasi `__cfg_*` termasuk struktur baris kop surat, nama satker, alamat, kontak, & logo kop surat dengan `role = 'config'` dan tipe kolom `password TEXT`)
   - `pegawai`
   - `masa_kerja`
   - `master_cuti`
   - `master_libur` (hari libur nasional & cuti bersama)
   - `pengajuan_cuti`
   - `izin_keluar` (permohonan & persetujuan Izin Keluar Kantor Hakim PERMA 7/2016 dan ASN)
   - `petugas_cuti`
   - `atasan_pns`
   - `atasan_pppk`
   - `pemberi_cuti`
   - `penerima_notifikasi`
3. Pastikan *trigger* `handle_new_pegawai` dan `handle_update_pegawai_nama` aktif agar setiap penambahan pegawai otomatis membuatkan akun login, baris masa kerja, dan kuota cuti.
4. Salin **Project URL** dan **Anon Public Key** dari menu **Project Settings → API** pada Supabase milik instansi tujuan.
5. **Impor Massal Lebih Cepat via Excel (`TEMPLATE_DATABASE_KLIKCUTI.xls`):**
   - Gunakan file **`TEMPLATE_DATABASE_KLIKCUTI.xls`** yang sudah tersedia di root proyek (berisi 12 sheet master awal sesuai tabel Supabase dengan format kolom Text `@` untuk NIP 18 digit & No. WA `08xx`).
   - Ikuti petunjuk pada sheet **`PANDUAN_PENGISIAN`**, simpan setiap sheet yang telah diisi sebagai **CSV UTF-8**, lalu impor lewat **Supabase Dashboard → Table Editor → Insert → Import data from CSV** (mulai dari sheet `pegawai` terlebih dahulu). Tabel `izin_keluar` dan `pengajuan_cuti` adalah tabel transaksi yang otomatis terisi saat aplikasi digunakan.

---

## Tahap 2: Konfigurasi Environment & Deploy Hosting

Buat file `.env` (untuk lokal) dan atur **Environment Variables** pada Vercel / hosting instansi tujuan dengan nilai milik mereka sendiri:

```env
VITE_SUPABASE_URL=https://<project-ref-instansi-baru>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon-atau-publishable-key-instansi-baru>
# Secret enkripsi server untuk mengatur Token Fonnte langsung dari Panel Admin (/api/fonnte):
FONNTE_CONFIG_SECRET=<string-acak-minimal-32-karakter>
# Opsional: Token Fonnte bawaan server (bila tidak diatur lewat Panel Admin):
FONNTE_TOKEN=<token-fonnte-wa-instansi-baru>
```

*(Catatan: Cukup pasang `FONNTE_CONFIG_SECRET` sebagai **Secret** di Vercel, lalu admin instansi dapat langsung mengisi dan mengganti Token API Fonnte dari menu **Pengaturan Notifikasi** di Panel Admin secara terenkripsi AES-256-GCM. Untuk testing lokal, dapat mengisi `VITE_FONNTE_TOKEN` pada `.env`.)*

Kemudian jalankan build / deploy:
```bash
npm install
npm run build
```

---

## Tahap 3: Setup Awal oleh Admin Instansi Tujuan (Setelah Aplikasi Live)

Setelah aplikasi berhasil dibuka di URL baru, Admin kepegawaian instansi penerima cukup melakukan langkah berikut:

1. **Login sebagai Administrator:**
   - Masuk menggunakan username `admin` dan PIN default `123456`.
   - **Segera ubah PIN default `123456`** melalui menu **Kelola Master Data → Akun Login (Users)** demi keamanan.
2. **Atur Kop Surat, Identitas Satker, Logo Instansi, & Tahun Berjalan Langsung di Aplikasi:**
   - Buka menu **Panel Admin → Pengaturan Kop Surat** (atau klik tombol **`Ubah`** pada badge satuan kerja di *Dashboard*), lalu atur dengan pratinjau langsung:
     - **Baris 1 & Baris 2 Kop** (bawaan: *Mahkamah Agung Republik Indonesia* / *Direktorat Jenderal Badan Peradilan Agama*)
     - **Pengadilan Tinggi Agama** & **Nama Pengadilan Agama / Satuan Kerja** (misal: *Pengadilan Agama ...*)
     - **Kode Satker Surat** (misal: `W13-A1` untuk format otomatis nomor surat KPA/SEK)
     - **Alamat Lengkap** & **Kontak Kop Surat (Website, Email, Telepon)** (untuk Kop Surat & Laporan)
     - **Logo Kop Surat (Instansi)**: unggah file gambar PNG/JPG/WEBP/SVG langsung dari komputer (otomatis dikompres) atau tempel URL gambar; tersedia pula tombol **Reset**. *(Logo aplikasi KlikCuti tetap menggunakan identitas resmi aplikasi.)*
     - Klik **Simpan Pengaturan Kop Surat**. Seluruh pengaturan dan logo otomatis tersimpan di Supabase Cloud (`users` dengan tipe `TEXT`). *(Catatan untuk database Supabase lama sebelum pembaruan ini: jalankan sekali `ALTER TABLE public.users ALTER COLUMN password TYPE TEXT;` pada SQL Editor Supabase agar gambar logo tersimpan ke cloud.)*
   - Di menu **Informasi Kuota Cuti**, klik **`Ubah Tahun`** untuk mengatur tahun kuota aktif sesuai tahun berjalan (misal `2026`).
3. **Isi 9 Master Data Instansi Baru:**
   - **Master Data Pegawai**: Input seluruh data Hakim & ASN (PNS & PPPK) instansi tujuan beserta NIP, No. WA aktif, Jabatan, Golongan, Unit Kerja, dan Jenis Kepegawaian.
     - *Penting untuk Modul Izin Keluar*: Pastikan data jabatan **Ketua** (`Ketua Pengadilan Agama...`), **Wakil Ketua** (`Wakil Ketua Pengadilan Agama...`), dan **Kasubbag Kepegawaian** diisi dengan benar beserta **No. WA aktif**. Dropdown Pejabat Pemberi Izin pada formulir *Izin Keluar Hakim* & *Izin Keluar ASN* otomatis menyaring pejabat dengan jabatan **Ketua** dan **Wakil Ketua**, dan pengajuan Izin Keluar akan mengirim notifikasi WhatsApp otomatis ke **Pejabat terpilih (Ketua/Wakil Ketua)**, **Admin/Verifikator**, serta **Kasubag Kepegawaian**.
   - **Masa Kerja Pegawai**: Sesuaikan tahun/bulan masa kerja dan TMT masing-masing pegawai.
   - **Kuota Cuti Pegawai**: Sesuaikan hak cuti tahunan `n`, `n-1`, `n-2` serta sisa yang sudah diambil.
   - **Hari Libur Nasional**: Periksa/tambahkan tanggal merah & cuti bersama tahun berjalan.
   - **Petugas Cuti (Paraf)**, **Atasan PNS**, **Atasan PPPK**, dan **Pejabat Pemberi Cuti**: Isi sesuai struktur pimpinan instansi tujuan (otomatis mengisi blok penandatangan pada Formulir Cuti dan Rekapitulasi Cuti).
   - **Pengaturan Notifikasi (WA)**: Klik tombol **Token** di kartu *Status Gateway WA* untuk mengisi Token API Fonnte instansi tujuan (terenkripsi AES-256 di server, wajib konfirmasi PIN Admin), daftarkan nomor WA pejabat verifikator & pejabat penerima persetujuan, lalu lakukan **Tes Kirim WA**.
   - **Verifikasi, Edit, & Cetak Terpadu**: Seluruh persetujuan **Cuti** maupun **Izin Keluar** dikelola terpusat melalui menu **Verifikasi & Persetujuan** (*tab Persetujuan Cuti* & *tab Persetujuan Izin Keluar* dengan tombol *Proses Persetujuan*, *Edit*, dan *Hapus*), sedangkan pencetakan dokumen resmi tersedia di **Cetak Formulir → Formulir Cuti / Formulir Izin Keluar**.

---

## Tahap 4: Checklist Uji Verifikasi Anti Cross-Data

Sebelum membagikan tautan aplikasi ke seluruh pegawai di instansi baru, periksa checklist berikut:

- [ ] **Cek Status Koneksi:** Klik indikator *Supabase Cloud* di pojok kanan atas dan pastikan terhubung ke project Supabase instansi baru.
- [ ] **Cek Daftar Pegawai:** Buka *Master Data Pegawai* — pastikan hanya berisi pegawai instansi tujuan.
- [ ] **Cek Identitas & Kop Surat:** Pastikan nama Pengadilan Agama, kode satker nomor surat (`KPA`/`SEK`), nama PTA, alamat, dan nama penandatangan pada formulir A4 cuti, formulir A4 izin keluar (Hakim & ASN), serta laporan rekapitulasi sudah sesuai instansi tujuan.
- [ ] **Cek Pengajuan Cuti, Izin Keluar, & Notifikasi WA:** Uji 1 pengajuan cuti dan 1 pengajuan izin keluar percobaan (pastikan pilihan pejabat Ketua/Wakil Ketua muncul sesuai master pegawai, notifikasi WA otomatis terkirim ke pejabat terpilih, Admin, dan Kasubag Kepegawaian, serta persetujuan & edit di Admin berfungsi), lalu hapus data percobaan tersebut.
- [ ] **Cek Informasi Pencipta:** Pastikan menu **Informasi Pencipta** tampil utuh pada **Menu Utama** beserta identitas pencipta resmi.
- [ ] **Cek Keamanan Admin:** Pastikan PIN `admin` tidak lagi `123456` dan uji login dengan 1 akun pegawai biasa untuk memastikan Panel Admin terkunci dari akses non-admin.
