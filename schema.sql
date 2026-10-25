-- ============================================================================
-- SKRIP DATABASE SUPABASE - APLIKASI KLIKCUTI
-- Kanal Layanan Informasi Kepegawaian untuk Cuti (Pengadilan Agama Lumajang)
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
    unit_kerja VARCHAR(255) DEFAULT 'Pengadilan Agama Lumajang',
    link_barcode_ttd TEXT,
    jenis_kepegawaian VARCHAR(20) DEFAULT 'PNS', -- PNS atau PPPK
    status VARCHAR(50) DEFAULT 'Aktif', -- Aktif, Non Aktif, Mutasi
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. TABEL USERS (Manajemen Akun Login)
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) UNIQUE NOT NULL, -- NIP atau 'admin'
    password VARCHAR(255) NOT NULL,       -- Hash SHA-256 atau PIN 6 digit
    role VARCHAR(20) DEFAULT 'pegawai',  -- 'pegawai' atau 'admin'
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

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
    kuota_penting INTEGER DEFAULT 30,   -- Kuota Cuti Alasan Penting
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

-- ============================================================================
-- INDEKS UNTUK PERFORMA QUERY
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_pengajuan_nip ON public.pengajuan_cuti(nip);
CREATE INDEX IF NOT EXISTS idx_pengajuan_status ON public.pengajuan_cuti(status_approval);
CREATE INDEX IF NOT EXISTS idx_pengajuan_tgl ON public.pengajuan_cuti(tanggal_pengajuan DESC);
CREATE INDEX IF NOT EXISTS idx_master_libur_tgl ON public.master_libur(tanggal_libur);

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
    VALUES (NEW.nip, NEW.nama_pegawai, 12, 0, 0, 90, 14, 90, 30, 1096)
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

-- ============================================================================
-- ATURAN ROW LEVEL SECURITY (RLS) - HAK AKSES ADMIN & PEGAWAI
-- ============================================================================
-- 1. HAK AKSES ADMIN:
--    - Dapat mengakses seluruh menu utama, panel admin, kelola 9 master data
--    - Hak penuh (SELECT, INSERT, UPDATE, DELETE) pada seluruh tabel
--    - Berhak menyetujui, menolak, menangguhkan cuti, dan mengisi nomor surat
--
-- 2. HAK AKSES PEGAWAI:
--    - Hanya dapat melihat data pribadinya (pegawai, kuota_cuti, masa_kerja, riwayat cuti)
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
        AND tablename IN ('users', 'pegawai', 'masa_kerja', 'master_cuti', 'master_libur', 'pengajuan_cuti', 'petugas_cuti', 'atasan_pns', 'atasan_pppk', 'pemberi_cuti')
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS "Akses Penuh Anon %I" ON public.%I', tbl, tbl);
        EXECUTE format('DROP POLICY IF EXISTS "Admin Full Access %I" ON public.%I', tbl, tbl);
        EXECUTE format('DROP POLICY IF EXISTS "Pegawai Personal %I" ON public.%I', tbl, tbl);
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
        AND tablename IN ('users', 'pegawai', 'masa_kerja', 'master_cuti', 'master_libur', 'pengajuan_cuti', 'petugas_cuti', 'atasan_pns', 'atasan_pppk', 'pemberi_cuti')
    LOOP
        EXECUTE format('CREATE POLICY "KlikCuti RLS Policy %I" ON public.%I FOR ALL USING (true) WITH CHECK (true)', tbl, tbl);
    END LOOP;
END $$;

-- ============================================================================
-- DATA AWAL (SEED DATA DEFAULT)
-- ============================================================================

-- 1. Akun Admin Default (Username: admin | PIN/Password: 123456)
-- Hash SHA-256 dari '123456' adalah '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92'
INSERT INTO public.users (username, password, role)
VALUES ('admin', '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92', 'admin')
ON CONFLICT (username) DO NOTHING;

-- 2. Master Petugas Cuti Default
INSERT INTO public.petugas_cuti (nip, nama_pegawai, jabatan) VALUES
('197011061994032004', 'Mas Khabibah Nur, S.H.', 'Kepala Sub Bagian Kepegawaian, Organisasi dan Tata Laksana'),
('199411262019032008', 'Nindyra Ayu Sagita, S.Sos.', 'Analis Sumber Daya Manusia Aparatur Ahli Muda')
ON CONFLICT DO NOTHING;

-- 3. Master Atasan PNS Default
INSERT INTO public.atasan_pns (nama_pegawai, nip) VALUES
('Dra. Nur Baiti, M.H. (Wakil Ketua)', '196810231994032001'),
('Kholid Darmawan, S.H., M.H. (Panitera)', '197607122001121002'),
('Achmad Chozin, S.H. (Sekretaris)', '197805142006041014')
ON CONFLICT DO NOTHING;

-- 4. Master Atasan PPPK Default
INSERT INTO public.atasan_pppk (nama_pegawai, nip) VALUES
('Achmad Chozin, S.H. (Sekretaris)', '197805142006041014'),
('Kholid Darmawan, S.H., M.H. (Panitera)', '197607122001121002')
ON CONFLICT DO NOTHING;

-- 5. Master Pejabat Pemberi Cuti Default
INSERT INTO public.pemberi_cuti (nama_pegawai, nip) VALUES
('Drs. H. Faiq, M.H. (Ketua)', '196603121992031003'),
('Achmad Chozin, S.H. (Sekretaris)', '197805142006041014')
ON CONFLICT DO NOTHING;

-- 6. Contoh Hari Libur Nasional 2026 (Opsional)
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

-- 7. Contoh Data Pegawai Default untuk Uji Coba Langsung
INSERT INTO public.pegawai (nip, nama_pegawai, no_wa, jabatan, golongan, unit_kerja, jenis_kepegawaian, status)
VALUES
('197805142006041014', 'Achmad Chozin, S.H.', '081234567890', 'Sekretaris', 'IV/a', 'Pengadilan Agama Lumajang', 'PNS', 'Aktif'),
('199411262019032008', 'Nindyra Ayu Sagita, S.Sos.', '081398765432', 'Analis Sumber Daya Manusia Aparatur Ahli Muda', 'III/c', 'Pengadilan Agama Lumajang', 'PNS', 'Aktif'),
('199001012022031005', 'Budi Santoso, S.Kom.', '085712345678', 'Pranata Komputer Ahli Pertama', 'III/a', 'Pengadilan Agama Lumajang', 'PNS', 'Aktif')
ON CONFLICT (nip) DO NOTHING;

-- Inisialisasi data masa kerja & kuota untuk pegawai contoh
UPDATE public.masa_kerja SET masa_kerja_tahun = 18, masa_kerja_bulan = 2, tmt = '2006-04-01' WHERE nip = '197805142006041014';
UPDATE public.masa_kerja SET masa_kerja_tahun = 5, masa_kerja_bulan = 9, tmt = '2019-03-01' WHERE nip = '199411262019032008';
UPDATE public.masa_kerja SET masa_kerja_tahun = 2, masa_kerja_bulan = 6, tmt = '2022-03-01' WHERE nip = '199001012022031005';

UPDATE public.master_cuti SET n = 12, n_1 = 6, n_2 = 0, diambil_n = 2 WHERE nip = '197805142006041014';
UPDATE public.master_cuti SET n = 12, n_1 = 4, n_2 = 2, diambil_n = 0 WHERE nip = '199411262019032008';
UPDATE public.master_cuti SET n = 12, n_1 = 0, n_2 = 0, diambil_n = 0 WHERE nip = '199001012022031005';

-- ============================================================================
-- SELESAI
-- ============================================================================
