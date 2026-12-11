-- ============================================================================
-- MIGRASI KEAMANAN TAHAP 2: STRICT RLS & ZERO ANON ACCESS
-- ============================================================================
-- PENTING: Sebelum menjalankan skrip ini di Supabase SQL Editor, pastikan Anda
-- sudah menambahkan Variable Environment berikut di Vercel Project (klikcuti):
--   1. SUPABASE_SERVICE_ROLE_KEY  (dari Supabase Dashboard → Settings → API)
--   2. AUTH_SESSION_SECRET        (string acak minimal 32 karakter)
-- dan sudah melakukan deploy ulang aplikasi KlikCuti terbaru.
-- ============================================================================

DO $$
DECLARE
    tbl text;
BEGIN
    FOR tbl IN
        SELECT tablename FROM pg_tables WHERE schemaname = 'public'
        AND tablename IN (
            'users',
            'pegawai',
            'masa_kerja',
            'master_cuti',
            'master_libur',
            'pengajuan_cuti',
            'petugas_cuti',
            'atasan_pns',
            'atasan_pppk',
            'pemberi_cuti',
            'master_kgb',
            'penerima_notifikasi',
            'izin_keluar'
        )
    LOOP
        EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', tbl);
        EXECUTE format('DROP POLICY IF EXISTS "Akses Penuh Anon %I" ON public.%I', tbl, tbl);
        EXECUTE format('DROP POLICY IF EXISTS "Admin Full Access %I" ON public.%I', tbl, tbl);
        EXECUTE format('DROP POLICY IF EXISTS "Pegawai Personal %I" ON public.%I', tbl, tbl);
        EXECUTE format('DROP POLICY IF EXISTS "KlikCuti RLS Policy %I" ON public.%I', tbl, tbl);
        EXECUTE format('DROP POLICY IF EXISTS "Deny Anon %I" ON public.%I', tbl, tbl);
        EXECUTE format('DROP POLICY IF EXISTS "Deny Authenticated Direct %I" ON public.%I', tbl, tbl);

        EXECUTE format('CREATE POLICY "Deny Anon %I" ON public.%I FOR ALL TO anon USING (false) WITH CHECK (false)', tbl, tbl);
        EXECUTE format('CREATE POLICY "Deny Authenticated Direct %I" ON public.%I FOR ALL TO authenticated USING (false) WITH CHECK (false)', tbl, tbl);
    END LOOP;
END $$;

REVOKE ALL ON TABLE
    public.users,
    public.pegawai,
    public.masa_kerja,
    public.master_cuti,
    public.master_libur,
    public.pengajuan_cuti,
    public.petugas_cuti,
    public.atasan_pns,
    public.atasan_pppk,
    public.pemberi_cuti,
    public.master_kgb,
    public.penerima_notifikasi,
    public.izin_keluar
FROM anon, authenticated;

GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
