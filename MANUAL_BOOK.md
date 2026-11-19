# BUKU PANDUAN PENGGUNA (MANUAL BOOK)
# KLIKCUTI
### KANAL LAYANAN INFORMASI KEPEGAWAIAN UNTUK CUTI
### PENGADILAN AGAMA LUMAJANG — EDISI TAHUN 2026
#### Versi Sistem: 2.0 (Modern React 19 • Vite • Tailwind CSS • Supabase Cloud)

---

> [!NOTE]
> **Dokumen Resmi Operasional Sistem**: Panduan ini diterbitkan sebagai pedoman resmi operasional layanan cuti aparatur pada **Pengadilan Agama Lumajang**. Seluruh materi dan cuplikan layar (*screenshot*) diselaraskan langsung dengan pembaruan antarmuka identitas visual, logo resmi, skema warna harmonis Terracotta-Forest Green, tata letak *no-scroll*, serta modul mutakhir penyesuaian/pengembalian kuota cuti aktif.

---

## DAFTAR ISI

1. [Informasi Dokumen & Identitas Sistem](#1-informasi-dokumen--identitas-sistem)
2. [Bab I: Pendahuluan & Transformasi Digital Layanan Cuti](#bab-i-pendahuluan--transformasi-digital-layanan-cuti)
3. [Bab II: Matriks Hak Akses & Peran Pengguna (Role-Based Access Control)](#bab-ii-matriks-hak-akses--peran-pengguna-role-based-access-control)
4. [Bab III: Akses Sistem, Aktivasi Akun, & Keamanan PIN](#bab-iii-akses-sistem-aktivasi-akun--keamanan-pin)
5. [Bab IV: Modul Beranda (Dashboard) Pegawai](#bab-iv-modul-beranda-dashboard-pegawai)
6. [Bab V: Modul Informasi & Ketentuan Kuota Cuti](#bab-v-modul-informasi--ketentuan-kuota-cuti)
7. [Bab VI: Modul Formulir Pengajuan Cuti Interaktif](#bab-vi-modul-formulir-pengajuan-cuti-interaktif)
8. [Bab VII: Modul Pemantauan & Riwayat Pengajuan Cuti](#bab-vii-modul-pemantauan--riwayat-pengajuan-cuti)
9. [Bab VIII: Modul Profil Aparatur & Tanda Tangan Elektronik (TTE)](#bab-viii-modul-profil-aparatur--tanda-tangan-elektronik-tte)
10. [Bab IX: Panel Administrator — Verifikasi, Persetujuan, Antrean Cuti, & Pengembalian Kuota](#bab-ix-panel-administrator--verifikasi-persetujuan--antrean-cuti)
11. [Bab X: Panel Administrator — Cetak Formulir Cuti Standar Resmi BKN / MA](#bab-x-panel-administrator--cetak-formulir-cuti-standar-resmi-bkn--ma)
12. [Bab XI: Panel Administrator — Manajemen 10 Master Data](#bab-xi-panel-administrator--manajemen-10-master-data)
13. [Bab XII: Panel Administrator — Rekapitulasi Cuti Bulanan, Tahunan, & Sisa Cuti Akhir Desember](#bab-xii-panel-administrator--rekapitulasi-cuti-bulanan-tahunan--sisa-cuti-akhir-desember)
14. [Bab XIII: Panduan Antarmuka Smartphone (Aplikasi Mobile)](#bab-xiii-panduan-antarmuka-smartphone-aplikasi-mobile)
15. [Bab XIV: Standar Operasional Prosedur (SOP) & Tanya Jawab (FAQ)](#bab-xiv-standar-operasional-prosedur-sop--tanya-jawab-faq)

---

## 1. INFORMASI DOKUMEN & IDENTITAS SISTEM

| Atribut Dokumen | Deskripsi Keterangan |
| :--- | :--- |
| **Nama Aplikasi** | **KlikCuti** |
| **Subjudul Resmi** | **Kanal Layanan Informasi Kepegawaian untuk Cuti** |
| **Instansi Pengguna** | **Pengadilan Agama Lumajang — Mahkamah Agung Republik Indonesia** |
| **Versi Rilis** | Versi 2.0 (Modern Cloud Edition - Edisi November 2026) |
| **Identitas Visual & Logo** | Logo Resmi 3D KlikCuti (*Squircle* lis ganda emas-terracotta, latar *forest green*, aksen kursor klik interaktif, kalender mini, dan dedaunan) |
| **Tema & Skema Warna** | Harmonisasi *Terracotta* (`#B55A30`) & *Forest Green* (`#1A3B2B`), Layout *No-Scroll Login* Presisi |
| **Hak Cipta Sistem** | Hak Cipta &copy; bangQo-2026. Seluruh Hak Cipta Dilindungi Undang-Undang. |
| **Basis Arsitektur** | Web Application Modern (React 19, Vite, Tailwind CSS, Supabase PostgreSQL Database) |
| **Dukungan Perangkat** | Komputer PC / Desktop, Laptop, Tablet, serta Smartphone (Android & iOS) |
| **Karakteristik Kunci** | Otomatisasi Hari Kerja, Pemotongan Kuota Bertingkat, Pengembalian (*Refund*) Kuota Presisi, 4 QR Code TTE, Integrasi Notifikasi WhatsApp |

---

## BAB I: PENDAHULUAN & TRANSFORMASI DIGITAL LAYANAN CUTI

### 1.1 Latar Belakang & Filosofi Sistem
Pemberian hak cuti merupakan instrumen strategis pembinaan aparatur sipil negara dalam rangka menjaga produktivitas, kesejahteraan lahir batin, serta akuntabilitas kinerja. Pada era terdahulu, permohonan cuti diproses secara konvensional atau menggunakan lembar sebar *Google Sheets/Google Apps Script (GAS)* yang memiliki keterbatasan skalabilitas, rawan tumpang tindih tanggal (*date overlapping*), dan memerlukan verifikasi perhitungan hari kerja secara manual.

Aplikasi **KlikCuti Versi 2.0** dihadirkan oleh Pengadilan Agama Lumajang sebagai wujud nyata modernisasi birokrasi peradilan yang **cepat, transparan, terintegrasi, dan nir-kertas (*paperless friendly*)**.

### 1.2 Pilar Utama Aplikasi KlikCuti

```mermaid
graph TD
    A["<b>KlikCuti PA Lumajang</b>"] --> B["<b>Kalkulasi Presisi</b><br/>Kuota n, n-1, n-2 & Hari Kerja Otomatis"]
    A --> C["<b>Keabsahan TTE Digital</b><br/>4 QR Code Otentik Standar BKN/MA"]
    A --> D["<b>Dual-Mode Responsif</b><br/>Desktop Sidebar & Mobile Bottom Nav"]
    A --> E["<b>Notifikasi Terkoneksi</b><br/>WhatsApp Otomatis ke Analis SDM"]
```

1. **Akurasi Perhitungan Hak Cuti & Masa Kerja**:
   - Menghitung hak cuti tahunan berjalan ($n$), hak tahun lalu ($n-1$), dan 2 tahun lalu ($n-2$) dengan formula baku kepegawaian.
   - Menghitung masa kerja secara presisi berdasarkan Tanggal Mulai Tugas (TMT) secara otomatis hingga satuan tahun dan bulan.
2. **Kalkulasi Hari Kerja Otomatis**:
   - Sistem secara otomatis mengecualikan hari Sabtu dan Minggu (5 hari kerja).
   - Terintegrasi dengan kalender `master_libur` (Libur Nasional & Cuti Bersama SKB 3 Menteri) sehingga lama hari cuti yang terpotong 100% akurat.
3. **Penerbitan Blangko Cuti Resmi Siap Cetak**:
   - Menghasilkan format formulir standar Badan Kepegawaian Negara (BKN) dan Mahkamah Agung RI untuk pegawai **PNS** maupun **PPPK**.
   - Dilengkapi **4 QR Code Tanda Tangan Elektronik (TTE)**: Pemohon, Atasan Langsung, Paraf Petugas Kepegawaian, dan Pejabat Pemberi Cuti.
4. **Notifikasi WhatsApp Instan**:
   - Pemohon dapat langsung mengirimkan konfirmasi permohonan cuti ke nomor WhatsApp Analis SDM dan Sekretaris cukup dengan sekali klik.

### 1.3 Alur Kerja Pengajuan Cuti (End-to-End Workflow)

```mermaid
sequenceDiagram
    autonumber
    actor Pegawai as Pegawai (Pemohon)
    participant Sistem as Aplikasi KlikCuti
    actor Atasan as Atasan Langsung
    actor Admin as Petugas Cuti (Kepegawaian)
    actor Pejabat as Pejabat Pemberi Cuti

    Pegawai->>Sistem: Login NIP & Ajukan Permohonan Cuti
    Sistem-->>Pegawai: Validasi Kuota & Cek Bentrok Hari Libur
    Pegawai->>Admin: Kirim Notifikasi WhatsApp Otomatis
    Admin->>Sistem: Buka Panel Antrean Persetujuan
    Admin->>Sistem: Verifikasi & Catat Keputusan (Disetujui/Perubahan/Tolak)
    Sistem->>Sistem: Generate No Surat Resmi & Potong Kuota Otomatis
    Admin->>Sistem: Cetak Formulir Resmi Blangko A4 (4 QR TTE)
    Sistem-->>Pegawai: Status di Riwayat Cuti Berubah "Disetujui"
```

---

## BAB II: MATRIKS HAK AKSES & PERAN PENGGUNA (ROLE-BASED ACCESS CONTROL)

Sistem KlikCuti menerapkan pemisahan tugas (*separation of duties*) berbasis peran untuk menjaga integritas data kepegawaian:

| Peran (Role) | Kredensial Masuk | Lingkup Wewenang & Tanggung Jawab |
| :--- | :--- | :--- |
| **Super Admin / Kepegawaian** | Username `admin` | Akses penuh ke seluruh menu: Verifikasi & Keputusan Cuti, Edit & Penyesuaian/Pengembalian Kuota, Generator Nomor Surat, Cetak Formulir PNS & PPPK, Rekapitulasi Cuti, serta kelola 10 Master Data. |
| **Pegawai (PNS / PPPK)** | NIP 18 Digit | Akses mandiri: Dashboard, Informasi Kuota Pribadi, Form Pengajuan Cuti, Riwayat Pengajuan, Profil Pribadi, dan QR Barcode TTE. |
| **Atasan Langsung** | NIP 18 Digit | Pejabat struktural/fungsional yang memberikan pertimbangan pada kolom persetujuan atasan langsung. |
| **Pejabat Pemberi Cuti** | NIP 18 Digit | Ketua / Sekretaris Pengadilan Agama Lumajang yang berwenang menetapkan keputusan sah permohonan cuti. |

### Matriks Ketersediaan Fitur Berdasarkan Peran

| Modul / Menu Aplikasi | Pegawai Pemohon | Administrator Kepegawaian |
| :--- | :---: | :---: |
| Layar Masuk, Aktivasi Akun, & Reset PIN | &check; | &check; |
| Beranda & Ringkasan Kuota Pribadi | &check; | &check; |
| Simulasi & Detail Kuota Cuti Tahunan/Lainnya | &check; | &check; |
| Formulir Pengajuan Cuti Baru | &check; | &check; |
| Riwayat Pengajuan Cuti Pribadi | &check; | &check; |
| Profil Aparatur & TTE Digital | &check; | &check; |
| Panel Verifikasi & Antrean Persetujuan Cuti | &cross; *(Restricted)* | &check; *(Full Access)* |
| Fitur Edit Data Pengajuan & Pengembalian (*Refund*) Kuota | &cross; *(Restricted)* | &check; *(Full Access)* |
| Generator Format Nomor Surat Cuti (KPA / SEK) | &cross; *(Restricted)* | &check; *(Full Access)* |
| Cetak Blangko Cuti Resmi Standar BKN (A4) | &cross; *(Restricted)* | &check; *(Full Access)* |
| Panel Rekapitulasi Cuti Bulanan, Tahunan, & Sisa Desember | &cross; *(Restricted)* | &check; *(Full Access)* |
| Pengelolaan 10 Master Data (Users, Pegawai, Libur, dll.) | &cross; *(Restricted)* | &check; *(Full Access)* |

---

## BAB III: AKSES SISTEM, AKTIVASI AKUN, & KEAMANAN PIN

### 3.1 Layar Masuk (Login) Aplikasi

Akses ke dalam KlikCuti dilindungi dengan otentikasi NIP dan PIN 6 angka terenkripsi. Antarmuka login dirancang dengan prinsip **Presisi No-Scroll Layout** yang mengunci seluruh elemen tampilan dalam satu pandangan layar utuh (tanpa scrollbar ganda) baik pada laptop, monitor desktop, maupun smartphone.

![Layar Masuk Utama KlikCuti](./docs/manual-assets/01_login.png)

#### Karakteristik Visual Antarmuka Masuk:
- **Banner Atas Terracotta (`#B55A30`)**: Menampilkan Logo Resmi 3D *KlikCuti* dalam frame elegan, judul aplikasi tebal, serta subjudul 2 baris rapi:
  > **KLIKCUTI**  
  > **KANAL LAYANAN INFORMASI KEPEGAWAIAN UNTUK CUTI**
- **Form Card Elegan**: Berlatar putih bersih dengan rounded border modern, kolom input NIP dan PIN yang nyaman digunakan, serta tombol visibilitas kata sandi (lihat/sembunyikan PIN).
- **Tombol Masuk Harmonis**: Tombol berlabel **Masuk ke Dashboard &rarr;** dengan warna terracotta serasi yang responsif terhadap sentuhan/klik (*active:scale-95*).
- **Teks Hak Cipta Presisi**: Terletak di bagian bawah layar secara presisi di tengah vertikal antara batas bawah kartu login dan tepi layar:  
  **Hak Cipta &copy; bangQo-2026. Seluruh Hak Cipta Dilindungi Undang-Undang.**

#### Petunjuk Masuk (Login):
1. Buka peramban web (*Google Chrome, Microsoft Edge, atau Safari*) dan arahkan ke alamat web KlikCuti.
2. Masukkan **Username / NIP Pegawai**:
   - Untuk Pegawai: Ketikkan **18 digit NIP** (contoh: `197805142006041014`).
   - Untuk Administrator: Ketikkan `admin`.
3. Masukkan **PIN / Password**:
   - Untuk akun standar awal, PIN bawaan adalah `123456`.
4. Klik tombol **Masuk ke Dashboard &rarr;**.
5. Sistem akan memvalidasi data secara instan. Jika kredensial sesuai, pengguna langsung diarahkan ke Dashboard Pegawai atau Panel Administrator.

> [!TIP]
> **Daftar Akun Uji Coba Default:**
> - **Super Administrator:** username `admin` / sandi `123456`
> - **Achmad Chozin, S.H. (Sekretaris):** NIP `197805142006041014` / PIN `123456`
> - **Nindyra Ayu Sagita, S.Sos. (Analis SDM):** NIP `199411262019032008` / PIN `123456`
> - **Mas Khabibah Nur, S.H. (Kasubbag Ortala):** NIP `197011061994032004` / PIN `123456`
> - **Budi Santoso, S.Kom. (Pranata Komputer):** NIP `199001012022031005` / PIN `123456`

---

### 3.2 Prosedur Aktivasi Akun Pegawai Baru

Pegawai baru yang sudah didaftarkan pada database kepegawaian namun belum memiliki kata sandi dapat melakukan registrasi mandiri melalui tab **Daftar Akun**.

![Form Aktivasi Akun Pegawai Baru](./docs/manual-assets/02_aktivasi_akun.png)

#### Langkah Pendaftaran Akun:
1. Pada layar login, klik tautan **📝 Daftar Akun** di bagian bawah form.
2. Masukkan **18 digit NIP Anda**. Sistem akan memeriksa keberadaan NIP pada master pegawai.
3. Masukkan **PIN Baru (6 Angka)** yang mudah Anda ingat.
4. Ulangi pengisian pada kolom **Konfirmasi PIN Baru**.
5. Klik **Daftarkan Akun Sekarang**. Setelah sukses, Anda dapat langsung login menggunakan PIN baru tersebut.

---

### 3.3 Prosedur Lupa PIN & Pemulihan Kata Sandi

Apabila aparatur lupa kombinasi 6 angka PIN masuk, pemulihan mandiri dapat dilakukan secara instan.

![Form Lupa PIN Pegawai](./docs/manual-assets/03_lupa_pin.png)

#### Langkah Reset PIN:
1. Pada layar login, klik tautan **❓ Lupa PIN?**.
2. Masukkan **18 digit NIP**.
3. Masukkan **Nomor WhatsApp Aktif** yang telah terdaftar di data kepegawaian (sebagai validasi identitas).
4. Buat **PIN Baru (6 Angka)**.
5. Klik tombol **Setel Ulang PIN**. Sistem memperbarui kata sandi secara otomatis.

---

## BAB IV: MODUL BERANDA (DASHBOARD) PEGAWAI

### 4.1 Tinjauan Visual Beranda Pegawai

Setelah berhasil login sebagai Pegawai, sistem menyajikan ringkasan profil dinamis, status hak cuti tahunan, pintasan navigasi, serta panduan alur kerja cuti.

![Beranda Dashboard Pegawai KlikCuti](./docs/manual-assets/04_dashboard_pegawai.png)

### 4.2 Elemen-Elemen Utama Beranda:

1. **Header Profil Aparatur**:
   - Menampilkan sapaan resmi, nama lengkap bergelar, NIP 18 digit, jabatan, serta instansi induk (Pengadilan Agama Lumajang).
2. **Widget Kuota Cuti Tahunan Cepat**:
   - Menampilkan angka sisa hak cuti tahun berjalan ($n$), hak tahun lalu ($n-1$), hak 2 tahun lalu ($n-2$), dan **Total Hak Cuti Aktif**.
3. **Kartu Tindakan Cepat (Quick Action Cards)**:
   - **Ajukan Cuti Baru**: Membuka langsung formulir permohonan cuti online.
   - **Cek Kuota Lengkap**: Membuka rincian seluruh kategori cuti (Sakit, Besar, Melahirkan, Penting, CLTN).
   - **Riwayat Permohonan**: Melihat status approval pengajuan cuti yang telah dikirimkan.
   - **Profil & TTE**: Meninjau identitas kepegawaian dan QR Code tanda tangan elektronik.
4. **Infografis Alur 3 Langkah Pengajuan Cuti**:
   - Panduan praktis bagi aparatur: *1) Isi Formulir & Kirim &rarr; 2) Verifikasi Kepegawaian & Pimpinan &rarr; 3) Cetak Formulir Sah*.

### 4.3 Struktur Menu Navigasi Sidebar (Forest Green Theme)

Bilah navigasi samping (*sidebar*) dirancang menggunakan warna kedinasan **Forest Green** (`#1A3B2B`) yang harmonis dan berwibawa:
- **Logo & Identitas Aplikasi**: Menampilkan logo resmi 3D *KlikCuti* yang terpadu dengan subjudul resmi 2 baris.
- **Daftar Menu Utama Aparatur**:
  1. 📊 **Dashboard Pengantar**: Halaman beranda utama ringkasan profil dan panduan.
  2. 📅 **Informasi Kuota Cuti**: Rincian hak kuota cuti tahunan ($n, n-1, n-2$) serta kuota cuti non-tahunan.
  3. 📝 **Ajukan Permohonan Cuti**: Formulir pengajuan cuti baru dengan kalkulasi otomatis hari kerja.
  4. 🕒 **Riwayat Pengajuan Cuti**: Pemantauan status persetujuan berkas usulan cuti.
  5. 👤 **Profil & TTE Digital**: Identitas kepegawaian mandiri, barcode QR TTE, dan pembaruan PIN masuk.

> [!NOTE]
> **Penyederhanaan Antarmuka Layanan Cuti**: Menu Kenaikan Gaji Berkala (KGB) telah ditiadakan dari bilah navigasi agar sistem beroperasi 100% fokus sebagai ekosistem spesialis manajemen cuti kepegawaian yang cepat, bersih, dan ringkas.

---

## BAB V: MODUL INFORMASI & KETENTUAN KUOTA CUTI

### 5.1 Tinjauan Visual Informasi Kuota

Halaman ini membedah kalkulasi kuota cuti aparatur secara komprehensif sesuai tata aturan BKN dan Mahkamah Agung RI.

![Informasi Kuota Cuti KlikCuti](./docs/manual-assets/05_kuota_cuti.png)

### 5.2 Formula Hak Cuti Tahunan ASN

Hak cuti tahunan dihitung dengan rumus kumulatif maksimal 3 tahun berjalan:

$$\text{Total Hak Cuti Tahunan} = \text{Sisa } (n-2) + \text{Sisa } (n-1) + \text{Hak } (n)$$

- **Tahun Berjalan ($n$)**: Hak dasar 12 hari kerja setiap tahun.
- **Tahun Lalu ($n-1$)**: Sisa cuti tahun sebelumnya yang belum diambil (maksimal 6 hari bila ada akumulasi tahun berjalan).
- **Dua Tahun Lalu ($n-2$)**: Sisa cuti 2 tahun sebelumnya yang belum gugur (maksimal 6 hari).
- **Mekanisme Pemotongan Kuota Bertingkat**: Saat permohonan disetujui, sistem secara cerdas memotong saldo tertua terlebih dahulu:
  $$\text{Pemotongan: } (n-2) \longrightarrow (n-1) \longrightarrow (n)$$
  Sehingga hak cuti pegawai tidak cepat hangus/gugur karena kadaluwarsa waktu.

### 5.3 Ketentuan Kuota Jenis Cuti Lainnya

| Jenis Cuti | Kuota Maksimal | Ketentuan Khusus / Syarat Berkas |
| :--- | :---: | :--- |
| **Cuti Sakit** | **14 Hari** *(Dapat diperpanjang)* | Wajib melampirkan Surat Keterangan Sakit dari Dokter Pemerintah / Puskesmas / Rumah Sakit. |
| **Cuti Alasan Penting (CAP)** | **30 Hari** | Keluarga inti sakit keras/meninggal, melangsungkan perkawinan pertama, musibah bencana alam (Khusus PNS). |
| **Cuti Melahirkan** | **90 Hari** *(3 Bulan)* | Diberikan untuk kelahiran anak pertama s.d. anak ketiga bagi aparatur wanita (PNS & PPPK). |
| **Cuti Besar / Ibadah Haji** | **90 Hari** *(3 Bulan)* | Telah bekerja minimal 5 tahun terus-menerus tanpa putus; menunaikan ibadah haji/umrah pertama (Khusus PNS). |
| **CLTN (Di Luar Tanggungan Negara)**| **1096 Hari** *(3 Tahun)* | Menemani pasangan tugas negara/belajar ke luar negeri; telah bekerja minimal 5 tahun terus-menerus (Khusus PNS). |

### 5.4 Ketentuan Hak Cuti Khusus PPPK (PP No. 49 Tahun 2018)

Berdasarkan ketentuan **Peraturan Pemerintah (PP) Nomor 49 Tahun 2018 tentang Manajemen Pegawai Pemerintah dengan Perjanjian Kerja (Pasal 77–85)** dan **Peraturan BKN Nomor 7 Tahun 2022**, aparatur **PPPK hanya berhak mendapatkan 3 (tiga) jenis cuti dalam 1 tahun**:

1. **Cuti Tahunan**: Diberikan paling lama **12 hari kerja** bagi PPPK yang telah bekerja paling sedikit 1 (satu) tahun secara terus-menerus. Cuti tahunan PPPK **tidak dapat diakumulasikan** ke tahun berikutnya (tidak ada saldo $n-1$ dan $n-2$).
2. **Cuti Sakit**: Diberikan paling lama **1 bulan** (dapat diperpanjang hingga 1 bulan lagi) dengan menyertakan surat keterangan dokter.
3. **Cuti Melahirkan**: Diberikan paling lama **3 bulan** (90 hari) untuk kelahiran anak pertama sampai dengan anak ketiga selama masa perjanjian kerja.

> [!IMPORTANT]
> **Pembatasan Hak Cuti PPPK**: PPPK **tidak berhak** mengajukan *Cuti Alasan Penting (CAP)*, *Cuti Besar / Ibadah Haji*, maupun *Cuti di Luar Tanggungan Negara (CLTN)*. Sistem KlikCuti secara otomatis mengunci dan membatasi pilihan jenis cuti bagi PPPK serta memvalidasi setiap pengajuan agar terhindar dari ketidaksesuaian regulasi.

---

## BAB VI: MODUL FORMULIR PENGAJUAN CUTI INTERAKTIF

### 6.1 Identitas Pemohon & Otomatisasi Masa Kerja

Formulir pengajuan cuti KlikCuti dilengkapi kecerdasan sistem yang mengisi seluruh data dasar pegawai secara otomatis tanpa perlu diketik manual.

![Bagian Atas Formulir Pengajuan Cuti](./docs/manual-assets/06_pengajuan_cuti.png)

1. **Auto-Fill Identitas**:
   - Nama Pegawai, NIP, Jabatan, Golongan/Ruang, dan Unit Kerja otomatis terisi dari sesi aktif.
2. **Kalkulasi Masa Kerja Presisi**:
   - Sistem membaca tanggal TMT (Terhitung Mulai Tanggal) pada tabel `masa_kerja` lalu menghitung selisih matematis hingga tanggal pengajuan cuti.
   - Hasilnya ditampilkan dalam format baku: `X Tahun Y Bulan` (contoh: *18 Tahun 2 Bulan*).
3. **Pilihan Jenis Cuti**:
   - Untuk pegawai **PNS**: Tersedia 6 pilihan cuti (*Cuti Tahunan, Cuti Sakit, Cuti Alasan Penting, Cuti Melahirkan, Cuti Besar, dan CLTN*).
   - Khusus pegawai **PPPK**: Pilihan dibatasi secara otomatis menjadi **hanya 3 jenis cuti** (*Cuti Tahunan, Cuti Sakit, dan Cuti Melahirkan*) sesuai PP No. 49 Tahun 2018.
   - Saat jenis cuti dipilih, sistem langsung menampilkan indikator sisa kuota yang masih tersedia.

---

### 6.2 Periode Cuti & Kalkulasi Hari Kerja Otomatis

KlikCuti menerapkan algoritma **pengecualian hari non-kerja presisi**:

![Kalkulasi Hari Kerja Otomatis](./docs/manual-assets/06_pengajuan_cuti.png)

- Saat pemohon memilih **Tanggal Mulai Cuti** dan **Tanggal Akhir Cuti**, sistem langsung menghitung total durasi hari.
- Hari Sabtu dan Minggu otomatis dikeluarkan dari hitungan (nilai 0 hari kerja).
- Tanggal yang tercatat pada master data `master_libur` (Libur Nasional dan Cuti Bersama) otomatis dikeluarkan dari hitungan.
- **Hasil**: Angka **Lama Cuti (Hari Kerja)** yang tampil merupakan hari kerja efektif sesungguhnya yang akan memotong kuota.
- **Validasi Overlap (Anti-Bentrok)**: Sistem menolak permohonan jika tanggal cuti berbenturan dengan pengajuan lain yang sedang berjalan.

---

### 6.3 Pemilihan Pejabat, Bukti Berkas, & Notifikasi WhatsApp

Bagian bawah formulir memuat parameter persetujuan atasan dan pejabat instansi:

![Bagian Bawah Formulir Pengajuan Cuti](./docs/manual-assets/07_pengajuan_cuti_bawah.png)

1. **Pilihan Formulir (Blangko PNS vs PPPK)**:
   - Menyesuaikan format tata letak cetak dokumen sesuai status kepegawaian aparatur pemohon.
2. **Dropdown Atasan Langsung Dinamis**:
   - Memilih atasan langsung pemohon (Wakil Ketua, Panitera, atau Sekretaris).
   - NIP atasan langsung terisi otomatis sesuai nama yang dipilih.
3. **Dropdown Pejabat Pemberi Cuti**:
   - Menentukan pejabat pengesah cuti (Ketua Pengadilan Agama Lumajang atau Sekretaris).
4. **Lampiran Dokumen Bukti (Opsional / Wajib untuk Sakit/Penting)**:
   - Dukungan unggah berkas (*PDF, JPG, PNG*) berukuran hingga 2MB (contoh: surat keterangan dokter).
5. **Tombol Kirim & WhatsApp Otomatis**:
   - Klik **Kirim Permohonan Cuti**: Data disimpan ke antrean database Supabase.
   - Tombol **Kirim Notifikasi WA ke Kepegawaian**: Otomatis membuka aplikasi WhatsApp dengan pesan terformat rapi berisi NIP, Nama, Jenis Cuti, Durasi, dan Periode Cuti ke Analis SDM atau Sekretaris.

---

## BAB VII: MODUL PEMANTAUAN & RIWAYAT PENGAJUAN CUTI

### 7.1 Tinjauan Visual Riwayat Pengajuan

Aparatur dapat meninjau seluruh rekam jejak permohonan cuti yang pernah diajukan, lengkap dengan status terkini dan nomor surat dinas resmi.

![Riwayat Pengajuan Cuti Pegawai](./docs/manual-assets/08_riwayat_pengajuan.png)

### 7.2 Klasifikasi Lencana Status Permohonan:

- 🟡 **Menunggu**: Permohonan baru saja dikirim dan sedang dalam antrean verifikasi petugas kepegawaian / atasan.
- 🟢 **Disetujui**: Permohonan telah disetujui secara resmi oleh Pejabat Pemberi Cuti dan Nomor Surat Cuti resmi telah terbit.
- 🔵 **Perubahan**: Terdapat penyesuaian tanggal atau durasi hari cuti berdasarkan pertimbangan pimpinan.
- 🟠 **Ditangguhkan**: Permohonan ditunda sementara waktu karena alasan beban tugas kedinasan yang mendesak.
- 🔴 **Ditolak**: Permohonan tidak dapat dikabulkan (kuota habis atau persyaratan belum terpenuhi).

---

## BAB VIII: MODUL PROFIL APARATUR & TANDA TANGAN ELEKTRONIK (TTE)

### 8.1 Tinjauan Visual Profil Pegawai

Modul Profil memuat rekapitulasi data kepegawaian sah aparatur serta menampilkan **QR Code Tanda Tangan Elektronik (TTE)** resmi Pengadilan Agama Lumajang.

![Profil Aparatur dan QR TTE Digital](./docs/manual-assets/09_profil_pegawai.png)

### 8.2 Manfaat & Keabsahan QR TTE Digital:
1. **Validasi Dokumen Digital**:
   - Kode QR memuat metadata terenkripsi berisi Nama, NIP, Tanggal Pengesahan, dan Instansi Induk Pengadilan Agama Lumajang.
   - Siapa pun yang memindai (*scan*) QR tersebut menggunakan kamera smartphone dapat langsung membuktikan keaslian dokumen cuti yang bersangkutan.
2. **Ganti PIN Mandiri**:
   - Aparatur dapat memperbarui kombinasi kata sandi 6 angka secara berkala demi menjaga privasi akun.
3. **Tombol Sinkronisasi Data**:
   - Tombol *Sinkronkan Data* berfungsi menyegarkan saldo kuota dan rekam jejak cuti langsung dari cloud database.

---

## BAB IX: PANEL ADMINISTRATOR — VERIFIKASI, PERSETUJUAN, ANTREAN CUTI, & PENGEMBALIAN KUOTA

### 9.1 Antrean Pengajuan Masuk & Manajemen Filter

Panel ini merupakan pusat komando bagi pengelola kepegawaian (Kasubbag Ortala, Analis SDM, dan Super Admin) dalam menelaah permohonan cuti yang diajukan aparatur.

![Panel Verifikasi dan Antrean Persetujuan Cuti](./docs/manual-assets/10_admin_persetujuan.png)

- **Filter Status**: Memilah antrean berdasarkan *Semua, Menunggu, Disetujui, Perubahan, Ditangguhkan, atau Ditolak*.
- **Pencarian Cepat**: Mengetikkan nama pegawai atau NIP untuk menemukan data spesifik secara instan.
- **Empat Tombol Aksi Operasional Berwarna Harmonis**:
  - 🟢 **Keputusan** (`#1A3B2B` *Forest Green*): Membuka formulir modal persetujuan pimpinan serta penerbitan nomor surat resmi.
  - 🟠 **Edit Data** (`#D97706` / `#B55A30` *Amber Warm*): Mengubah tanggal periode cuti, alasan, dan durasi hari kerja dengan otomatisasi penyesuaian atau pengembalian kuota.
  - 🔴 **Hapus** (`#DC2626` *Crimson Red*): Membatalkan permohonan secara permanen dan mengembalikan (*rollback*) kuota yang sempat terpotong secara utuh.
  - 🔵 **Cetak Form** (`#2563EB` *Royal Blue*): Langsung membuka lembar cetak blangko permohonan resmi berstandar A4 lengkap dengan 4 QR TTE.

---

### 9.2 Modal Keputusan Persetujuan & Penomoran Surat Resmi

Saat tombol hijau **Keputusan** ditekan, muncul jendela dialog penentu status cuti:

![Modal Keputusan Approval dan Generator Nomor Surat](./docs/manual-assets/11_admin_modal_approval.png)

#### Parameter Keputusan Admin:
1. **Status Keputusan**: Memilih *Disetujui, Perubahan, Ditangguhkan, atau Ditolak*.
2. **Generator Nomor Surat Cuti Otomatis**:
   - Format Ketua Pengadilan Agama (KPA): `xxxx/KPA.W13-A8/KP5.3/X/2026`
   - Format Sekretaris (SEK): `xxxx/SEK.W13-A8/KP5.3/X/2026`
   - Petugas cukup mengisi 4 digit nomor urut buku register surat keluar.
3. **Tanggal Penetapan**: Tanggal persetujuan atasan langsung dan tanggal persetujuan pejabat pemberi cuti.
4. **Catatan Pertimbangan**: Menuliskan catatan khusus (misal: *"Tugas pelayanan didelegasikan kepada Kasubbag Umum"*).
5. **Pemotongan Kuota Otomatis**: Ketika status disimpan sebagai **Disetujui**, sistem otomatis mengurangi kuota pegawai pada tabel `master_cuti`.
6. **Notifikasi WhatsApp Otomatis ke Pegawai Pemohon**: Saat admin menyimpan keputusan cuti (Disetujui, Ada Perubahan, Ditangguhkan, atau Ditolak), sistem KlikCuti otomatis mengirimkan pesan resmi ke nomor HP/WhatsApp pegawai yang mengajukan cuti via WhatsApp Gateway Fonnte (dengan cadangan link WhatsApp Direct). Pesan memuat status keputusan, jenis cuti, lama cuti, nomor surat resmi, serta catatan pertimbangan dari admin. Pegawai juga dapat langsung dihubungi melalui tombol "Kirim WA" pada tabel antrean.

---

### 9.3 Prosedur Edit Data Pengajuan & Pengembalian / Penyesuaian Kuota (Refund Cuti Sakit & Lainnya)

Dalam praktik kedinasan, kerap terjadi kondisi di mana aparatur yang telah mengajukan cuti (misalnya cuti sakit atau cuti tahunan) masuk dinas kembali lebih awal, membatalkan sisa hari cuti, atau meminta ralat rentang tanggal pelaksanaan.

KlikCuti Versi 2.0 menyediakan modul **Edit Pengajuan Cuti Terintegrasi Kuota** yang bekerja secara otomatis:

```mermaid
graph TD
    A["<b>Admin Klik Tombol 'Edit Data'</b>"] --> B["<b>Ubah Tanggal / Lama Hari Kerja</b>"]
    B --> C{"<b>Kalkulasi Selisih Hari</b><br/>Δ = LamaBaru - LamaLama"}
    C -->|Δ < 0 (Pengurangan Hari)| D["<b>Kembalikan Kuota (Refund)</b><br/>• Kuota Sakit: diambil_sakit berkurang<br/>• Kuota Tahunan: saldo n, n-1, n-2 pulih<br/>• Sisa Kuota Langsung Bertambah"]
    C -->|Δ > 0 (Penambahan Hari)| E["<b>Tambah Potongan Kuota</b><br/>• diambil_* bertambah sesuai selisih"]
    D --> F["<b>Update Database Supabase Cloud & Local Storage</b>"]
    E --> F
    F --> G["<b>Data Pengajuan Terbarui & Sisa Kuota Sinkron Real-Time</b>"]
```

#### Langkah Operasional Edit & Pengembalian Kuota:
1. Pada antrean pengajuan, cari baris pengajuan cuti pegawai bersangkutan.
2. Klik tombol jingga **Edit Data**.
3. **Penyesuaian Tanggal & Hari Kerja**:
   - Jika admin mengubah **Tanggal Mulai** atau **Tanggal Sampai**, sistem secara otomatis menghitung durasi hari kerja baru (mengecualikan akhir pekan dan libur nasional).
   - Admin juga dapat **mengubah angka pada kolom Lama Hari Kerja secara manual** (misal: pegawai semula disetujui cuti sakit 3 hari, namun sembuh dan kembali dinas pada hari ke-2, sehingga hari kerja diubah menjadi 1 hari).
4. **Mekanisme Pemulihan Kuota Cuti Sakit**:
   - Sistem menghitung selisih durasi: $\text{Selisih} = 1 - 3 = -2 \text{ hari}$.
   - Sistem langsung mengurangi nilai kolom `diambil_sakit` di tabel `master_cuti` sebesar 2 hari.
   - Sisa kuota cuti sakit pegawai secara instan bertambah kembali sebanyak 2 hari:
     $$\text{Sisa Cuti Sakit} = \text{Kuota Dasar Sakit} - \text{Diambil Sakit}$$
5. **Pemulihan Jenis Cuti Lainnya**:
   - **Cuti Tahunan**: Hari yang dikembalikan dipulihkan secara bertingkat ke kuota saldo asalnya ($n$, $n-1$, atau $n-2$).
   - **Cuti Melahirkan, CAP, Cuti Besar, & CLTN**: Nilai `diambil_*` masing-masing kategori cuti langsung disesuaikan secara proporsional.
6. Klik **Simpan Perubahan**. Sistem memunculkan notifikasi sukses dan seluruh widget saldo kuota aparatur langsung terbarui.

---

## BAB X: PANEL ADMINISTRATOR — CETAK FORMULIR CUTI STANDAR RESMI BKN / MA

### 10.1 Format Cetak Blangko Cuti PNS Standar A4

Dokumen dirancang dengan presisi milimeter mengikuti **Format Lampiran II Peraturan BKN Nomor 24 Tahun 2017** dan ketentuan Mahkamah Agung RI.

![Pratinjau Cetak Blangko Cuti PNS](./docs/manual-assets/12_admin_cetak_pns.png)

#### Komponen Anatomi Blangko Cuti PNS (A4):
- **Bagian I**: Data Diri Pegawai (Nama, NIP, Jabatan, Masa Kerja, Unit Kerja).
- **Bagian II**: Jenis Cuti yang Dimohonkan (dengan tanda centang tebal).
- **Bagian III**: Alasan Permohonan Cuti.
- **Bagian IV**: Lamanya Cuti (Hari Kerja, Tanggal Mulai s.d. Tanggal Selesai).
- **Bagian V**: Catatan Cuti (Rincian hak tahun $n, n-1, n-2$ serta paraf petugas cuti).
- **Bagian VI**: Alamat Selama Menjalankan Cuti & Kontak Telepon.
- **Bagian VII**: Pertimbangan Atasan Langsung (Setuju, Perubahan, Tangguh, Tolak).
- **Bagian VIII**: Keputusan Pejabat yang Berwenang Memberikan Cuti.

---

### 10.2 Format Cetak Blangko Cuti PPPK Standar A4

Bagi Pegawai Pemerintah dengan Perjanjian Kerja (PPPK), tata letak dokumen otomatis menyesuaikan dengan **Peraturan BKN Nomor 7 Tahun 2022**:

![Pratinjau Cetak Blangko Cuti PPPK](./docs/manual-assets/13_admin_cetak_pppk.png)

- Menyesuaikan tabel riwayat kuota (hanya hak tahun berjalan $n$).
- Menyesuaikan struktur penandatanganan dan klausul regulasi PPPK.

---

### 10.3 Keabsahan 4 QR Code Tanda Tangan Elektronik (TTE)

Pada lembar cetak formulir resmi, sistem menempatkan **4 buah QR Code TTE** aktif:

```mermaid
graph LR
    subgraph Blangko Cuti Sah A4
        QR1["<b>1. QR TTE Pemohon</b><br/>Identitas & Tgl Pengajuan"]
        QR2["<b>2. QR TTE Atasan Langsung</b><br/>Pengesahan Pertimbangan"]
        QR3["<b>3. Paraf QR Petugas Cuti</b><br/>Verifikasi Kepegawaian"]
        QR4["<b>4. QR TTE Pemberi Cuti</b><br/>Keputusan Sah KPA/Sekretaris"]
    end
```

Setiap QR Code memuat tanda tangan digital berbasis waktu (*timestamp*) dan NIP pejabat bersangkutan yang sah secara hukum administrasi kepegawaian.

---

## BAB XI: PANEL ADMINISTRATOR — MANAJEMEN 10 MASTER DATA

Sistem menyediakan antarmuka CRUD (*Create, Read, Update, Delete*) lengkap untuk memelihara seluruh 10 tabel konfigurasi dan basis data kepegawaian secara terpusat:

### 11.1 Master Akun Pengguna (Users)
Mengelola username (NIP aparatur atau admin), kata sandi terenkripsi (SHA-256), dan tingkat kewenangan (*Role: pegawai atau admin*).

![Master Data Akun Users](./docs/manual-assets/14_admin_master_users.png)

---

### 11.2 Master Data Pegawai
Direktori aparatur induk Pengadilan Agama Lumajang yang mencakup NIP, Nama Lengkap beserta gelar, Jabatan, Golongan, Unit Kerja, Nomor WhatsApp, Jenis Kepegawaian (PNS/PPPK), dan Status Keaktifan.

![Master Data Pegawai](./docs/manual-assets/15_admin_master_pegawai.png)

---

### 11.3 Database Masa Kerja Aparatur
Mencatat Tanggal Mulai Tugas (TMT) CPNS/PNS/PPPK yang menjadi dasar algoritma otomatis kalkulasi masa kerja presisi (Tahun dan Bulan) pada setiap formulir pengajuan cuti.

---

### 11.4 Master Kuota Cuti Pegawai
Mencatat jatah dasar hak cuti tahunan $n, n-1, n-2$, kuota cuti khusus (Besar, Sakit, Melahirkan, Penting, CLTN), serta jumlah hari yang telah diambil (`diambil_*`). Sistem menghitung sisa kuota secara *real-time*.

![Master Data Kuota Cuti](./docs/manual-assets/16_admin_master_cuti.png)

---

### 11.5 Master Hari Libur Nasional & Cuti Bersama
Daftar tanggal merah dan cuti bersama resmi pemerintah yang menjadi rujukan kalkulasi otomatis hari kerja. Admin cukup menambahkan tanggal baru saat SKB 3 Menteri diterbitkan.

![Master Data Hari Libur Nasional](./docs/manual-assets/17_admin_master_libur.png)

---

### 11.6 Master Petugas Cuti (Paraf Kepegawaian)
Daftar pejabat pengelola cuti yang berhak memberikan paraf verifikasi kepegawaian pada blangko Bagian V formulir cuti A4.

---

### 11.7 Master Atasan Langsung PNS
Daftar pejabat struktural/hakim penilai atasan langsung bagi aparatur PNS (Wakil Ketua, Panitera, Sekretaris, Kasubbag/Panmud).

---

### 11.8 Master Atasan Langsung PPPK
Daftar pejabat atasan langsung yang berwenang memberikan pertimbangan bagi aparatur PPPK.

---

### 11.9 Master Pejabat Pemberi Cuti
Daftar pimpinan tertinggi instansi yang berwenang menetapkan dan menandatangani keputusan cuti secara sah (Ketua Pengadilan Agama Lumajang atau Sekretaris).

---

### 11.10 Master Arsip Data KGB Pegawai (PNS & PPPK)
Tabel basis data penyimpanan riwayat dan jadwal Kenaikan Gaji Berkala (KGB) aparatur Pengadilan Agama Lumajang untuk keperluan rekonsiliasi berkas internal kepegawaian.
- **Cakupan Pegawai**: Mencakup seluruh aparatur sipil negara di lingkungan Pengadilan Agama Lumajang, terdiri dari **23 Pegawai Negeri Sipil (PNS)** dan **12 Pegawai Pemerintah dengan Perjanjian Kerja (PPPK)** (Total 35 data aparatur).
- **Dasar Regulasi**:
  - **PNS**: Peraturan Pemerintah (PP) No. 7 Tahun 1977 jo. PP No. 5 Tahun 2024 (Siklus 2 tahun sekali).
  - **PPPK**: Peraturan Menteri PAN-RB No. 7 Tahun 2023 tentang Kenaikan Gaji Berkala dan Kenaikan Gaji Istimewa bagi Pegawai Pemerintah dengan Perjanjian Kerja (Siklus 2 tahun sekali berdasarkan TMT pengangkatan dan evaluasi kinerja).
- **Fitur Otomatis**: Kolom *Tgl_KGB_Berikutnya* dihitung otomatis +2 tahun dari *Tgl_KGB_Terakhir* dengan status jatuh tempo dinamis.

---

### 11.11 Master Penerima Notifikasi Pengajuan Cuti (WhatsApp Gateway)
Tabel basis data pengaturan kontak pejabat dan staf yang berhak menerima notifikasi pesan otomatis (Fonnte API & WhatsApp Direct) saat permohonan cuti baru masuk.
- **Data Utama**: ID, NIP, Nama Penerima, Jabatan/Peran, Nomor WhatsApp Aktif, Status Aktif, Cakupan Pengajuan (Semua, Khusus PNS, Khusus PPPK), dan Catatan Keterangan.
- **Pengaturan Cepat**: Administrator dapat mengaktifkan/menonaktifkan (jeda) penerima, menambah penerima dari master pegawai PA Lumajang atau kustom, serta melakukan pengujian kirim pesan (*Test WA*).

---

## BAB XII: PANEL ADMINISTRATOR — REKAPITULASI CUTI BULANAN, TAHUNAN, & SISA CUTI AKHIR DESEMBER

Modul **Rekapitulasi Cuti** merupakan fitur eksekutif yang didesain khusus bagi pimpinan, Kepala Sub Bagian Kepegawaian & Ortala, serta Analis SDM Aparatur Pengadilan Agama Lumajang untuk memantau tren permohonan cuti, memastikan akuntabilitas jam kerja aparatur, serta menetapkan posisi sisa hak cuti tahunan pada penutupan tahun anggaran (Desember) sesuai ketentuan **Peraturan Badan Kepegawaian Negara (BKN) Nomor 24 Tahun 2017**.

```mermaid
graph LR
    A["<b>Panel Rekapitulasi KlikCuti</b>"] --> B["<b>Tab 1: Rekap Bulanan & Tahunan</b><br/>• Matriks Pegawai x Bulan (Jan-Des)<br/>• Rincian Transaksi Pengajuan<br/>• Grafik Tren & Jenis Cuti<br/>• Ekspor CSV & Cetak Resmi"]
    A --> C["<b>Tab 2: Sisa Cuti Akhir Desember</b><br/>• Posisi Hak n, n-1, n-2 Akhir Tahun<br/>• Audit Cuti N-2 Hangus/Gugur<br/>• Proyeksi Kuota Tahun Baru (n+1)<br/>• Berita Acara Rekapitulasi Akhir Tahun"]
```

---

### 12.1 Rekapitulasi Cuti Per Bulan & Per Tahun

Fitur ini menyediakan pemantauan komprehensif atas seluruh hari kerja cuti yang telah digunakan aparatur sepanjang tahun berjalan:

1. **Filter Fleksibel Berbasis Multi-Kriteria**:
   - **Tahun Rekapitulasi**: Memilih tahun anggaran (2024 s/d 2028).
   - **Bulan Rekapitulasi**: Menampilkan seluruh bulan (1 tahun penuh) atau bulan tertentu (Januari s/d Desember).
   - **Jenis Cuti**: Memfilter jenis cuti tertentu (Tahunan, Sakit, Alasan Penting, Melahirkan, Besar, CLTN).
   - **Status Pengajuan**: Memilih permohonan yang telah Disetujui (Cuti Sah) atau seluruh status.
   - **Pencarian Instan**: Menemukan aparatur berdasarkan NIP atau Nama Lengkap.

2. **Panel Indikator Kinerja Utama (KPI Metrics)**:
   - **Total Hari Cuti Diambil**: Akumulasi hari kerja cuti yang terpakai pada periode terpilih.
   - **Pengajuan Disetujui**: Jumlah berkas permohonan cuti sah yang diterbitkan surat cutinya.
   - **Rata-rata Durasi Cuti**: Tingkat pemanfaatan cuti rata-rata per pegawai.
   - **Bulan Terpadat (*Peak Month*)**: Indikator bulan dengan lonjakan permohonan cuti tertinggi untuk keperluan manajemen rotasi personil.

3. **Grafik Tren Distribusi 12 Bulan**:
   - Visualisasi batang dinamis untuk setiap bulan (Januari s/d Desember). Admin dapat mengklik salah satu batang bulan untuk memfilter data secara instan.

4. **Dua Mode Tampilan Data**:
   - **Mode Matriks Bulanan (Jan - Des)**: Menampilkan tabel daftar seluruh pegawai dengan 12 kolom bulan dan kolom total hari cuti tahunan, dilengkapi baris rekapitulasi total instansi di bagian bawah.
   - **Mode Rincian Transaksi**: Menampilkan daftar rincian setiap permohonan cuti yang telah disetujui (Nomor Surat, NIP, Nama, Jenis, Periode, Durasi, dan Alasan).

5. **Fitur Ekspor & Cetak Laporan**:
   - **Ekspor CSV / Excel**: Menghasilkan berkas CSV standar (UTF-8 BOM) yang kompatibel langsung dengan Microsoft Excel tanpa risiko format karakter rusak.
   - **Cetak Laporan Resmi**: Format cetak standar A4 Landscape lengkap dengan Kop Surat resmi Mahkamah Agung RI / Pengadilan Agama Lumajang, tabel bergaris rapi, serta blok tanda tangan pengesahan Sekretaris, Kasubbag Kepegawaian, dan Analis SDM.

---

### 12.2 Rekapitulasi Sisa Cuti Akhir Desember (Tahun Berjalan)

Sesuai regulasi kepegawaian aparatur sipil negara (**Peraturan BKN No. 24 Tahun 2017 jo. PP No. 11/2017 & Surat Edaran Mahkamah Agung RI**), setiap akhir tahun anggaran pengelola kepegawaian wajib melakukan audit dan inventarisasi sisa cuti:

1. **Formula Baku Perhitungan Sisa Cuti Akhir Desember**:
   - **Hak Cuti Tahunan Berjalan ($N$)**: Diberikan sebanyak 12 hari kerja.
   - **Pemotongan Bertingkat**: Pengambilan cuti memotong kuota tertua terlebih dahulu ($N-2 \to N-1 \to N$).
   - **Sisa Hak Cuti 2 Tahun Lalu ($N-2$)**: Apabila per **31 Desember pukul 23:59** masih terdapat sisa hak cuti $N-2$, maka hak tersebut dinyatakan **HANGUS / KADALUARSA** dan tidak dapat dikompensasikan atau dibawa ke tahun berikutnya.
   - **Sisa Hak Cuti Tahun Lalu ($N-1$)**: Sisa hak $N-1$ dialihkan ke tahun berikutnya sebagai kuota $N-2$, dengan batas maksimal akumulasi **6 hari kerja**. Sisa di atas 6 hari otomatis gugur.
   - **Sisa Hak Cuti Tahun Berjalan ($N$)**: Sisa hak $N$ dialihkan secara penuh (100%) ke tahun berikutnya sebagai kuota $N-1$.
   - **Proyeksi Hak Cuti Tahun Baru ($N+1$)**:
     $$\text{Total Hak } (N+1) = 12 \text{ (Hak Baru } N) + \text{Sisa } N \text{ (sebagai } N-1) + \min(6, \text{Sisa } N-1) \text{ (sebagai } N-2)$$

2. **Informasi Kolom Komprehensif Tabel Sisa Cuti**:
   - **Identitas Aparatur**: No, NIP, Nama Lengkap, Jabatan, Golongan, dan Jenis Kepegawaian (PNS/PPPK).
   - **Hak Cuti Awal**: Kuota $N-2$, $N-1$, $N$, dan Total Hak Awal.
   - **Cuti Tahunan Diambil**: Jumlah hari yang terpakai dari $N-2$, $N-1$, $N$, dan Total Diambil.
   - **Sisa per 31 Desember**: Sisa $N-2$ (Hangus), Sisa $N-1$ (Bawa), Sisa $N$ (Bawa), dan Total Sisa Bersih.
   - **Proyeksi Kuota Tahun Depan**: Hak baru 12 hari, kuota $N-1$ baru, kuota $N-2$ baru, dan Estimasi Total Hak Tahun Baru.
   - **Sisa Cuti Lainnya**: Cuti Sakit (maks 14 hari), Cuti Alasan Penting (maks 30 hari), Cuti Besar (maks 90 hari), Cuti Melahirkan (maks 90 hari), dan CLTN.
   - **Status & Rekomendasi**: Penanda visual status ("✅ Aman & Terbawa", "⚠️ Ada Cuti N-2 Hangus", "ℹ️ Belum Mengambil Cuti", atau "✅ Kuota Habis").

3. **Cetak Berita Acara Rekapitulasi Sisa Cuti Akhir Desember**:
   - Tombol cetak langsung menghasilkan format Berita Acara Rekapitulasi Cuti Tahunan tertanggal **31 Desember** lengkap dengan tanda tangan pejabat yang berwenang.

---

### 12.3 Integrasi Generator Otomatis pada Google Sheets (Code.gs)

Bagi pengelola kepegawaian yang juga mengoperasikan basis data melalui Google Spreadsheet, file script [`Code.gs`](file:///c:/Users/USER/Documents/klikcuti/Code.gs) telah dilengkapi menu interaktif otomatis:

1. Buka Google Spreadsheet Database KlikCuti.
2. Pada menu bilah atas Google Sheets, klik menu **📊 KlikCuti Rekapitulasi**:
   - **📅 Buat Sheet Rekap Cuti Bulanan & Tahunan**: Meminta input tahun (misal: `2026`), lalu secara otomatis membuat sheet baru bertajuk `Rekap_Cuti_2026` lengkap dengan warna header instansi, 12 kolom bulan, border, dan formula total `=SUM()`.
   - **❄️ Buat Sheet Rekap Sisa Cuti Akhir Desember**: Meminta input tahun berjalan (misal: `2026`), lalu secara otomatis membuat sheet baru bertajuk `Rekap_Sisa_Cuti_Desember_2026` dengan kolom hak awal, cuti diambil, sisa 31 Desember, cuti hangus, dan proyeksi kuota tahun berikutnya.
   - **🔄 Sinkronkan Database KlikCuti**: Memverifikasi keselarasan struktur tabel dan akun pengguna.

---

## BAB XIII: PANDUAN ANTARMUKA SMARTPHONE (APLIKASI MOBILE)

KlikCuti dirancang dengan filosofi **Mobile-First Responsive** sehingga dapat digunakan dengan nyaman melalui layar smartphone (Android maupun iPhone) layaknya aplikasi *native*.

### 13.1 Beranda Versi Mobile & Navigasi Bawah (Bottom Navigation)

Pada perangkat seluler, bilah menu samping (*sidebar*) otomatis bertransformasi menjadi **Bottom Navigation Bar** yang berada di jangkauan ibu jari pengguna.

![Tampilan Mobile Beranda](./docs/manual-assets/18_mobile_beranda.png)

- **Ikon Beranda**: Menuju halaman ringkasan dan profil.
- **Ikon Kuota**: Meninjau rincian kuota tahunan dan cuti lainnya.
- **Ikon Ajukan**: Membuka formulir pengajuan cuti instan.
- **Ikon Riwayat**: Memeriksa status persetujuan usulan cuti.
- **Ikon Profil**: Menampilkan identitas, barcode QR TTE, dan menu ganti PIN.

---

### 13.2 Formulir Pengajuan Cuti Versi Mobile

Pengisian formulir di smartphone sangat ringkas, dilengkapi pemilih tanggal ramah sentuhan (*touch-friendly date picker*):

![Tampilan Mobile Formulir Pengajuan Cuti](./docs/manual-assets/19_mobile_pengajuan.png)

> [!TIP]
> **Pemasangan di Layar Utama HP (Add to Home Screen):**  
> 1. Buka peramban Chrome (Android) atau Safari (iOS).  
> 2. Klik menu titik tiga / tombol bagikan (*Share*).  
> 3. Pilih **"Tambahkan ke Layar Utama" (Add to Home Screen)**.  
> 4. Ikon KlikCuti akan muncul di layar utama smartphone Anda dan siap dibuka layaknya aplikasi instalan.

---

## BAB XIV: STANDAR OPERASIONAL PROSEDUR (SOP) & TANYA JAWAB (FAQ)

### 14.1 Standar Operasional Prosedur (SOP) Pengajuan Cuti

1. **Pengajuan (H-7 s.d. H-3 Sebelum Cuti)**:
   - Aparatur login ke aplikasi KlikCuti menggunakan NIP dan PIN.
   - Mengisi formulir, memilih jenis cuti, tanggal mulai dan selesai, serta atasan langsung.
   - Mengirim permohonan dan menekan tombol notifikasi WhatsApp ke petugas kepegawaian.
2. **Verifikasi Teknis Kepegawaian (H-2)**:
   - Pengelola kepegawaian memeriksa kelayakan kuota dan keabsahan berkas lampiran (surat dokter jika sakit).
   - Menyiapkan paraf digital kepegawaian.
3. **Pemberian Pertimbangan & Keputusan (H-1)**:
   - Atasan langsung dan Pejabat Pemberi Cuti memberikan persetujuan melalui panel admin.
   - Sistem mencetak Nomor Surat Cuti resmi dan memotong kuota bersangkutan.
4. **Penerbitan Blangko Cuti (Hari H)**:
   - Admin mencetak blangko cuti ber-QR Code untuk arsip fisik kepegawaian atau menyimpan dalam format PDF.
   - Pegawai dapat menjalankan cuti dengan tenang dan tertib administrasi.

---

### 14.2 Pertanyaan yang Sering Diajukan (FAQ)

**T: Apa yang harus dilakukan jika saya lupa PIN 6 angka saya?**  
*J: Buka layar login, klik tautan "Lupa PIN?", masukkan NIP 18 digit Anda, masukkan nomor WhatsApp yang terdaftar di kepegawaian, lalu ketikkan 6 angka PIN baru Anda. Sistem akan langsung memperbaruinya.*

**T: Mengapa lama cuti yang terhitung berbeda dengan rentang tanggal kalender saya?**  
*J: KlikCuti menggunakan sistem kalkulasi hari kerja cerdas. Hari Sabtu, Minggu, serta Hari Libur Nasional & Cuti Bersama resmi tidak dihitung sebagai hari cuti. Hanya hari kerja dinas efektif yang dihitung dan memotong kuota Anda.*

**T: Bagaimana jika permohonan cuti saya dibatalkan atau ditolak? Apakah kuota saya berkurang?**  
*J: Tidak. Jika permohonan ditolak atau dihapus oleh administrator, kuota cuti yang sempat terhitung akan otomatis dikembalikan (rollback) utuh ke saldo hak cuti Anda.*

**T: Bagaimana jika saya masuk dinas kembali lebih awal dari cuti sakit atau cuti lainnya yang telah disetujui? Apakah sisa kuota saya dapat dipulihkan?**  
*J: Ya, sangat bisa. Administrator cukup membuka menu "Verifikasi & Persetujuan", mencari data pengajuan Anda, dan menekan tombol "Edit Data". Admin menyesuaikan tanggal atau mengganti angka pada kolom "Lama Hari Kerja" sesuai hari riil yang Anda ambil. Sistem KlikCuti secara otomatis mengembalikan (refund) selisih hari tersebut ke dalam saldo kuota Anda (misal pada cuti sakit: kolom diambil_sakit otomatis dikurangi, sehingga sisa kuota cuti sakit Anda langsung bertambah kembali secara akurat).*

**T: Mengapa antarmuka login dan header aplikasi kini bernuansa Terracotta dan Forest Green dengan logo baru?**  
*J: KlikCuti Versi 2.0 menerapkan harmonisasi warna resmi peradilan: warna Terracotta (#B55A30) yang hangat dan modern pada banner utama dan tombol aksi, dipadukan dengan Forest Green (#1A3B2B) yang mencerminkan keteguhan dan wibawa aparatur Mahkamah Agung RI, disempurnakan dengan logo 3D resmi KlikCuti.*

**T: Di mana letak menu Kenaikan Gaji Berkala (KGB)?**  
*J: Menu Kenaikan Gaji Berkala pada navigasi pegawai telah ditiadakan agar aplikasi fokus 100% pada efisiensi layanan permohonan dan tata kelola cuti kepegawaian. Data arsip KGB tetap tersimpan aman di basis data administrator (Master KGB) untuk keperluan rekonsiliasi kepegawaian internal.*

**T: Apakah formulir cuti yang dicetak dari KlikCuti sudah sah tanpa tanda tangan basah?**  
*J: Ya. Formulir cetak KlikCuti telah mengadopsi 4 QR Code Tanda Tangan Elektronik (TTE) resmi standar BKN dan Mahkamah Agung RI yang memuat identitas digital otentik pemohon, atasan, petugas, dan pimpinan instansi.*

**T: Bagaimana cara mengatur siapa saja pejabat atau staf yang menerima notifikasi pengajuan cuti pegawai?**  
*J: Administrator dapat membuka menu "Pengaturan Notifikasi" pada bilah navigasi Panel Admin (ikon lonceng berlabel "WA"). Di menu ini, admin dapat melihat status gateway Fonnte (koneksi & sisa kuota), mengaktifkan/menonaktifkan (toggle switch) penerima secara langsung, menambah penerima baru dari master pegawai maupun kontak kustom, serta melakukan uji coba pengiriman pesan WhatsApp (Test WA).*

**T: Siapa yang dapat saya hubungi bila mengalami kendala teknis sistem?**  
*J: Silakan menghubungi Sub Bagian Kepegawaian, Organisasi dan Tata Laksana Pengadilan Agama Lumajang atau Tim Pengembang IT bangQo-2026.*

---

*Buku Panduan Pengguna (Manual Book) KlikCuti &copy; 2026 Pengadilan Agama Lumajang. Seluruh Hak Cipta Dilindungi Undang-Undang.*
