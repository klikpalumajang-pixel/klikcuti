# BUKU PANDUAN PENGGUNA (MANUAL BOOK)
# KLIKCUTI
### KANAL LAYANAN INFORMASI KEPEGAWAIAN UNTUK CUTI
### PENGADILAN AGAMA — EDISI PEMBARUAN DESEMBER 2026
#### Versi Sistem: 2.2 (Modern React 19 • Vite • Tailwind CSS • Supabase Cloud)

---

> [!NOTE]
> **Dokumen Resmi Operasional Sistem**: Panduan ini diterbitkan sebagai pedoman resmi operasional layanan cuti dan izin keluar kantor aparatur menggunakan aplikasi **KlikCuti**. Seluruh materi, ketentuan kuota, aturan perhitungan hari kerja/kalender, alur **Izin Keluar Kantor (Hakim PERMA 7/2016 & ASN)**, halaman **Informasi Pencipta**, serta cuplikan layar (*screenshot*) telah diselaraskan penuh dengan pembaruan antarmuka dan fitur terkini hingga **Desember 2026**.

---

## DAFTAR ISI

1. [Informasi Dokumen & Identitas Sistem](#1-informasi-dokumen--identitas-sistem)
2. [Bab I: Pendahuluan & Transformasi Digital Layanan Cuti](#bab-i-pendahuluan--transformasi-digital-layanan-cuti)
3. [Bab II: Matriks Hak Akses & Peran Pengguna (Role-Based Access Control)](#bab-ii-matriks-hak-akses--peran-pengguna-role-based-access-control)
4. [Bab III: Akses Sistem, Manajemen Akun Terpusat, & Keamanan](#bab-iii-akses-sistem-manajemen-akun-terpusat--keamanan)
5. [Bab IV: Modul Beranda (Dashboard), Perhitungan Cuti, & Informasi Pencipta](#bab-iv-modul-beranda-dashboard-perhitungan-cuti--informasi-pencipta)
6. [Bab V: Modul Informasi, Ketentuan Kuota, & Aturan Hari Kerja/Kalender](#bab-v-modul-informasi-ketentuan-kuota--aturan-hari-kerjakalender)
7. [Bab VI: Modul Formulir Pengajuan Cuti Interaktif](#bab-vi-modul-formulir-pengajuan-cuti-interaktif)
8. [Bab VII: Modul Pemantauan & Riwayat Pengajuan Cuti](#bab-vii-modul-pemantauan--riwayat-pengajuan-cuti)
9. [Bab VIII: Modul Izin Keluar Kantor (Hakim PERMA 7/2016 & ASN)](#bab-viii-modul-izin-keluar-kantor-hakim-perma-72016--asn)
10. [Bab IX: Modul Profil Aparatur & Tanda Tangan Elektronik (TTE)](#bab-ix-modul-profil-aparatur--tanda-tangan-elektronik-tte)
11. [Bab X: Panel Administrator — Verifikasi, Persetujuan Cuti & Izin Keluar, & Notifikasi WA](#bab-x-panel-administrator--verifikasi-persetujuan-cuti--izin-keluar--notifikasi-wa)
12. [Bab XI: Panel Administrator — Cetak Formulir Resmi (Cuti & Izin Keluar)](#bab-xi-panel-administrator--cetak-formulir-resmi-cuti--izin-keluar)
13. [Bab XII: Panel Administrator — Manajemen 9 Master Data & Kalender Hari Libur](#bab-xii-panel-administrator--manajemen-9-master-data--kalender-hari-libur)
14. [Bab XIII: Panel Administrator — Rekapitulasi Cuti & Sisa Cuti Akhir Desember](#bab-xiii-panel-administrator--rekapitulasi-cuti--sisa-cuti-akhir-desember)
15. [Bab XIV: Panduan Antarmuka Smartphone (Aplikasi Mobile)](#bab-xiv-panduan-antarmuka-smartphone-aplikasi-mobile)
16. [Bab XV: KlikCuti Versi Demo Interaktif](#bab-xv-klikcuti-versi-demo-interaktif)
17. [Bab XVI: Standar Operasional Prosedur (SOP) & Tanya Jawab (FAQ)](#bab-xvi-standar-operasional-prosedur-sop--tanya-jawab-faq)

---

## 1. INFORMASI DOKUMEN & IDENTITAS SISTEM

| Atribut Dokumen | Deskripsi Keterangan |
| :--- | :--- |
| **Nama Aplikasi** | **KlikCuti** |
| **Subjudul Resmi** | **Kanal Layanan Informasi Kepegawaian untuk Cuti** |
| **Pencipta Aplikasi** | **Abdul Kodir, S.Ag., M.M.** *(Sekretaris Pengadilan Agama Lumajang Kelas IA)* |
| **Hak Cipta Sistem** | Hak Cipta &copy; bangQo-2026. Seluruh hak dilindungi; dilarang menghapus, mengubah, atau menghilangkan identitas pencipta tanpa izin tertulis. |
| **Versi Rilis** | Versi 2.2 (Edisi Pembaruan Desember 2026) |
| **Tema & Skema Warna** | Harmonisasi *Terracotta* (`#B55A30`), *Forest Green* (`#1A3B2B`), & aksen *Ivory* hangat (`#FCF9EE`–`#F7F0DC`) |
| **Basis Arsitektur** | Web Application Modern (React 19, Vite, Tailwind CSS, Supabase PostgreSQL Database) |
| **Dukungan Perangkat** | Komputer PC / Desktop, Laptop, Tablet, serta Smartphone (Android & iOS) |
| **Karakteristik Kunci** | Kalkulasi Otomatis Hari Kerja vs Hari Kalender, Kalender Pemilih Hari Libur, Kuota CAP 10 Hari, Pengembalian (*Refund*) Kuota, 4 QR Code TTE, Layanan **Izin Keluar Kantor (Hakim PERMA 7/2016 & ASN)** dengan Notifikasi WA Otomatis, Edit & Approval Admin Terpadu, Cetak Formulir Cuti & Izin Keluar A4, Menu Khusus **Informasi Pencipta**, serta Versi Demo Terisolasi (4 Akun Cepat termasuk Hakim Demo) |

---

## BAB I: PENDAHULUAN & TRANSFORMASI DIGITAL LAYANAN CUTI

### 1.1 Latar Belakang & Filosofi Sistem
Pemberian hak cuti merupakan instrumen strategis pembinaan aparatur sipil negara dalam rangka menjaga produktivitas, kesejahteraan lahir batin, serta akuntabilitas kinerja. Aplikasi **KlikCuti** diciptakan oleh **Abdul Kodir, S.Ag., M.M.** *(Sekretaris Pengadilan Agama Lumajang Kelas IA)* dan dipersembahkan secara sukarela guna mendukung layanan pengajuan cuti warga Peradilan Agama secara **cepat, kolaboratif, dan efisien** dengan melibatkan aparatur dalam pengelolaannya.

### 1.2 Pilar Utama Aplikasi KlikCuti

```mermaid
graph TD
    A["<b>KlikCuti</b>"] --> B["<b>Kalkulasi Presisi</b><br/>Hari Kerja vs Hari Kalender & Libur Nasional"]
    A --> C["<b>Keabsahan TTE Digital</b><br/>4 QR Code Otentik Standar BKN/MA"]
    A --> D["<b>Dual-Mode Responsif</b><br/>Desktop Sidebar & Mobile Bottom Nav"]
    A --> E["<b>Notifikasi Terkontrol</b><br/>Pengajuan, Persetujuan Pejabat & Pratinjau WA"]
```

1. **Akurasi Perhitungan Hak Cuti & Aturan Hari**:
   - Menghitung hak cuti tahunan berjalan ($n$), hak tahun lalu ($n-1$), dan 2 tahun lalu ($n-2$) serta masa kerja dari TMT secara otomatis.
   - Membedakan secara presisi jenis cuti **Hari Kerja** (*Cuti Tahunan, Cuti Sakit, Cuti Alasan Penting* — hari libur tidak dihitung) dan **Hari Kalender** (*Cuti Melahirkan, Cuti Besar, CLTN* — hari libur ikut dihitung).
2. **Keamanan Data & Kontrol Akses Ketat**:
   - Pengelolaan akun dan reset PIN terpusat oleh Kepegawaian (tanpa registrasi/reset mandiri bebas di layar login), validasi sesi ulang di server, serta pembatasan akses per peran.
3. **Penerbitan Blangko Cuti Resmi Siap Cetak**:
   - Format formulir standar BKN / Mahkamah Agung RI untuk pegawai **PNS** dan **PPPK** lengkap dengan **4 QR Code Tanda Tangan Elektronik (TTE)**.
4. **Notifikasi WhatsApp Pengajuan & Persetujuan**:
   - Mendukung pengaturan penerima notifikasi untuk tahap **Pengajuan Cuti Baru** maupun **Pejabat Penerima Notifikasi Persetujuan Cuti** lengkap dengan panel **Pratinjau Pesan WA**.

### 1.3 Alur Kerja Pengajuan Cuti (End-to-End Workflow)

```mermaid
sequenceDiagram
    autonumber
    actor Pegawai as Pegawai (Pemohon)
    participant Sistem as Aplikasi KlikCuti
    actor Admin as Petugas Cuti (Kepegawaian)
    actor Pejabat as Pejabat Pemberi / Penerima Notif

    Pegawai->>Sistem: Login NIP & Ajukan Permohonan Cuti
    Sistem-->>Pegawai: Validasi Kuota, Overlap & Hitung Hari Kerja/Kalender
    Sistem->>Admin: Kirim Notifikasi WA Pengajuan Cuti Baru
    Admin->>Sistem: Buka Panel Verifikasi & Persetujuan
    Admin->>Sistem: Tetapkan Keputusan & Nomor Surat Resmi
    Sistem->>Sistem: Potong / Sesuaikan Kuota Otomatis
    Sistem-->>Pegawai: Notifikasi WA Keputusan ke Pemohon
    Sistem-->>Pejabat: Notifikasi WA Persetujuan ke Pejabat Terdaftar
    Admin->>Sistem: Cetak Formulir Resmi Blangko A4 (4 QR TTE)
```

---

## BAB II: MATRIKS HAK AKSES & PERAN PENGGUNA (ROLE-BASED ACCESS CONTROL)

Sistem KlikCuti menerapkan pemisahan tugas (*separation of duties*) berbasis peran (*Role-Based Access Control*) beserta verifikasi ulang hak akses terhadap database:

| Peran (Role) | Kredensial Masuk | Lingkup Wewenang & Tanggung Jawab |
| :--- | :--- | :--- |
| **Super Admin / Kepegawaian** | Username `admin` | Akses penuh ke seluruh panel: Verifikasi & Persetujuan (Cuti & Izin Keluar lengkap dengan Edit/Hapus), Cetak Formulir (Cuti PNS/PPPK & Izin Keluar Hakim/ASN), Rekapitulasi Cuti, Pengaturan Notifikasi WA (Pengajuan, Persetujuan, & Token Fonnte Terenkripsi), Ubah Nama Satker, serta kelola **9 Master Data**. |
| **Hakim & Pegawai (PNS / PPPK)** | NIP 18 Digit | Akses mandiri di Menu Utama: Dashboard, Perhitungan Cuti Tahunan, Informasi Kuota Pribadi, Form Pengajuan Cuti, Riwayat Pengajuan Pribadi, **Izin Keluar** (*Hakim PERMA 7/2016* / *ASN*), Profil & TTE Digital, Ganti PIN Mandiri, dan **Informasi Pencipta**. |

### Matriks Ketersediaan Fitur Berdasarkan Peran

| Modul / Menu Aplikasi | Hakim & Pegawai | Administrator Kepegawaian |
| :--- | :---: | :---: |
| Layar Masuk Terproteksi *(Tanpa Daftar Akun / Lupa PIN Mandiri)* | &check; | &check; |
| Dashboard & Kartu Tentang Pencipta KlikCuti | &check; | &check; |
| Perhitungan Cuti Tahunan *(Ketentuan & Simulasi N-2 → N-1 → N)* | &check; | &check; |
| Informasi Kuota Cuti & Aturan Hari Kerja/Kalender | &check; | &check; |
| Formulir Pengajuan Cuti Baru | &check; | &check; |
| Riwayat Pengajuan Cuti Pribadi | &check; | &check; |
| **Izin Keluar Kantor** *(Sub-menu Izin Keluar Hakim & Izin Keluar ASN)* | &check; | &check; |
| Profil Aparatur, TTE Digital, & Ganti PIN Mandiri | &check; | &check; |
| **Menu Informasi Pencipta KlikCuti** | &check; | &check; |
| Panel **Verifikasi & Persetujuan** *(Tab Persetujuan Cuti & Tab Persetujuan Izin Keluar + Edit)* | &cross; *(Restricted)* | &check; *(Full Access)* |
| **Cetak Formulir** *(Sub-menu Formulir Cuti A4 & Formulir Izin Keluar Hakim/ASN A4)* | &cross; *(Restricted)* | &check; *(Full Access)* |
| Panel Rekapitulasi Cuti & Sisa Cuti Akhir Desember | &cross; *(Restricted)* | &check; *(Full Access)* |
| Pengaturan Notifikasi WA *(Pejabat Pengajuan, Persetujuan, Pratinjau, & Token)* | &cross; *(Restricted)* | &check; *(Full Access)* |
| Pengelolaan **9 Master Data** *(Users, Pegawai, Libur Kalender, dll.)* | &cross; *(Restricted)* | &check; *(Full Access)* |

---

## BAB III: AKSES SISTEM, MANAJEMEN AKUN TERPUSAT, & KEAMANAN

### 3.1 Layar Masuk (Login) Aplikasi

Akses ke dalam KlikCuti dilindungi dengan otentikasi **Username/NIP** dan **PIN terenkripsi (SHA-256)**. Demi keamanan akses dan pencegahan pendaftaran atau reset akun tanpa otorisasi, **tombol Daftar Akun dan Lupa PIN telah dihilangkan** dari layar login. Seluruh pengelolaan akun dan pemulihan PIN ditangani oleh Administrator Kepegawaian.

![Layar Masuk Utama KlikCuti](./docs/manual-assets/01_login.png)

#### Karakteristik Visual Antarmuka Masuk:
- **Banner Atas Terracotta (`#B55A30`)**: Menampilkan Logo Resmi 3D *KlikCuti*, judul **KLIKCUTI**, dan subjudul **KANAL LAYANAN INFORMASI KEPEGAWAIAN UNTUK CUTI**.
- **Kolom Input Bersih**: Input **Username atau NIP Pegawai** dan **Kata Sandi / PIN** (dilengkapi tombol lihat/sembunyikan sandi).
- **Badge Informasi Pengelola**: Menampilkan keterangan *"Username & PIN dikelola oleh Kepegawaian [Nama Satker]"*.
- **Footer Hak Cipta**: `Hak Cipta © bangQo-2026. Seluruh Hak Cipta Dilindungi Undang-Undang.`

#### Petunjuk Masuk (Login):
1. Buka aplikasi KlikCuti di peramban web (*Chrome, Edge, atau Safari*).
2. Ketik **Username / NIP Pegawai** (18 digit NIP untuk pegawai, atau `admin` untuk pengelola kepegawaian).
3. Ketik **Kata Sandi / PIN** Anda (PIN bawaan awal dari admin adalah `123456` — segera ubah setelah login melalui menu **Profil & TTE Digital**).
4. Klik tombol **Masuk ke Dashboard &rarr;**.

### 3.2 Pembuatan Akun Baru & Reset PIN
- **Aktivasi / Pembuatan Akun Pegawai**: Dilakukan oleh Administrator Kepegawaian melalui menu **Kelola 9 Master Data &rarr; Akun Login (Users)** atau otomatis saat penambahan pegawai baru.
- **Lupa PIN / Reset PIN**:
  - Jika pegawai **masih ingat PIN lama**, pergantian PIN dapat dilakukan secara mandiri pada menu **Profil & TTE Digital**.
  - Jika pegawai **lupa PIN**, hubungi Administrator Kepegawaian untuk menyetel ulang PIN melalui menu **Akun Login (Users)**.

### 3.3 Keamanan Sistem & Perlindungan Data
KlikCuti telah menerapkan beberapa lapis pengamanan (*security hardening*):
1. **Verifikasi Sesi & Anti-Eskalasi Hak Akses**: Setiap memuat ulang halaman, aplikasi memverifikasi ulang peran pengguna ke database sehingga manipulasi peran dari browser langsung ditolak dan sesi dibersihkan.
2. **Pembatasan Akses Data Lintas Pegawai (*Anti-Cross-Data*)**: Pengawai biasa hanya dapat membaca riwayat pengajuan, info kuota, dan dokumen miliknya sendiri; seluruh endpoint administrasi (persetujuan, master data, pengaturan notifikasi, rekapitulasi) divalidasi oleh sistem agar hanya dapat diakses oleh Administrator.
3. **Hashing PIN & Header Keamanan HTTP**: Kata sandi di-hash menggunakan SHA-256 sebelum diverifikasi, dan server Vercel menerapkan header keamanan (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`).

---

## BAB IV: MODUL BERANDA (DASHBOARD), PERHITUNGAN CUTI, & INFORMASI PENCIPTA

### 4.1 Tinjauan Visual Beranda

Setelah login berhasil, halaman **Dashboard** menyajikan sapaan personal, ringkasan kuota cuti, tombol navigasi cepat, dan keterangan pencipta aplikasi.

![Beranda Dashboard Pegawai KlikCuti](./docs/manual-assets/04_dashboard_pegawai.png)

### 4.2 Elemen-Elemen Utama Dashboard:

1. **Header & Identitas Satuan Kerja**:
   - Menampilkan nama pengguna aktif serta lencana instansi (misal: *Pengadilan Agama Lumajang*).
   - Khusus **Admin**, tersedia tombol **Ubah** di sebelah nama instansi sebagai pintasan langsung ke menu **Panel Admin &rarr; Pengaturan Kop Surat** untuk mengatur susunan kop surat (Baris 1–4), Kode Satker, Alamat, Kontak Kop Surat, dan **Logo Kop Surat (Instansi)**.
2. **Ringkasan Kuota Cepat (4 Kartu)**:
   - **Sisa Cuti Tahunan**: Total saldo aktif $(n-2) + (n-1) + n$.
   - **Tahun Berjalan (N)**: Hak cuti tahun berjalan (`12 Hari`).
   - **Sisa Cuti Sakit**: Kuota cuti sakit yang tersisa (maksimal `14 Hari`).
   - **Alasan Penting**: Kuota Cuti Alasan Penting (`10 Hari` untuk PNS; menampilkan keterangan regulasi untuk PPPK).
3. **Tombol Aksi Navigasi Cepat**:
   - **Lihat Kuota Cuti**, **Buat Pengajuan Baru**, **Riwayat Pengajuan**, serta khusus Admin: **Panel Kelola Admin** dan **Rekapitulasi & Laporan Cuti**.
4. **Kolom Tentang Pencipta KlikCuti (Kartu Ivory)**:
   - Ditempatkan tepat di bawah tombol **Rekapitulasi & Laporan Cuti** dengan latar warna **ivory** hangat (`#FCF9EE`–`#F7F0DC`) agar selaras dan seimbang secara visual:

   ![Kolom Tentang Pencipta KlikCuti Berwarna Ivory](./docs/manual-assets/04b_dashboard_pencipta.png)

   > **Tentang Pencipta KlikCuti**  
   > Aplikasi **KlikCuti** dikembangkan oleh **Abdul Kodir, S.Ag., M.M.** (Sekretaris Pengadilan Agama Lumajang Kelas IA) dengan Hak Cipta &copy; bangQo-2026. Aplikasi ini dipersembahkan secara sukarela guna mendukung layanan pengajuan cuti warga Peradilan Agama secara cepat, kolaboratif dan efisien dengan melibatkan aparatur dalam pengelolaanya.  
   > **Seluruh hak dilindungi; dilarang menghapus, mengubah, atau menghilangkan identitas pencipta tanpa izin tertulis.**

### 4.3 Struktur Menu Navigasi Sidebar (`#1A3B2B` Forest Green)
- **Menu Utama (Semua Pengguna — Hakim, PNS, PPPK, & Admin)**:
  1. `Dashboard`
  2. `Perhitungan Cuti Tahunan` *(Ketentuan Penggunaan Cuti Tahunan N-2 → N-1 → N & Simulator Interaktif)*
  3. `Informasi Kuota Cuti`
  4. `Ajukan Permohonan Cuti`
  5. `Riwayat Pengajuan Cuti`
  6. `Izin Keluar` *(Sub-menu Expandable)*:
     - `Izin Keluar Hakim` *(PERMA Nomor 7 Tahun 2016)*
     - `Izin Keluar ASN` *(Izin Keluar Kantor Pegawai ASN)*
  7. `Profil & TTE Digital`
  8. `Informasi Pencipta` *(Halaman khusus identitas pencipta & hak cipta resmi)*
- **Panel Admin (Khusus Administrator)**:
  1. `Verifikasi & Persetujuan` *(Terpadu memuat dua tab: **Persetujuan Cuti** dan **Persetujuan Izin Keluar**)*
  2. `Cetak Formulir` *(Terpadu memuat dua tab: **Cetak Formulir Cuti** dan **Cetak Formulir Izin Keluar**)*
  3. `Rekapitulasi Cuti`
  4. `Pengaturan Notifikasi` *(berlencana `WA`)*
  5. `Pengaturan Kop Surat` *(Pratinjau langsung Kop Surat, identitas satker, kontak, & Logo Kop Surat Instansi)*
- **Kelola 9 Master Data (Khusus Administrator)**:
  1. `Akun Login (Users)`
  2. `Master Data Pegawai`
  3. `Masa Kerja Pegawai`
  4. `Kuota Cuti Pegawai`
  5. `Hari Libur Nasional`
  6. `Petugas Cuti (Paraf)`
  7. `Atasan PNS`
  8. `Atasan PPPK`
  9. `Pejabat Pemberi Cuti`

### 4.4 Menu Perhitungan Cuti Tahunan (Ketentuan Penggunaan Cuti Tahunan)

Menu **Perhitungan Cuti Tahunan** terletak tepat di bawah **Dashboard** pada kelompok **Menu Utama**, berisi penjelasan resmi komponen hak cuti tahunan serta simulator interaktif pemotongan kuota:

![Halaman Perhitungan Cuti Tahunan KlikCuti](./docs/manual-assets/04c_perhitungan_cuti_tahunan.png)

> **Ketentuan Penggunaan Cuti Tahunan**  
> Kuota cuti tahunan pada aplikasi KlikCuti terdiri atas tiga komponen hak cuti, yaitu **Hak Cuti Tahun Berjalan (N)**, **Sisa Cuti 1 Tahun Sebelumnya (N-1)**, dan **Sisa Cuti 2 Tahun Sebelumnya (N-2)**.  
>   
> Saat aparatur mengajukan cuti tahunan, sistem KlikCuti secara otomatis memotong kuota secara berurutan dengan prioritas berikut:  
> 1. **Sisa Cuti 2 Tahun Sebelumnya (N-2)** digunakan terlebih dahulu.  
> 2. Apabila kuota **N-2** telah habis, sistem akan memotong **Sisa Cuti 1 Tahun Sebelumnya (N-1)**.  
> 3. Apabila kuota **N-1** juga telah habis, sistem akan menggunakan **Hak Cuti Tahun Berjalan (N)**.

Selain ketentuan tertulis, halaman ini menyediakan **Simulasi Pemotongan Kuota Cuti Tahunan** secara interaktif berdasarkan saldo aktif pegawai agar aparatur dapat melihat rincian pengurangan saldo `N-2`, `N-1`, dan `N` sebelum mengajukan permohonan.

### 4.5 Menu Tersendiri: Informasi Pencipta KlikCuti

Selain ringkasan pada halaman Dashboard, tersedia menu tersendiri **Informasi Pencipta** di bagian bawah **Menu Utama** sidebar yang dapat diakses oleh seluruh aparatur (Hakim, ASN, maupun Admin):

![Halaman Informasi Pencipta KlikCuti](./docs/manual-assets/04d_informasi_pencipta.png)

Halaman ini memuat secara lengkap:
1. **Identitas Pencipta & Pengembang**: **Abdul Kodir, S.Ag., M.M.** *(Sekretaris Pengadilan Agama Lumajang Kelas IA)*.
2. **Hak Cipta & Pernyataan Perlindungan**: **Hak Cipta &copy; bangQo-2026** beserta ketentuan resmi *"Seluruh hak dilindungi; dilarang menghapus, mengubah, atau menghilangkan identitas pencipta tanpa izin tertulis."*
3. **Lisensi Sukarela & Cakupan Layanan**: Penjelasan dedikasi sukarela aplikasi bagi warga Peradilan Agama serta cakupan fitur utama (Layanan Cuti, Izin Keluar Hakim & ASN, TTE Digital, dan Notifikasi WhatsApp Otomatis).

---

## BAB V: MODUL INFORMASI, KETENTUAN KUOTA, & ATURAN HARI KERJA/KALENDER

### 5.1 Tinjauan Visual Informasi Kuota

Halaman **Informasi Kuota Cuti** menampilkan rincian sisa cuti tahunan dan kuota seluruh jenis cuti beserta aturan perhitungan harinya.

![Informasi Kuota Cuti KlikCuti](./docs/manual-assets/05_kuota_cuti.png)

### 5.2 Formula Hak Cuti Tahunan ASN
Hak cuti tahunan dihitung dengan rumus kumulatif maksimal 3 tahun berjalan:

$$\text{Total Hak Cuti Tahunan} = \text{Sisa } (n-2) + \text{Sisa } (n-1) + \text{Hak } (n)$$

Saat permohonan disetujui, sistem memotong saldo tertua terlebih dahulu: $(n-2) \longrightarrow (n-1) \longrightarrow (n)$.

### 5.3 Ketentuan Kuota & Aturan Perhitungan Hari per Jenis Cuti

Setiap jenis cuti kini dilengkapi **aturan perhitungan durasi otomatis** yang tercantum jelas pada menu kuota maupun formulir pengajuan:

| Jenis Cuti | Kuota Maksimal | Aturan Perhitungan Hari | Ketentuan Khusus |
| :--- | :---: | :--- | :--- |
| **Cuti Tahunan** | **12 Hari** *(+ akumulasi $n-1, n-2$ untuk PNS)* | **Hari Kerja** *(Hari libur & akhir pekan TIDAK dihitung)* | Dapat diajukan setelah bekerja minimal 1 tahun terus-menerus. |
| **Cuti Sakit** | **14 Hari** | **Hari Kerja** *(Hari libur & akhir pekan TIDAK dihitung)* | Wajib melampirkan Surat Keterangan Dokter / Puskesmas / RS. |
| **Cuti Alasan Penting (CAP)** | **10 Hari** | **Hari Kerja** *(Hari libur & akhir pekan TIDAK dihitung)* | Khusus PNS: keluarga inti sakit keras/meninggal, perkawinan pertama, musibah. |
| **Cuti Melahirkan** | **90 Hari** *(3 Bulan)* | **Hari Kalender** *(Hari libur & akhir pekan IKUT dihitung)* | Kelahiran anak ke-1 s.d. ke-3 bagi aparatur wanita (PNS & PPPK). |
| **Cuti Besar / Haji** | **90 Hari** *(3 Bulan)* | **Hari Kalender** *(Hari libur & akhir pekan IKUT dihitung)* | Khusus PNS dengan masa kerja minimal 5 tahun terus-menerus / ibadah haji pertama. |
| **Di Luar Tanggungan Negara (CLTN)** | **1096 Hari** *(3 Tahun)* | **Hari Kalender** *(Hari libur & akhir pekan IKUT dihitung)* | Khusus PNS dengan masa kerja minimal 5 tahun terus-menerus untuk alasan pribadi mendesak. |

### 5.4 Ketentuan Hak Cuti Khusus PPPK (PP No. 49 Tahun 2018)
Aparatur **PPPK** berhak atas 3 jenis cuti: **Cuti Tahunan** (maksimal `12 hari kerja` tanpa akumulasi $n-1$ dan $n-2$), **Cuti Sakit**, dan **Cuti Melahirkan**. Sistem otomatis menyembunyikan atau mengunci pilihan *Cuti Alasan Penting*, *Cuti Besar*, dan *CLTN* bagi PPPK.

---

## BAB VI: MODUL FORMULIR PENGAJUAN CUTI INTERAKTIF

### 6.1 Identitas Pemohon & Otomatisasi Masa Kerja

![Bagian Atas Formulir Pengajuan Cuti](./docs/manual-assets/06_pengajuan_cuti.png)

1. **Auto-Fill Identitas & Masa Kerja**: Nama, NIP, Jabatan, Golongan, Unit Kerja, serta Masa Kerja (dihitung dari TMT pada tabel `masa_kerja`) terisi otomatis.
2. **Pilihan Jenis Cuti & Kalkulasi Otomatis Hari Kerja vs Hari Kalender**:
   - Apabila pemohon memilih **Cuti Tahunan, Cuti Sakit, atau Cuti Alasan Penting**, sistem menghitung **Hari Kerja** — hari Sabtu, Minggu, dan tanggal merah yang terdaftar di **Hari Libur Nasional (`master_libur`)** otomatis **tidak dihitung** (*dikecualikan*).
   - Apabila pemohon memilih **Cuti Melahirkan, Cuti Besar, atau CLTN**, sistem menghitung **Hari Kalender** — seluruh hari dalam rentang tanggal termasuk akhir pekan dan hari libur **ikut dihitung**.
3. **Validasi Anti-Bentrok & Kuota**: Sistem menolak pengajuan jika tanggal tumpang tindih (*overlap*) dengan cuti lain atau melebihi sisa kuota.

### 6.2 Pejabat Persetujuan, Lampiran, & Notifikasi WhatsApp

![Bagian Bawah Formulir Pengajuan Cuti](./docs/manual-assets/07_pengajuan_cuti_bawah.png)

1. Memilih **Jenis Formulir** (PNS / PPPK), **Atasan Langsung**, dan **Pejabat Pemberi Cuti**.
2. Mengunggah berkas lampiran PDF/JPG/PNG (maks. 2MB) bila diperlukan.
3. Klik **Kirim Permohonan Cuti**: Data tersimpan dan sistem otomatis mengirim notifikasi WhatsApp melalui gateway Fonnte (atau tombol langsung WhatsApp Web/App bila gateway tidak terhubung) ke penerima tahap **Pengajuan Cuti Baru**.

---

## BAB VII: MODUL PEMANTAUAN & RIWAYAT PENGAJUAN CUTI

![Riwayat Pengajuan Cuti Pegawai](./docs/manual-assets/08_riwayat_pengajuan.png)

Pegawai dapat memantau seluruh status pengajuan pribadinya:
- 🟡 **Menunggu** — Sedang dalam antrean verifikasi.
- 🟢 **Disetujui** — Disetujui resmi beserta Nomor Surat Dinas dan kuota telah diperbarui.
- 🔵 **Perubahan** — Penyesuaian tanggal/durasi oleh pimpinan.
- 🟠 **Ditangguhkan** — Ditunda sementara karena kepentingan dinas.
- 🔴 **Ditolak** — Permohonan ditolak (kuota tetap aman).

---

## BAB VIII: MODUL IZIN KELUAR KANTOR (HAKIM PERMA 7/2016 & ASN)

Menu **Izin Keluar** pada **Menu Utama** menyediakan dua sub-menu sesuai ketentuan tata naskah dinas masing-masing aparatur, yaitu **Izin Keluar Hakim** dan **Izin Keluar ASN**.

### 8.1 Sub-Menu Izin Keluar Hakim (PERMA Nomor 7 Tahun 2016)

![Formulir Pengajuan Izin Keluar Hakim](./docs/manual-assets/07b_izin_keluar_hakim.png)

Struktur isian formulir **Izin Keluar Hakim** dirancang ringkas sesuai blangko PERMA Nomor 7 Tahun 2016:
1. **Bagian A — Pejabat Pemberi Izin**:
   - Pilihan daftar pejabat hanya menampilkan **Ketua** dan **Wakil Ketua** dari Master Data Pegawai.
   - Saat pejabat dipilih, **Jabatan Pejabat** terisi otomatis sesuai jabatan pimpinan tersebut (*kolom NIP Pejabat tidak ditampilkan sesuai lampiran PERMA 7/2016*). Tersedia pula tombol *Input Pejabat Manual* apabila diperlukan.
2. **Bagian B — Identitas Hakim**:
   - **Nama**, **NIP (Otomatis sesuai akun)**, **Jabatan**, dan **Unit Kerja** terisi otomatis tanpa kolom No. HP.
3. **Bagian C — Jadwal & Keperluan Izin Keluar**:
   - Memilih **Tanggal Izin**, sistem langsung memunculkan **Nama Hari** (*Senin, Selasa, dst.*), mengisi **Jam Keluar** dan **Jam Kembali**, serta menguraikan **Untuk Keperluan**.
4. **Pengajuan & Notifikasi WhatsApp Otomatis**:
   - Mengklik tombol **Ajukan Izin Keluar Hakim** akan menyimpan permohonan dengan status *Menunggu Persetujuan Admin* dan **langsung mengirim notifikasi WhatsApp otomatis** ke **Pejabat yang dipilih (Ketua/Wakil Ketua)**, **Admin**, serta **Kasubag Kepegawaian** (tanpa langkah pengiriman WA manual).

### 8.2 Sub-Menu Izin Keluar ASN

![Formulir Pengajuan Izin Keluar ASN](./docs/manual-assets/07c_izin_keluar_asn.png)

Struktur isian formulir **Izin Keluar ASN** disesuaikan untuk PNS maupun PPPK:
1. **Bagian A — Pejabat Pemberi Izin**:
   - Dropdown pilihan pejabat hanya menampilkan **Ketua** dan **Wakil Ketua**.
   - Ketika dipilih, **Jabatan Pejabat** dan **NIP Pejabat** muncul otomatis.
2. **Bagian B — Pegawai ASN yang Diberikan Izin**:
   - **Nama**, **NIP**, **Golongan / Ruang**, dan **Unit Kerja** terisi otomatis, serta **No. WhatsApp Aktif Pemohon** untuk menerima kabar persetujuan Admin.
3. **Bagian C — Jadwal & Keperluan**:
   - Memilih **Tanggal Izin** memunculkan **Nama Hari** otomatis, lalu mengisi **Jam Keluar**, **Jam Kembali**, dan **Untuk Keperluan**.
4. **Pengajuan & Notifikasi WhatsApp Otomatis**:
   - Mengklik tombol **Ajukan Izin Keluar ASN (Notifikasi otomatis terkirim ke pejabat yang dipilih sesuai isian Ketua/Wakil Ketua, Admin, dan Kasubag Kepegawaian)** langsung menyimpan pengajuan dan mengirimkan pesan WA secara otomatis tanpa tombol kirim manual.

### 8.3 Tab Riwayat & Cetak Izin Keluar

Pada bagian atas halaman *Izin Keluar Hakim* maupun *Izin Keluar ASN* terdapat tab **Riwayat & Cetak** bagi pemohon untuk memantau status (*Menunggu, Disetujui, Ditolak*) dan mencetak surat izin keluar yang telah disetujui oleh Admin.

---

## BAB IX: MODUL PROFIL APARATUR & TANDA TANGAN ELEKTRONIK (TTE)

![Profil Aparatur dan QR TTE Digital](./docs/manual-assets/09_profil_pegawai.png)

- Menampilkan identitas kepegawaian sah beserta **QR Code TTE Digital**.
- Menyediakan form **Ganti PIN Mandiri** (6 angka) bagi pegawai yang sudah login untuk memperbarui kata sandi akunnya secara berkala.

---

## BAB X: PANEL ADMINISTRATOR — VERIFIKASI, PERSETUJUAN CUTI & IZIN KELUAR, & NOTIFIKASI WA

Menu **Verifikasi & Persetujuan** di Panel Admin kini menggabungkan antrean persetujuan **Cuti** maupun **Izin Keluar** dalam satu menu dengan dua tab pengalih di bagian atas (*Persetujuan Cuti* dan *Persetujuan Izin Keluar*), sehingga navigasi sidebar tetap ringkas.

### 10.1 Antrean Verifikasi & Persetujuan Cuti

![Panel Verifikasi dan Antrean Persetujuan Cuti](./docs/manual-assets/10_admin_persetujuan.png)

Admin dapat memfilter antrean berdasarkan status (*Semua, Menunggu, Disetujui, Perubahan, Ditangguhkan, Ditolak*) atau mencari berdasarkan NIP/Nama. Setiap baris permohonan menyediakan tombol **Keputusan**, **Edit Data** (otomatis menyesuaikan/mengembalikan kuota bila durasi diubah), **Hapus** (otomatis memulihkan kuota bila sebelumnya Disetujui), dan **Cetak Form**.

### 10.2 Modal Keputusan & Penomoran Surat Cuti

![Modal Keputusan Approval dan Generator Nomor Surat](./docs/manual-assets/11_admin_modal_approval.png)

Saat memilih **Disetujui**, admin dapat langsung mengisi nomor urut untuk menghasilkan format surat resmi (`KPA` atau `SEK`), tanggal persetujuan atasan dan pemberi cuti, serta catatan pertimbangan.

### 10.3 Antrean Persetujuan & Edit Data Izin Keluar Kantor (Hakim & ASN)

![Panel Persetujuan Izin Keluar Kantor](./docs/manual-assets/10b_admin_persetujuan_izin_keluar.png)

Dengan memilih tab **Persetujuan Izin Keluar**, Administrator dapat:
1. Memantau ringkasan jumlah pengajuan (*Menunggu Approval, Disetujui/Siap Cetak, Ditolak*) serta menyaring berdasarkan **Kategori (`Hakim` / `ASN`)**, **Status**, atau **Nama/NIP/Keperluan**.
2. Mengklik **Proses Persetujuan** untuk menyetujui atau menolak pengajuan beserta catatan dan pengiriman notifikasi WhatsApp otomatis ke pemohon.
3. Mengklik **Edit** (berwarna kuning/amber) untuk membuka modal **Edit Data Izin Keluar**, memperbarui Pejabat Pemberi Izin (*Ketua/Wakil Ketua*), tanggal, jam keluar/kembali, atau keterangan keperluan apabila terdapat kekeliruan isian dari pemohon.
4. Mengklik **Hapus** untuk menghapus pengajuan bila dibatalkan/tidak valid.

### 10.4 Pengaturan Notifikasi WhatsApp & Pratinjau Pesan

Menu **Pengaturan Notifikasi** (`WA`) di Panel Admin kini menjadi pusat tunggal pengelolaan seluruh notifikasi WhatsApp KlikCuti (menggantikan menu master *Penerima Notifikasi Cuti* yang telah dihapus dari sidebar Master Data).

![Panel Pengaturan Penerima Notifikasi Cuti](./docs/manual-assets/20_admin_pengaturan_notifikasi.png)

#### Fitur Utama Pengaturan Notifikasi:
1. **Status Gateway Fonnte & Pengaturan Token Terenkripsi di Panel Admin**:
   - Memantau status koneksi perangkat WhatsApp dan sisa kuota pesan gateway melalui endpoint aman server-side (`/api/fonnte`).
   - Tersedia tombol **Token** pada kartu *Status Gateway WA* (atau tombol **Token Gateway** di panel bawah) agar admin instansi dapat langsung mengisi atau mengganti Token API Fonnte dari Panel Admin. Token dienkripsi **AES-256-GCM** di server dengan verifikasi **PIN Administrator** serta tidak pernah dikirim balik ke browser (hanya tampil dalam bentuk termasker seperti `••••••••abcd`).
2. **Pemisahan Tahap Penerima Notifikasi**:
   - **Notifikasi Pengajuan Cuti**: Daftar pengelola/analis kepegawaian yang langsung menerima pesan saat ada pengajuan cuti baru masuk.
   - **Pejabat Penerima Persetujuan Cuti**: Menu khusus untuk menetapkan **pejabat yang menerima pemberitahuan saat permohonan cuti telah disetujui/diputuskan**, sehingga pimpinan terkait langsung terinformasi.
   - Mendukung filter cakupan pegawai (*Semua, Khusus PNS, Khusus PPPK*) serta tombol aktif/jeda (*toggle*), tambah dari Master Pegawai/kustom (kolom keterangan tambahan pada formulir disederhanakan), dan tombol **Uji Notifikasi**.
3. **Pratinjau Format Pesan Notifikasi WA (Pengajuan & Persetujuan)**:
   - Di bagian bawah panel tersedia pratinjau langsung (*live preview*) tampilan pesan WhatsApp baik untuk **Notifikasi Pengajuan Cuti Baru** maupun **Notifikasi Persetujuan Cuti**, agar admin dapat memeriksa susunan teks dan variabel pesan sebelum dikirim.

![Pratinjau Format Pesan Notifikasi WhatsApp](./docs/manual-assets/20b_admin_pratinjau_notifikasi.png)

---

## BAB XI: PANEL ADMINISTRATOR — CETAK FORMULIR RESMI (CUTI & IZIN KELUAR)

Menu **Cetak Formulir** di Panel Admin menampilkan dua tab di bagian atas halaman, yaitu **Cetak Formulir Cuti** dan **Cetak Formulir Izin Keluar** (tanpa submenu berlebih di sidebar).

### 11.1 Blangko Cuti PNS (Standar Resmi BKN / MA)
Menghasilkan formulir A4 lengkap dengan **4 QR Code TTE** (Pemohon, Atasan Langsung, Paraf Petugas Cuti, dan Pejabat Pemberi Cuti):
![Pratinjau Cetak Blangko Cuti PNS](./docs/manual-assets/12_admin_cetak_pns.png)

### 11.2 Blangko Cuti PPPK (Standar Resmi BKN / MA)
![Pratinjau Cetak Blangko Cuti PPPK](./docs/manual-assets/13_admin_cetak_pppk.png)

### 11.3 Formulir Izin Keluar Hakim (Sesuai Lampiran PERMA Nomor 7 Tahun 2016)
Melalui tab **Cetak Formulir Izin Keluar**, Admin dapat memilih permohonan Izin Keluar Hakim yang telah disetujui untuk dicetak sesuai tata naskah **PERMA Nomor 7 Tahun 2016** (tanpa NIP Pejabat pada kolom pejabat dan tanpa No. HP, lengkap dengan nama hari & jam serta blok tanda tangan). Tersedia pula tombol **`Sesuaikan Penutup & Logo`** pada toolbar untuk mengubah tempat/tanggal surat, jabatan, nama, NIP penandatangan, dan logo TTE secara langsung sebelum dicetak:
![Pratinjau Cetak Formulir Izin Keluar Hakim](./docs/manual-assets/13b_admin_cetak_izin_keluar_hakim.png)

### 11.4 Formulir Izin Keluar ASN (Sesuai Lampiran Resmi ASN)
Untuk permohonan Izin Keluar ASN yang telah disetujui, sistem mencetak surat resmi lengkap dengan **Kop Surat dinamis Satuan Kerja**, bagian **A. Pejabat (Nama, Jabatan, & NIP Pejabat)**, **B. Pegawai ASN (Nama, NIP/Gol, & Unit Kerja)**, **C. Hari, Tanggal, Jam, & Keperluan**, serta blok penutup tanda tangan yang juga dapat disesuaikan lewat **`Sesuaikan Penutup & Logo`**:
![Pratinjau Cetak Formulir Izin Keluar ASN](./docs/manual-assets/13c_admin_cetak_izin_keluar_asn.png)

---

## BAB XII: PANEL ADMINISTRATOR — MANAJEMEN 9 MASTER DATA & KALENDER HARI LIBUR

Menu Master Data disederhanakan menjadi **Kelola 9 Master Data** yang rapi (karena *Master Penerima Notifikasi* kini terintegrasi di menu *Pengaturan Notifikasi* dan *Master KGB* telah ditiadakan):

1. **Akun Login (`Users`)** — Kelola username (`NIP`/`admin`), reset PIN (SHA-256), dan penetapan role (`admin` / `pegawai`).
   ![Master Data Akun Users](./docs/manual-assets/14_admin_master_users.png)
2. **Master Data Pegawai** — Data induk pegawai, jabatan, golongan, unit kerja, nomor WA, jenis kepegawaian (`PNS`/`PPPK`), dan status keaktifan (`Aktif`, `Non Aktif`, `Mutasi`).
   ![Master Data Pegawai](./docs/manual-assets/15_admin_master_pegawai.png)
3. **Masa Kerja Pegawai** — Pencatatan TMT sebagai dasar kalkulasi otomatis masa kerja tahun dan bulan.
4. **Kuota Cuti Pegawai** — Pengelolaan kuota tahunan ($n, n-1, n-2$), kuota sakit (`14`), melahirkan (`90`), **alasan penting (`10`)**, besar (`90`), dan CLTN (`1096`).
   ![Master Data Kuota Cuti](./docs/manual-assets/16_admin_master_cuti.png)
5. **Hari Libur Nasional (`Master_Libur`) dengan Pemilih Kalender Interaktif**:
   ![Master Data Hari Libur Nasional](./docs/manual-assets/17_admin_master_libur.png)
   - Saat admin mengklik tombol **Tambah Data** pada **Hari Libur Nasional**, sistem menampilkan **kalender interaktif yang bisa langsung diklik/dipilih** (lengkap dengan navigasi bulan/tahun dan penanda tanggal libur yang sudah terdaftar).
   - Setiap tanggal yang tersimpan di `Master_Libur` otomatis **tidak dihitung** dalam durasi pengajuan cuti berkategori **Hari Kerja** (*Cuti Tahunan, Cuti Sakit, dan Cuti Alasan Penting*).
   ![Modal Kalender Pemilih Hari Libur](./docs/manual-assets/17b_admin_master_libur_kalender.png)
6. **Petugas Cuti (Paraf)** — Daftar pejabat pemaraf verifikasi kepegawaian pada blangko Bagian V.
7. **Atasan PNS** — Daftar atasan langsung pegawai PNS.
8. **Atasan PPPK** — Daftar atasan langsung pegawai PPPK.
9. **Pejabat Pemberi Cuti** — Daftar pimpinan instansi pengesah keputusan cuti.

---

## BAB XIII: PANEL ADMINISTRATOR — REKAPITULASI CUTI & SISA CUTI AKHIR DESEMBER

![Panel Rekapitulasi Cuti Aparatur](./docs/manual-assets/21_admin_rekapitulasi.png)

1. **Tab 1 — Rekap Bulanan & Tahunan**:
   - Filter berdasarkan Tahun, Bulan, Jenis Cuti, Status, dan Pencarian Pegawai.
   - Menampilkan KPI ringkas, grafik batang distribusi 12 bulan interaktif, mode matriks bulanan, mode rincian transaksi (kolom tabel telah disederhanakan tanpa kolom *Keterangan* yang tidak diperlukan), serta tombol **Ekspor CSV** dan **Cetak Laporan**.
2. **Tab 2 — Rekap Sisa Cuti Akhir Desember (BKN No. 24/2017)**:
   - Menghitung otomatis sisa hak $N-2$ (hangus per 31 Desember), sisa $N-1$ (terbawa maks 6 hari), sisa tahun berjalan $N$ yang diakui sebagai sisa tahun lalu ($N-1$) di tahun berikutnya **maksimal 6 hari** *(apabila sisa tahun berjalan lebih dari 6 hari, misal 11 hari, maka yang diakui sebagai sisa tahun lalu adalah 6 hari saja)*, proyeksi hak tahun baru $(N+1)$, serta sisa cuti lainnya termasuk **Cuti Alasan Penting (maks 10 hari)**.
   - Dilengkapi fasilitas **scroll kiri & kanan** (scrollbar atas & bawah tersinkron serta tombol cepat `Kiri` / `Kanan` / awal / akhir) dan cetak Berita Acara Rekapitulasi Sisa Cuti tertanggal 31 Desember.

---

## BAB XIV: PANDUAN ANTARMUKA SMARTPHONE (APLIKASI MOBILE)

KlikCuti responsif penuh untuk layar smartphone melalui **Bottom Navigation Bar** (*Beranda, Kuota, Ajukan, Riwayat, Profil*) serta **Menu Drawer Mobile** untuk membuka *Izin Keluar*, *Perhitungan Cuti Tahunan*, *Informasi Pencipta*, dan *Panel Admin*:

| Beranda Mobile | Formulir Pengajuan Mobile |
| :---: | :---: |
| ![Tampilan Mobile Beranda](./docs/manual-assets/18_mobile_beranda.png) | ![Tampilan Mobile Formulir Pengajuan Cuti](./docs/manual-assets/19_mobile_pengajuan.png) |

---

## BAB XV: KLIKCUTI VERSI DEMO INTERAKTIF

Untuk keperluan uji coba mandiri, demonstrasi pimpinan, atau pengenalan kepada satuan kerja Peradilan Agama lain tanpa memengaruhi database produksi, tersedia **KlikCuti Versi Demo** pada alamat terpisah:

- **URL Demo Publik**: `https://klikcuti-demo.vercel.app`

![Halaman Login KlikCuti Versi Demo Interaktif](./docs/manual-assets/22_versi_demo_login.png)

### Karakteristik Versi Demo:
1. **Terisolasi Penuh dari Database Asli**: Berjalan menggunakan simulasi penyimpanan lokal browser (*localStorage*) dengan seluruh data pegawai, NIP, nomor WhatsApp, atasan, kuota, transaksi cuti, serta transaksi **Izin Keluar Hakim & ASN** berupa **data contoh fiktif** (`Pengadilan Agama Percontohan`).
2. **Masuk Cepat 1 Klik (4 Peran Demo)**: Tersedia 4 tombol cepat di halaman login demo dengan PIN default `123456`:
   - **Admin Demo** (`admin`) — mencoba verifikasi & persetujuan (Cuti & Izin Keluar beserta Edit/Hapus), Cetak Formulir (Cuti & Izin Keluar), Rekapitulasi, Pengaturan Notifikasi, dan 9 Master Data.
   - **Hakim Demo** (`Drs. H. Ridwan Hakim, M.H.` — `197906122005021007`) — mencoba formulir & riwayat **Izin Keluar Hakim (PERMA 7/2016)** serta pengajuan cuti.
   - **Pegawai PNS Demo** (`Budi Santoso, S.H.` — `199204152019031005`) — mencoba pengajuan Cuti PNS & **Izin Keluar ASN**.
   - **Pegawai PPPK Demo** (`Dewi Lestari, A.Md.` — `199509082024212006`) — mencoba pengajuan Cuti PPPK & **Izin Keluar ASN**.
3. **Tombol Reset Demo**: Di bilah navigasi atas tersedia tombol **Reset Demo** untuk mengembalikan seluruh data simulasi (termasuk data cuti & izin keluar) kembali ke kondisi awal kapan saja.

---

## BAB XVI: STANDAR OPERASIONAL PROSEDUR (SOP) & TANYA JAWAB (FAQ)

### 16.1 Standar Operasional Prosedur (SOP) Layanan Cuti & Izin Keluar
1. **Pengajuan Cuti**: Aparatur login menggunakan NIP dan PIN, memilih jenis cuti serta periode tanggal (sistem otomatis menghitung hari kerja/kalender), memilih atasan dan pemberi cuti, lalu mengirim permohonan.
2. **Pengajuan Izin Keluar Kantor (Hakim / ASN)**: Hakim atau ASN membuka menu *Izin Keluar &rarr; Izin Keluar Hakim / Izin Keluar ASN*, memilih Pejabat Pemberi Izin (*Ketua* atau *Wakil Ketua*), mengisi tanggal (hari muncul otomatis), jam keluar/kembali, dan keperluan, lalu mengklik tombol **Ajukan**. Sistem otomatis menyimpan permohonan dan mengirim notifikasi WhatsApp ke **Pejabat yang dipilih (Ketua/Wakil Ketua)**, **Admin**, serta **Kasubag Kepegawaian**.
3. **Verifikasi, Edit, & Persetujuan Admin**: Admin membuka menu **Verifikasi & Persetujuan** (*tab Persetujuan Cuti* atau *Persetujuan Izin Keluar*). Khusus pengajuan Izin Keluar, Admin dapat menggunakan tombol **Edit** apabila ada data yang perlu disesuaikan sebelum atau sesudah diputuskan, serta memproses persetujuan yang otomatis mengirim WA pemberitahuan ke pemohon.
4. **Cetak Arsip Resmi**: Admin membuka menu **Cetak Formulir &rarr; Formulir Cuti** (A4 ber-4 QR TTE) atau **Cetak Formulir &rarr; Formulir Izin Keluar** (template resmi PERMA 7/2016 untuk Hakim & template resmi ASN lengkap dengan Kop Surat satker).

### 16.2 Pertanyaan yang Sering Diajukan (FAQ)

**T: Mengapa tombol "Daftar Akun" dan "Lupa PIN?" tidak ada di halaman login?**  
*J: Demi keamanan sistem dan mencegah akses tidak sah, pengelolaan akun pegawai dan reset PIN dilakukan terpusat oleh Administrator Kepegawaian melalui menu "Akun Login (Users)". Apabila Anda lupa PIN, silakan hubungi bagian Kepegawaian. Jika Anda sudah berhasil masuk dan ingin mengganti PIN, gunakan form Ganti PIN di menu "Profil & TTE Digital".*

**T: Berapa kuota Cuti Alasan Penting saat ini?**  
*J: Kuota Cuti Alasan Penting (khusus PNS) saat ini adalah **10 Hari** dan dihitung berdasarkan **hari kerja** (hari libur tidak dihitung).*

**T: Bagaimana perbedaan perhitungan Hari Kerja dan Hari Kalender pada jenis cuti?**  
*J: **Cuti Tahunan, Cuti Sakit, dan Cuti Alasan Penting** dihitung berdasarkan **Hari Kerja** sehingga Sabtu, Minggu, dan tanggal di Master Hari Libur tidak memotong kuota. Sebaliknya, **Cuti Melahirkan, Cuti Besar, dan CLTN** dihitung berdasarkan **Hari Kalender** sehingga hari libur dan akhir pekan ikut dihitung.*

**T: Bagaimana alur notifikasi dan pilihan pejabat pada formulir Izin Keluar Hakim & ASN?**  
*J: Pada formulir Izin Keluar (baik Hakim maupun ASN), pilihan **Nama Pejabat** hanya menampilkan **Ketua** dan **Wakil Ketua**. Untuk ASN, memilih pejabat otomatis mengisi Jabatan dan NIP Pejabat; untuk Hakim, jabatan terisi otomatis tanpa kolom NIP Pejabat dan tanpa kolom No. HP pada identitas Hakim, serta keduanya menampilkan **Nama Hari** otomatis. Saat tombol Ajukan diklik, notifikasi WhatsApp otomatis terkirim ke Pejabat yang dipilih, Admin, dan Kasubag Kepegawaian tanpa perlu klik kirim manual.*

**T: Mengapa menu "Approval Izin Keluar" tidak ada di sidebar Panel Admin?**  
*J: Persetujuan Izin Keluar telah disatukan ke dalam menu **Verifikasi & Persetujuan** (pada tab **Persetujuan Izin Keluar**) agar daftar menu Panel Admin tetap ringkas dan tidak duplikat. Di tab tersebut juga tersedia tombol **Edit** untuk memperbarui data pengajuan Izin Keluar.*

**T: Di mana letak halaman Informasi Pencipta aplikasi?**  
*J: Klik menu tersendiri **Informasi Pencipta** pada bagian **Menu Utama** di sidebar (dapat diakses semua pengguna: Hakim, ASN, dan Admin).*

**T: Bagaimana cara menambah hari libur agar otomatis dikecualikan dari hitungan cuti?**  
*J: Administrator membuka menu "Kelola 9 Master Data &rarr; Hari Libur Nasional", klik Tambah Data, lalu cukup mengklik tanggal langsung pada kalender interaktif yang muncul.*

**T: Bagaimana cara mengatur pejabat yang menerima pemberitahuan saat cuti disetujui?**  
*J: Buka menu "Pengaturan Notifikasi" (WA) di Panel Admin, tambahkan atau pilih pejabat dengan jenis notifikasi tahap "Persetujuan Cuti" (atau "Semua"). Anda juga dapat memeriksa bentuk pesannya langsung di panel "Pratinjau Format Pesan Notifikasi WA".*

**T: Apakah tersedia aplikasi demo untuk dicoba tanpa merusak data asli kantor?**  
*J: Ya. Buka `https://klikcuti-demo.vercel.app` yang berisi data simulasi fiktif lengkap (termasuk Cuti & Izin Keluar Hakim/ASN), 4 tombol masuk cepat (**Admin Demo, Hakim Demo, Pegawai PNS Demo, Pegawai PPPK Demo**), serta tombol "Reset Demo" di bilah atas.*

**T: Jika aplikasi digunakan di instansi/Pengadilan Agama lain, bagaimana cara mengganti Kop Surat, Logo Instansi, dan Kontak Kop Surat?**  
*J: Masuk sebagai **Admin**, buka menu **Panel Admin &rarr; Pengaturan Kop Surat** (atau klik tombol **Ubah** di Dashboard). Di halaman tersebut tersedia **Pratinjau Langsung Kop Surat Resmi** untuk mengubah Baris 1–4 kop surat, Kode Satker, Alamat, Kontak Kop Surat (website, email, telepon), serta mengunggah **Logo Kop Surat (Instansi)** atau menempel URL gambarnya, lalu klik **Simpan Pengaturan Kop Surat** tanpa perlu mengedit kode program. Bagian penutup surat pada Cetak Izin Keluar juga dapat disesuaikan langsung lewat tombol **Sesuaikan Penutup & Logo**.*

---

*Buku Panduan Pengguna (Manual Book) KlikCuti &copy; bangQo-2026. Seluruh Hak Cipta Dilindungi Undang-Undang.*
