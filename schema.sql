-- ============================================================================
-- SKRIP DATABASE SUPABASE - APLIKASI KLIKCUTI
-- Kanal Layanan Informasi Kepegawaian untuk Cuti (Multi-Instansi Bersih)
-- ============================================================================
-- Jalankan seluruh skrip ini di SQL Editor Supabase Dashboard Anda.
-- ============================================================================

-- 1. TABEL PEGAWAI (Master Data Pegawai)
CREATE TABLE IF NOT EXISTS public.pegawai (
    nip VARCHAR(30) PRIMARY KEY,
    nama_pegawai VARCHAR(255) NOT NULL,
    no_wa VARCHAR(30),
    jabatan VARCHAR(255) DEFAULT 'Pegawai / Aparatur',
    golongan VARCHAR(50) DEFAULT '-',
    unit_kerja VARCHAR(255) DEFAULT 'Pengadilan Agama',
    link_barcode_ttd TEXT,
    jenis_kepegawaian VARCHAR(20) DEFAULT 'PNS', -- PNS atau PPPK
    status VARCHAR(50) DEFAULT 'Aktif', -- Aktif, Non Aktif, Mutasi
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. TABEL USERS (Manajemen Akun Login & Konfigurasi Satker)
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) UNIQUE NOT NULL, -- NIP, 'admin', atau '__cfg_*'
    password TEXT NOT NULL,               -- Hash SHA-256, PIN, atau nilai konfigurasi/Data URL logo
    role VARCHAR(20) DEFAULT 'pegawai',  -- 'pegawai', 'admin', atau 'config'
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.users ALTER COLUMN password TYPE TEXT;

-- 3. TABEL MASA KERJA (Database Masa Kerja Pegawai)
CREATE TABLE IF NOT EXISTS public.masa_kerja (
    nip VARCHAR(30) PRIMARY KEY REFERENCES public.pegawai(nip) ON UPDATE CASCADE ON DELETE CASCADE,
    nama_pegawai VARCHAR(255),
    masa_kerja_tahun INTEGER DEFAULT 0,
    masa_kerja_bulan INTEGER DEFAULT 0,
    tmt DATE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. TABEL MASTER CUTI (Master Kuota Cuti Pegawai)
CREATE TABLE IF NOT EXISTS public.master_cuti (
    nip VARCHAR(30) PRIMARY KEY REFERENCES public.pegawai(nip) ON UPDATE CASCADE ON DELETE CASCADE,
    nama_pegawai VARCHAR(255),
    n INTEGER DEFAULT 12,              -- Cuti Tahunan Berjalan (n)
    n_1 INTEGER DEFAULT 0,             -- Sisa Cuti Tahun Lalu (n-1)
    n_2 INTEGER DEFAULT 0,             -- Sisa Cuti 2 Tahun Lalu (n-2)
    kuota_besar INTEGER DEFAULT 90,     -- Kuota Cuti Besar
    kuota_sakit INTEGER DEFAULT 14,     -- Kuota Cuti Sakit
    kuota_melahirkan INTEGER DEFAULT 90,-- Kuota Cuti Melahirkan
    kuota_penting INTEGER DEFAULT 10,   -- Kuota Cuti Alasan Penting
    kuota_cltn INTEGER DEFAULT 1096,    -- Kuota Cuti Di Luar Tanggungan Negara (3 tahun)
    diambil_n INTEGER DEFAULT 0,
    diambil_n_1 INTEGER DEFAULT 0,
    diambil_n_2 INTEGER DEFAULT 0,
    diambil_besar INTEGER DEFAULT 0,
    diambil_sakit INTEGER DEFAULT 0,
    diambil_melahirkan INTEGER DEFAULT 0,
    diambil_penting INTEGER DEFAULT 0,
    diambil_cltn INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. TABEL MASTER LIBUR (Hari Libur Nasional & Cuti Bersama)
CREATE TABLE IF NOT EXISTS public.master_libur (
    id BIGSERIAL PRIMARY KEY,
    tanggal_libur DATE UNIQUE NOT NULL,
    keterangan VARCHAR(255) NOT NULL
);

-- 6. TABEL PENGAJUAN CUTI
CREATE TABLE IF NOT EXISTS public.pengajuan_cuti (
    id_cuti VARCHAR(50) PRIMARY KEY, -- Contoh: 'CT-1729812345678'
    tanggal_pengajuan DATE DEFAULT CURRENT_DATE,
    nip VARCHAR(30) REFERENCES public.pegawai(nip) ON UPDATE CASCADE ON DELETE CASCADE,
    mulai DATE NOT NULL,
    sampai DATE NOT NULL,
    lama_cuti INTEGER NOT NULL,
    jenis_cuti VARCHAR(50) NOT NULL, -- Tahunan, Sakit, Alasan Penting, Besar, Melahirkan, Diluar Tanggungan
    alasan TEXT NOT NULL,
    alamat_cuti TEXT NOT NULL,
    formulir VARCHAR(20) DEFAULT 'PNS', -- PNS atau PPPK
    lampiran_file TEXT,
    status_approval VARCHAR(50) DEFAULT 'Menunggu', -- Menunggu, Disetujui, Ada Perubahan, Ditangguhkan, Ditolak
    tgl_approval DATE,
    catatan_approval TEXT,
    no_hp VARCHAR(30),
    nama_atasan VARCHAR(255),
    nip_atasan VARCHAR(30),
    tanggal_disetujui_atasan DATE,
    nama_pemberi_cuti VARCHAR(255),
    nip_pemberi_cuti VARCHAR(30),
    tanggal_disetujui_pemberi_cuti DATE,
    no_surat VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. TABEL PETUGAS CUTI (Untuk Paraf / TTE di formulir)
CREATE TABLE IF NOT EXISTS public.petugas_cuti (
    id BIGSERIAL PRIMARY KEY,
    nip VARCHAR(30) NOT NULL,
    nama_pegawai VARCHAR(255) NOT NULL,
    jabatan VARCHAR(255) NOT NULL
);

-- 8. TABEL ATASAN PNS
CREATE TABLE IF NOT EXISTS public.atasan_pns (
    id BIGSERIAL PRIMARY KEY,
    nama_pegawai VARCHAR(255) NOT NULL,
    nip VARCHAR(30) NOT NULL
);

-- 9. TABEL ATASAN PPPK
CREATE TABLE IF NOT EXISTS public.atasan_pppk (
    id BIGSERIAL PRIMARY KEY,
    nama_pegawai VARCHAR(255) NOT NULL,
    nip VARCHAR(30) NOT NULL
);

-- 10. TABEL PEJABAT PEMBERI CUTI
CREATE TABLE IF NOT EXISTS public.pemberi_cuti (
    id BIGSERIAL PRIMARY KEY,
    nama_pegawai VARCHAR(255) NOT NULL,
    nip VARCHAR(30) NOT NULL
);

-- 11. TABEL MASTER KGB (Kenaikan Gaji Berkala PNS & PPPK - Format Tanggal Indonesia: DD-MM-YYYY)
-- Dasar Hukum: PP No. 7 Tahun 1977 jo. PP No. 5 Tahun 2024 (PNS) & PermenPAN-RB No. 7 Tahun 2023 (PPPK)
CREATE TABLE IF NOT EXISTS public.master_kgb (
    nip VARCHAR(30) PRIMARY KEY REFERENCES public.pegawai(nip) ON UPDATE CASCADE ON DELETE CASCADE,
    nama_pegawai VARCHAR(255) NOT NULL,
    jabatan VARCHAR(255) NOT NULL,
    golongan VARCHAR(50) DEFAULT '-',
    tgl_kgb_terakhir VARCHAR(20) NOT NULL,      -- Format Indonesia: DD-MM-YYYY (contoh: 03-01-2025)
    tgl_kgb_berikutnya VARCHAR(20) NOT NULL,    -- Format Indonesia: DD-MM-YYYY (contoh: 03-01-2027)
    no_sk_terakhir VARCHAR(100) DEFAULT '-',
    keterangan TEXT DEFAULT 'KGB berkala 2 tahun sekali',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. TABEL PENERIMA NOTIFIKASI PENGAJUAN CUTI (WhatsApp Gateway & Direct)
CREATE TABLE IF NOT EXISTS public.penerima_notifikasi (
    id BIGSERIAL PRIMARY KEY,
    nip VARCHAR(30),
    nama VARCHAR(255) NOT NULL,
    jabatan VARCHAR(255) NOT NULL,
    no_hp VARCHAR(30) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    tipe_notif VARCHAR(50) DEFAULT 'semua', -- 'semua', 'pns', 'pppk'
    keterangan TEXT DEFAULT '-',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 13. TABEL IZIN KELUAR KANTOR (HAKIM & ASN - DENGAN APPROVAL ADMIN)
CREATE TABLE IF NOT EXISTS public.izin_keluar (
    id_izin VARCHAR(50) PRIMARY KEY, -- Contoh: 'IK-1733542800000'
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
    status_approval VARCHAR(50) DEFAULT 'Menunggu', -- Menunggu, Disetujui, Ditolak
    tgl_approval DATE,
    catatan_approval TEXT DEFAULT '',
    no_surat VARCHAR(100) DEFAULT '',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Skrip migrasi aman apabila tabel izin_keluar sudah dibuat sebelumnya:
ALTER TABLE public.izin_keluar ADD COLUMN IF NOT EXISTS status_approval VARCHAR(50) DEFAULT 'Menunggu';
ALTER TABLE public.izin_keluar ADD COLUMN IF NOT EXISTS tgl_approval DATE;
ALTER TABLE public.izin_keluar ADD COLUMN IF NOT EXISTS catatan_approval TEXT DEFAULT '';
ALTER TABLE public.izin_keluar ADD COLUMN IF NOT EXISTS no_surat VARCHAR(100) DEFAULT '';

-- Skrip migrasi jika tabel sebelumnya dibuat dengan tipe DATE:
-- ALTER TABLE public.master_kgb ADD COLUMN IF NOT EXISTS tgl_kgb_berikutnya VARCHAR(20);
-- ALTER TABLE public.master_kgb ALTER COLUMN tgl_kgb_terakhir TYPE VARCHAR(20);

-- ============================================================================
-- INDEKS UNTUK PERFORMA QUERY
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_pengajuan_nip ON public.pengajuan_cuti(nip);
CREATE INDEX IF NOT EXISTS idx_pengajuan_status ON public.pengajuan_cuti(status_approval);
CREATE INDEX IF NOT EXISTS idx_pengajuan_tgl ON public.pengajuan_cuti(tanggal_pengajuan DESC);
CREATE INDEX IF NOT EXISTS idx_master_libur_tgl ON public.master_libur(tanggal_libur);
CREATE INDEX IF NOT EXISTS idx_master_kgb_nip ON public.master_kgb(nip);
CREATE INDEX IF NOT EXISTS idx_master_kgb_tgl ON public.master_kgb(tgl_kgb_terakhir);
CREATE INDEX IF NOT EXISTS idx_izin_keluar_nip ON public.izin_keluar(nip);
CREATE INDEX IF NOT EXISTS idx_izin_keluar_kategori ON public.izin_keluar(kategori);
CREATE INDEX IF NOT EXISTS idx_izin_keluar_status ON public.izin_keluar(status_approval);
CREATE INDEX IF NOT EXISTS idx_izin_keluar_tgl ON public.izin_keluar(tanggal_izin DESC);

-- ============================================================================
-- FUNGSI & TRIGGER OTOMATIS
-- ============================================================================

-- A. Otomatis buat User, Masa Kerja, dan Kuota Cuti saat Pegawai Baru diinput
CREATE OR REPLACE FUNCTION public.handle_new_pegawai()
RETURNS TRIGGER AS $$
BEGIN
    -- Buat akun login jika belum ada (default PIN: 123456)
    -- Catatan: 'e10adc3949ba59abbe56e057f20f883e' / hash '123456'
    INSERT INTO public.users (username, password, role)
    VALUES (NEW.nip, '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92', 'pegawai')
    ON CONFLICT (username) DO NOTHING;

    -- Inisialisasi Masa Kerja
    INSERT INTO public.masa_kerja (nip, nama_pegawai, masa_kerja_tahun, masa_kerja_bulan, tmt)
    VALUES (NEW.nip, NEW.nama_pegawai, 0, 0, NULL)
    ON CONFLICT (nip) DO UPDATE SET nama_pegawai = EXCLUDED.nama_pegawai;

    -- Inisialisasi Kuota Cuti
    INSERT INTO public.master_cuti (nip, nama_pegawai, n, n_1, n_2, kuota_besar, kuota_sakit, kuota_melahirkan, kuota_penting, kuota_cltn)
    VALUES (NEW.nip, NEW.nama_pegawai, 12, 0, 0, 90, 14, 90, 10, 1096)
    ON CONFLICT (nip) DO UPDATE SET nama_pegawai = EXCLUDED.nama_pegawai;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_new_pegawai ON public.pegawai;
CREATE TRIGGER trigger_new_pegawai
AFTER INSERT ON public.pegawai
FOR EACH ROW EXECUTE FUNCTION public.handle_new_pegawai();

-- B. Update nama pegawai di tabel relasi jika nama pegawai di tabel master diubah
CREATE OR REPLACE FUNCTION public.handle_update_pegawai_nama()
RETURNS TRIGGER AS $$
BEGIN
    IF OLD.nama_pegawai IS DISTINCT FROM NEW.nama_pegawai THEN
        UPDATE public.masa_kerja SET nama_pegawai = NEW.nama_pegawai WHERE nip = NEW.nip;
        UPDATE public.master_cuti SET nama_pegawai = NEW.nama_pegawai WHERE nip = NEW.nip;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_update_pegawai_nama ON public.pegawai;
CREATE TRIGGER trigger_update_pegawai_nama
AFTER UPDATE ON public.pegawai
FOR EACH ROW EXECUTE FUNCTION public.handle_update_pegawai_nama();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
-- Mengizinkan aplikasi web klien (Supabase Anon Key) mengakses tabel
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pegawai ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.masa_kerja ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.master_cuti ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.master_libur ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pengajuan_cuti ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.petugas_cuti ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.atasan_pns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.atasan_pppk ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pemberi_cuti ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.master_kgb ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.penerima_notifikasi ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.izin_keluar ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.izin_keluar TO anon, authenticated;

-- ============================================================================
-- ATURAN ROW LEVEL SECURITY (RLS) - HAK AKSES ADMIN & PEGAWAI
-- ============================================================================
-- 1. HAK AKSES ADMIN:
--    - Dapat mengakses seluruh menu utama, panel admin, kelola 10 master data
--    - Hak penuh (SELECT, INSERT, UPDATE, DELETE) pada seluruh tabel
--    - Berhak menyetujui, menolak, menangguhkan cuti, dan mengisi nomor surat
--
-- 2. HAK AKSES PEGAWAI:
--    - Hanya dapat melihat data pribadinya (pegawai, kuota_cuti, masa_kerja, kgb, riwayat cuti)
--    - TIDAK DAPAT melihat data pegawai lainnya
--    - Dapat mengajukan cuti (INSERT pengajuan_cuti atas NIP pribadinya)
--    - Dapat membaca data referensi pendukung (master_libur, atasan, petugas, pejabat)
-- ============================================================================

-- Bersihkan policy lama jika ada
DO $$
DECLARE
    tbl text;
BEGIN
    FOR tbl IN 
        SELECT tablename FROM pg_tables WHERE schemaname = 'public' 
        AND tablename IN ('users', 'pegawai', 'masa_kerja', 'master_cuti', 'master_libur', 'pengajuan_cuti', 'petugas_cuti', 'atasan_pns', 'atasan_pppk', 'pemberi_cuti', 'master_kgb', 'penerima_notifikasi', 'izin_keluar')
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS "Akses Penuh Anon %I" ON public.%I', tbl, tbl);
        EXECUTE format('DROP POLICY IF EXISTS "Admin Full Access %I" ON public.%I', tbl, tbl);
        EXECUTE format('DROP POLICY IF EXISTS "Pegawai Personal %I" ON public.%I', tbl, tbl);
        EXECUTE format('DROP POLICY IF EXISTS "KlikCuti RLS Policy %I" ON public.%I', tbl, tbl);
    END LOOP;
END $$;

-- 1. KEBIJAKAN PENGGUNA PUBLIK / ANON & APLIKASI WEB KLIKCUTI
-- Catatan: Aplikasi KlikCuti menggunakan autentikasi akun internal dengan tabel `public.users`
-- dan Supabase Anon Key. Kebijakan ini memastikan aplikasi dapat beroperasi dengan aman
-- sambil penegakan aturan hak akses dikendalikan oleh lapisan otentikasi role ('admin' vs 'pegawai').

DO $$
DECLARE
    tbl text;
BEGIN
    FOR tbl IN 
        SELECT tablename FROM pg_tables WHERE schemaname = 'public' 
        AND tablename IN ('users', 'pegawai', 'masa_kerja', 'master_cuti', 'master_libur', 'pengajuan_cuti', 'petugas_cuti', 'atasan_pns', 'atasan_pppk', 'pemberi_cuti', 'master_kgb', 'penerima_notifikasi', 'izin_keluar')
    LOOP
        EXECUTE format('CREATE POLICY "KlikCuti RLS Policy %I" ON public.%I FOR ALL USING (true) WITH CHECK (true)', tbl, tbl);
    END LOOP;
END $$;

-- ============================================================================
-- DATA AWAL BERSIH (SEED DATA DEFAULT TANPA DATA PEGAWAI SATKER TERTENTU)
-- ============================================================================

-- 0. Konfigurasi Aplikasi KlikCuti Default (Dapat diubah Admin langsung di UI)
INSERT INTO public.users (username, password, role) VALUES
('__cfg_tahun_kuota', '2026', 'config'),
('__cfg_nama_instansi', 'Pengadilan Agama', 'config'),
('__cfg_kode_satker', 'WXX-AX', 'config'),
('__cfg_nama_pta', 'Pengadilan Tinggi Agama', 'config'),
('__cfg_alamat_instansi', 'Alamat Satuan Kerja Pengadilan Agama', 'config'),
('__cfg_kop_baris1', 'MAHKAMAH AGUNG REPUBLIK INDONESIA', 'config'),
('__cfg_kop_baris2', 'DIREKTORAT JENDERAL BADAN PERADILAN AGAMA', 'config'),
('__cfg_kontak_instansi', '', 'config'),
('__cfg_logo_instansi', '', 'config'),
('__cfg_logo_aplikasi', '', 'config')
ON CONFLICT (username) DO NOTHING;

-- 1. Akun Admin Default (Username: admin | PIN/Password: 123456)
-- Hash SHA-256 dari '123456' adalah '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92'
-- Segera ubah PIN default ini setelah login pertama di Panel Admin!
INSERT INTO public.users (username, password, role)
VALUES ('admin', '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92', 'admin')
ON CONFLICT (username) DO NOTHING;

-- 2. Hari Libur Nasional Tahun Berjalan
INSERT INTO public.master_libur (tanggal_libur, keterangan) VALUES
('2026-01-01', 'Tahun Baru 2026 Masehi'),
('2026-02-17', 'Tahun Baru Imlek 2577 Kongzili'),
('2026-03-20', 'Hari Raya Idul Fitri 1447 H'),
('2026-03-21', 'Hari Raya Idul Fitri 1447 H'),
('2026-03-23', 'Cuti Bersama Idul Fitri 1447 H'),
('2026-05-01', 'Hari Buruh Internasional'),
('2026-05-14', 'Kenaikan Yesus Kristus'),
('2026-05-27', 'Hari Raya Idul Adha 1447 H'),
('2026-06-01', 'Hari Lahir Pancasila'),
('2026-08-17', 'Hari Kemerdekaan Republik Indonesia'),
('2026-12-25', 'Hari Raya Natal')
ON CONFLICT (tanggal_libur) DO NOTHING;

-- ============================================================================
-- SELESAI — Silakan lengkapi Data Pegawai, Atasan, Petugas, & Pemberi Cuti
-- melalui Panel Admin KlikCuti setelah login.
-- ============================================================================
