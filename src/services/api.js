import { supabase, isSupabaseConfigured } from '../lib/supabase.js'
import {
  cleanNip,
  hashPassword,
  formatStrDate,
  parseDate,
  hitungMasaKerja,
  getNamaSingkatInstansi
} from '../lib/utils.js'

// ============================================================================
// INITIAL SEED DATA UNTUK LOCAL STORAGE FALLBACK (JIKA SUPABASE BELUM DIISI)
// ============================================================================
const DEFAULT_HASH_123456 = '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92'

const INITIAL_PEGAWAI = [
  {
    nip: '197805142006041014',
    nama_pegawai: 'Achmad Chozin, S.H.',
    no_wa: '081234567890',
    jabatan: 'Sekretaris',
    golongan: 'IV/a',
    unit_kerja: 'Pengadilan Agama Lumajang',
    link_barcode_ttd: '',
    jenis_kepegawaian: 'PNS',
    status: 'Aktif'
  },
  {
    nip: '199411262019032008',
    nama_pegawai: 'Nindyra Ayu Sagita, S.Sos.',
    no_wa: '081398765432',
    jabatan: 'Analis Sumber Daya Manusia Aparatur Ahli Muda',
    golongan: 'III/c',
    unit_kerja: 'Pengadilan Agama Lumajang',
    link_barcode_ttd: '',
    jenis_kepegawaian: 'PNS',
    status: 'Aktif'
  },
  {
    nip: '197011061994032004',
    nama_pegawai: 'Mas Khabibah Nur, S.H.',
    no_wa: '081287654321',
    jabatan: 'Kepala Sub Bagian Kepegawaian, Organisasi dan Tata Laksana',
    golongan: 'IV/a',
    unit_kerja: 'Pengadilan Agama Lumajang',
    link_barcode_ttd: '',
    jenis_kepegawaian: 'PNS',
    status: 'Aktif'
  },
  {
    nip: '199001012022031005',
    nama_pegawai: 'Budi Santoso, S.Kom.',
    no_wa: '085712345678',
    jabatan: 'Pranata Komputer Ahli Pertama',
    golongan: 'III/a',
    unit_kerja: 'Pengadilan Agama Lumajang',
    link_barcode_ttd: '',
    jenis_kepegawaian: 'PNS',
    status: 'Aktif'
  }
]

const INITIAL_USERS = [
  { username: 'admin', password: DEFAULT_HASH_123456, role: 'admin' },
  { username: '197805142006041014', password: DEFAULT_HASH_123456, role: 'pegawai' },
  { username: '199411262019032008', password: DEFAULT_HASH_123456, role: 'pegawai' },
  { username: '197011061994032004', password: DEFAULT_HASH_123456, role: 'pegawai' },
  { username: '199001012022031005', password: DEFAULT_HASH_123456, role: 'pegawai' }
]

const INITIAL_MASA_KERJA = [
  { nip: '197805142006041014', nama_pegawai: 'Achmad Chozin, S.H.', masa_kerja_tahun: 18, masa_kerja_bulan: 2, tmt: '2006-04-01' },
  { nip: '199411262019032008', nama_pegawai: 'Nindyra Ayu Sagita, S.Sos.', masa_kerja_tahun: 5, masa_kerja_bulan: 9, tmt: '2019-03-01' },
  { nip: '197011061994032004', nama_pegawai: 'Mas Khabibah Nur, S.H.', masa_kerja_tahun: 30, masa_kerja_bulan: 4, tmt: '1994-03-01' },
  { nip: '199001012022031005', nama_pegawai: 'Budi Santoso, S.Kom.', masa_kerja_tahun: 2, masa_kerja_bulan: 6, tmt: '2022-03-01' }
]

const INITIAL_MASTER_CUTI = [
  { nip: '197805142006041014', nama_pegawai: 'Achmad Chozin, S.H.', n: 12, n_1: 6, n_2: 0, kuota_besar: 90, kuota_sakit: 14, kuota_melahirkan: 90, kuota_penting: 30, kuota_cltn: 1096, diambil_n: 2, diambil_n_1: 0, diambil_n_2: 0, diambil_besar: 0, diambil_sakit: 0, diambil_melahirkan: 0, diambil_penting: 0, diambil_cltn: 0 },
  { nip: '199411262019032008', nama_pegawai: 'Nindyra Ayu Sagita, S.Sos.', n: 12, n_1: 4, n_2: 2, kuota_besar: 90, kuota_sakit: 14, kuota_melahirkan: 90, kuota_penting: 30, kuota_cltn: 1096, diambil_n: 0, diambil_n_1: 0, diambil_n_2: 0, diambil_besar: 0, diambil_sakit: 0, diambil_melahirkan: 0, diambil_penting: 0, diambil_cltn: 0 },
  { nip: '197011061994032004', nama_pegawai: 'Mas Khabibah Nur, S.H.', n: 12, n_1: 3, n_2: 0, kuota_besar: 90, kuota_sakit: 14, kuota_melahirkan: 90, kuota_penting: 30, kuota_cltn: 1096, diambil_n: 0, diambil_n_1: 0, diambil_n_2: 0, diambil_besar: 0, diambil_sakit: 0, diambil_melahirkan: 0, diambil_penting: 0, diambil_cltn: 0 },
  { nip: '199001012022031005', nama_pegawai: 'Budi Santoso, S.Kom.', n: 12, n_1: 0, n_2: 0, kuota_besar: 90, kuota_sakit: 14, kuota_melahirkan: 90, kuota_penting: 30, kuota_cltn: 1096, diambil_n: 0, diambil_n_1: 0, diambil_n_2: 0, diambil_besar: 0, diambil_sakit: 0, diambil_melahirkan: 0, diambil_penting: 0, diambil_cltn: 0 }
]

const INITIAL_MASTER_LIBUR = [
  { id: 1, tanggal_libur: '2026-01-01', keterangan: 'Tahun Baru 2026 Masehi' },
  { id: 2, tanggal_libur: '2026-02-17', keterangan: 'Tahun Baru Imlek 2577' },
  { id: 3, tanggal_libur: '2026-03-20', keterangan: 'Hari Raya Idul Fitri 1447 H' },
  { id: 4, tanggal_libur: '2026-03-21', keterangan: 'Hari Raya Idul Fitri 1447 H' },
  { id: 5, tanggal_libur: '2026-03-23', keterangan: 'Cuti Bersama Idul Fitri 1447 H' },
  { id: 6, tanggal_libur: '2026-05-01', keterangan: 'Hari Buruh Internasional' },
  { id: 7, tanggal_libur: '2026-08-17', keterangan: 'Hari Kemerdekaan RI' }
]

const INITIAL_PETUGAS_CUTI = [
  { id: 1, nip: '197011061994032004', nama_pegawai: 'Mas Khabibah Nur, S.H.', jabatan: 'Kepala Sub Bagian Kepegawaian, Organisasi dan Tata Laksana' },
  { id: 2, nip: '199411262019032008', nama_pegawai: 'Nindyra Ayu Sagita, S.Sos.', jabatan: 'Analis Sumber Daya Manusia Aparatur Ahli Muda' }
]

const INITIAL_ATASAN_PNS = [
  { id: 1, nama_pegawai: 'Dra. Nur Baiti, M.H. (Wakil Ketua)', nip: '196810231994032001' },
  { id: 2, nama_pegawai: 'Kholid Darmawan, S.H., M.H. (Panitera)', nip: '197607122001121002' },
  { id: 3, nama_pegawai: 'Achmad Chozin, S.H. (Sekretaris)', nip: '197805142006041014' }
]

const INITIAL_ATASAN_PPPK = [
  { id: 1, nama_pegawai: 'Achmad Chozin, S.H. (Sekretaris)', nip: '197805142006041014' },
  { id: 2, nama_pegawai: 'Kholid Darmawan, S.H., M.H. (Panitera)', nip: '197607122001121002' }
]

const INITIAL_PEMBERI_CUTI = [
  { id: 1, nama_pegawai: 'Drs. H. Faiq, M.H. (Ketua)', nip: '196603121992031003' },
  { id: 2, nama_pegawai: 'Achmad Chozin, S.H. (Sekretaris)', nip: '197805142006041014' }
]

// Penerima Notifikasi Pengajuan Cuti (WhatsApp Fonnte & Direct)
const INITIAL_PENERIMA_NOTIFIKASI = [
  {
    id: 1,
    nip: '197303221998031004',
    nama: 'Abdul Kodir, S.Ag., M.M.',
    jabatan: 'Sekretaris',
    no_hp: '085232575331',
    is_active: true,
    tipe_notif: 'semua',
    keterangan: 'Pejabat Verifikator / Sekretaris PA Lumajang'
  },
  {
    id: 2,
    nip: '199411262019032008',
    nama: 'Nindyra Ayu Sagita, S.Sos.',
    jabatan: 'Analis SDM Aparatur Ahli Muda',
    no_hp: '085755866177',
    is_active: true,
    tipe_notif: 'semua',
    keterangan: 'Pengelola Kepegawaian & Verifikator Cuti'
  },
  {
    id: 3,
    nip: '197011061994032004',
    nama: 'Mas Khabibah Nur, S.H.',
    jabatan: 'Kasubag Kepegawaian, Organisasi & Tata Laksana',
    no_hp: '081233205097',
    is_active: true,
    tipe_notif: 'semua',
    keterangan: 'Kasubag Kepegawaian & Ortala PA Lumajang'
  }
]

// Master Data Kenaikan Gaji Berkala (KGB) PNS & PPPK (Format Tanggal Indonesia: DD-MM-YYYY, 2 Tahun Sekali)
const INITIAL_MASTER_KGB = [
  {
    nip: '197011061994032004',
    nama_pegawai: 'Mas Khabibah Nur, S.H.',
    jabatan: 'Kepala Sub Bagian Kepegawaian, Organisasi dan Tata Laksana',
    golongan: 'III/d',
    tgl_kgb_terakhir: '01-03-2025',
    tgl_kgb_berikutnya: '01-03-2027',
    no_sk_terakhir: 'W13-A8/289/KP.04.1/X/2024',
    keterangan: 'KGB PNS 2 Tahun Sekali'
  },
  {
    nip: '197302151998031005',
    nama_pegawai: 'Khadimul Huda, S.H., M.H.',
    jabatan: 'Panitera',
    golongan: 'IV/b',
    tgl_kgb_terakhir: '01-03-2026',
    tgl_kgb_berikutnya: '01-03-2028',
    no_sk_terakhir: 'W13-A8/291/KP.04.1/X/2024',
    keterangan: 'KGB PNS 2 Tahun Sekali'
  },
  {
    nip: '197303221998031004',
    nama_pegawai: 'Abdul Kodir, S.Ag., M.M.',
    jabatan: 'Sekretaris',
    golongan: 'IV/b',
    tgl_kgb_terakhir: '01-03-2026',
    tgl_kgb_berikutnya: '01-03-2028',
    no_sk_terakhir: 'W13-A8/292/KP.04.1/X/2024',
    keterangan: 'KGB PNS 2 Tahun Sekali'
  },
  {
    nip: '197405202014052001',
    nama_pegawai: 'Hana Nurul Khoironi Andritama, S.H.',
    jabatan: 'Panitera Pengganti',
    golongan: 'III/c',
    tgl_kgb_terakhir: '01-05-2025',
    tgl_kgb_berikutnya: '01-05-2027',
    no_sk_terakhir: 'W13-A8/294/KP.04.1/X/2024',
    keterangan: 'KGB PNS 2 Tahun Sekali'
  },
  {
    nip: '197602262014052001',
    nama_pegawai: 'Darliana Farikhah Rahmantari, S.H.',
    jabatan: 'Juru Sita Pengganti',
    golongan: 'III/b',
    tgl_kgb_terakhir: '01-05-2026',
    tgl_kgb_berikutnya: '01-05-2028',
    no_sk_terakhir: 'W13-A8/012/KP.04.1/I/2025',
    keterangan: 'KGB PNS 2 Tahun Sekali'
  },
  {
    nip: '197603031998031002',
    nama_pegawai: 'Fatkur Rosyad, S.Ag., M.H., M.HES.',
    jabatan: 'Ketua',
    golongan: 'IV/c',
    tgl_kgb_terakhir: '01-04-2025',
    tgl_kgb_berikutnya: '01-04-2027',
    no_sk_terakhir: 'W13-A8/118/KP.04.1/IV/2024',
    keterangan: 'KGB PNS 2 Tahun Sekali'
  },
  {
    nip: '197905282007041001',
    nama_pegawai: 'Moch. Syah Ariyanto, S.H.I.',
    jabatan: 'Hakim',
    golongan: 'IV/b',
    tgl_kgb_terakhir: '01-04-2025',
    tgl_kgb_berikutnya: '01-04-2027',
    no_sk_terakhir: 'W13-A8/312/KP.04.1/X/2025',
    keterangan: 'KGB PNS 2 Tahun Sekali'
  },
  {
    nip: '198109142006041002',
    nama_pegawai: 'Samsul Bahri, S.H.I., M.H.',
    jabatan: 'Wakil Ketua',
    golongan: 'IV/b',
    tgl_kgb_terakhir: '01-04-2026',
    tgl_kgb_berikutnya: '01-04-2028',
    no_sk_terakhir: 'W13-A8/280/KP.04.1/X/2023',
    keterangan: 'KGB PNS 2 Tahun Sekali'
  },
  {
    nip: '198311282014051001',
    nama_pegawai: 'Andik Wicaksono, S.H., M.H.',
    jabatan: 'Panitera Muda Gugatan',
    golongan: 'III/d',
    tgl_kgb_terakhir: '01-02-2026',
    tgl_kgb_berikutnya: '01-02-2028',
    no_sk_terakhir: 'W13-A8/045/KP.04.1/II/2024',
    keterangan: 'KGB PNS 2 Tahun Sekali'
  },
  {
    nip: '198412272006041001',
    nama_pegawai: 'Mochammad Nur Prehantoro, S.H., M.H.',
    jabatan: 'Panitera Muda Hukum',
    golongan: 'IV/a',
    tgl_kgb_terakhir: '01-04-2026',
    tgl_kgb_berikutnya: '01-04-2028',
    no_sk_terakhir: 'W13-A8/295/KP.04.1/X/2024',
    keterangan: 'KGB PNS 2 Tahun Sekali'
  },
  {
    nip: '198709082006042001',
    nama_pegawai: 'Zubaidah, S.H., M.H.',
    jabatan: 'Panitera Pengganti',
    golongan: 'III/d',
    tgl_kgb_terakhir: '01-03-2025',
    tgl_kgb_berikutnya: '01-03-2027',
    no_sk_terakhir: 'W13-A8/120/KP.04.1/IV/2024',
    keterangan: 'KGB PNS 2 Tahun Sekali'
  },
  {
    nip: '198807132015031001',
    nama_pegawai: 'Dr. Rozy Alifian Mukhtar, S.H., M.Kn.',
    jabatan: 'Kepala Sub Bagian Umum dan Keuangan',
    golongan: 'III/d',
    tgl_kgb_terakhir: '01-03-2025',
    tgl_kgb_berikutnya: '01-03-2027',
    no_sk_terakhir: 'W13-A8/296/KP.04.1/X/2024',
    keterangan: 'KGB PNS 2 Tahun Sekali'
  },
  {
    nip: '196807081989032001',
    nama_pegawai: 'Mustiyah, S.H., M.H.',
    jabatan: 'Panitera Muda Permohonan',
    golongan: 'IV/a',
    tgl_kgb_terakhir: '01-03-2026',
    tgl_kgb_berikutnya: '01-03-2028',
    no_sk_terakhir: 'W13-A8/112/KP.04.1/IV/2023',
    keterangan: 'KGB PNS 2 Tahun Sekali'
  },
  {
    nip: '196912092014052001',
    nama_pegawai: 'Nur Aini, S.H.',
    jabatan: 'Panitera Pengganti',
    golongan: 'III/b',
    tgl_kgb_terakhir: '01-09-2026',
    tgl_kgb_berikutnya: '01-09-2028',
    no_sk_terakhir: 'W13-A8/115/KP.04.1/IV/2025',
    keterangan: 'KGB PNS 2 Tahun Sekali'
  },
  {
    nip: '199411262019032008',
    nama_pegawai: 'Nindyra Ayu Sagita, S.Sos.',
    jabatan: 'Analis Sumber Daya Manusia Aparatur Ahli Muda',
    golongan: 'III/c',
    tgl_kgb_terakhir: '01-03-2025',
    tgl_kgb_berikutnya: '01-03-2027',
    no_sk_terakhir: 'W13-A8/125/KP.04.1/IV/2025',
    keterangan: 'KGB PNS 2 Tahun Sekali'
  },
  {
    nip: '199607052022032008',
    nama_pegawai: 'Jamiah, A.Md.Ak.',
    jabatan: 'Pengolah Data dan Informasi',
    golongan: 'II/d',
    tgl_kgb_terakhir: '01-03-2026',
    tgl_kgb_berikutnya: '01-03-2028',
    no_sk_terakhir: 'W13-A8/088/KP.04.1/III/2024',
    keterangan: 'KGB PNS 2 Tahun Sekali'
  },
  {
    nip: '199708102022032013',
    nama_pegawai: 'Qonitah Bakhitah, S.EI.',
    jabatan: 'Kepala Sub Bagian Perencanaan, Teknologi Informasi dan Pelaporan',
    golongan: 'III/b',
    tgl_kgb_terakhir: '01-03-2026',
    tgl_kgb_berikutnya: '01-03-2028',
    no_sk_terakhir: 'W13-A8/089/KP.04.1/III/2024',
    keterangan: 'KGB PNS 2 Tahun Sekali'
  },
  {
    nip: '199808232022032009',
    nama_pegawai: 'Elsa Dwi Agustina, A.Md',
    jabatan: 'Juru Sita Pengganti',
    golongan: 'II/d',
    tgl_kgb_terakhir: '01-03-2026',
    tgl_kgb_berikutnya: '01-03-2028',
    no_sk_terakhir: 'W13-A8/090/KP.04.1/III/2024',
    keterangan: 'KGB PNS 2 Tahun Sekali'
  },
  {
    nip: '199812102024052001',
    nama_pegawai: 'Dyna Wahyu Rahmalya, S.H.',
    jabatan: 'Analis Perkara Peradilan',
    golongan: 'III/a',
    tgl_kgb_terakhir: '01-05-2026',
    tgl_kgb_berikutnya: '01-05-2028',
    no_sk_terakhir: 'W13-A8/145/KP.04.1/V/2025',
    keterangan: 'KGB PNS 2 Tahun Sekali'
  },
  {
    nip: '199904192025062011',
    nama_pegawai: 'Dewi Citra Resmi Andaningrum, S.H.',
    jabatan: 'Analis Perkara Peradilan',
    golongan: 'III/a',
    tgl_kgb_terakhir: '01-06-2025',
    tgl_kgb_berikutnya: '01-06-2027',
    no_sk_terakhir: 'W13-A8/172/KP.04.1/VI/2024',
    keterangan: 'KGB PNS 2 Tahun Sekali'
  },
  {
    nip: '199905292022032009',
    nama_pegawai: 'Prima Murni Bekti, A.Md.',
    jabatan: 'Juru Sita Pengganti',
    golongan: 'II/d',
    tgl_kgb_terakhir: '01-03-2026',
    tgl_kgb_berikutnya: '01-03-2028',
    no_sk_terakhir: 'W13-A8/092/KP.04.1/III/2024',
    keterangan: 'KGB PNS 2 Tahun Sekali'
  },
  {
    nip: '199912102024052001',
    nama_pegawai: 'Luthfi Nugraheni, S.H.',
    jabatan: 'Analis Perkara Peradilan',
    golongan: 'III/a',
    tgl_kgb_terakhir: '01-05-2026',
    tgl_kgb_berikutnya: '01-05-2028',
    no_sk_terakhir: 'W13-A8/048/KP.04.1/II/2025',
    keterangan: 'KGB PNS 2 Tahun Sekali'
  },
  {
    nip: '200102152024052001',
    nama_pegawai: 'Nuri Fery Prasetyanti, S.H.',
    jabatan: 'Analis Perkara Peradilan',
    golongan: 'III/a',
    tgl_kgb_terakhir: '01-05-2026',
    tgl_kgb_berikutnya: '01-05-2028',
    no_sk_terakhir: 'W13-A8/047/KP.04.1/II/2025',
    keterangan: 'KGB PNS 2 Tahun Sekali'
  },
  {
    nip: '199105012025212049',
    nama_pegawai: 'Afifah Khoirun Nisa, S.H.I.',
    jabatan: 'Penata Layanan Operasional',
    golongan: 'IX',
    tgl_kgb_terakhir: '01-06-2025',
    tgl_kgb_berikutnya: '01-06-2027',
    no_sk_terakhir: 'SK-PPPK/W13-A8/VI/2025',
    keterangan: 'KGB PPPK 2 Tahun Sekali (PermenPAN-RB No. 7/2023)'
  },
  {
    nip: '197804072025211029',
    nama_pegawai: 'Sholihin, S.H.I.',
    jabatan: 'Penata Layanan Operasional',
    golongan: 'IX',
    tgl_kgb_terakhir: '01-06-2025',
    tgl_kgb_berikutnya: '01-06-2027',
    no_sk_terakhir: 'SK-PPPK/W13-A8/VI/2025',
    keterangan: 'KGB PPPK 2 Tahun Sekali (PermenPAN-RB No. 7/2023)'
  },
  {
    nip: '198712072025211046',
    nama_pegawai: 'Muhammad Wahyudi, S.H.',
    jabatan: 'Penata Layanan Operasional',
    golongan: 'IX',
    tgl_kgb_terakhir: '01-06-2025',
    tgl_kgb_berikutnya: '01-06-2027',
    no_sk_terakhir: 'SK-PPPK/W13-A8/VI/2025',
    keterangan: 'KGB PPPK 2 Tahun Sekali (PermenPAN-RB No. 7/2023)'
  },
  {
    nip: '199611272025211028',
    nama_pegawai: 'M. Faiqul Hammam Novriyansyah, S.H.',
    jabatan: 'Penata Layanan Operasional',
    golongan: 'IX',
    tgl_kgb_terakhir: '01-06-2025',
    tgl_kgb_berikutnya: '01-06-2027',
    no_sk_terakhir: 'SK-PPPK/W13-A8/VI/2025',
    keterangan: 'KGB PPPK 2 Tahun Sekali (PermenPAN-RB No. 7/2023)'
  },
  {
    nip: '198111102025211048',
    nama_pegawai: 'Nofendra',
    jabatan: 'Operator Layanan Operasional',
    golongan: 'V',
    tgl_kgb_terakhir: '01-06-2025',
    tgl_kgb_berikutnya: '01-06-2027',
    no_sk_terakhir: 'SK-PPPK/W13-A8/VI/2025',
    keterangan: 'KGB PPPK 2 Tahun Sekali (PermenPAN-RB No. 7/2023)'
  },
  {
    nip: '197611292025211007',
    nama_pegawai: 'Ahmad Hasan',
    jabatan: 'Operator Layanan Operasional',
    golongan: 'V',
    tgl_kgb_terakhir: '01-06-2025',
    tgl_kgb_berikutnya: '01-06-2027',
    no_sk_terakhir: 'SK-PPPK/W13-A8/VI/2025',
    keterangan: 'KGB PPPK 2 Tahun Sekali (PermenPAN-RB No. 7/2023)'
  },
  {
    nip: '199103142025211032',
    nama_pegawai: 'Firman Kurniawan',
    jabatan: 'Operator Layanan Operasional',
    golongan: 'V',
    tgl_kgb_terakhir: '01-06-2025',
    tgl_kgb_berikutnya: '01-06-2027',
    no_sk_terakhir: 'SK-PPPK/W13-A8/VI/2025',
    keterangan: 'KGB PPPK 2 Tahun Sekali (PermenPAN-RB No. 7/2023)'
  },
  {
    nip: '199105072025211041',
    nama_pegawai: 'Gilang Jaya Pramana, S.H.',
    jabatan: 'Penata Layanan Operasional',
    golongan: 'IX',
    tgl_kgb_terakhir: '01-06-2025',
    tgl_kgb_berikutnya: '01-06-2027',
    no_sk_terakhir: 'SK-PPPK/W13-A8/VI/2025',
    keterangan: 'KGB PPPK 2 Tahun Sekali (PermenPAN-RB No. 7/2023)'
  },
  {
    nip: '198802222025212046',
    nama_pegawai: 'Nur Hidayatul Islamiyah, S.H.I.',
    jabatan: 'Penata Layanan Operasional',
    golongan: 'IX',
    tgl_kgb_terakhir: '01-06-2025',
    tgl_kgb_berikutnya: '01-06-2027',
    no_sk_terakhir: 'SK-PPPK/W13-A8/VI/2025',
    keterangan: 'KGB PPPK 2 Tahun Sekali (PermenPAN-RB No. 7/2023)'
  },
  {
    nip: '198405272025211033',
    nama_pegawai: 'Nasrul Abyad, S.H.',
    jabatan: 'Penata Layanan Operasional',
    golongan: 'IX',
    tgl_kgb_terakhir: '01-06-2025',
    tgl_kgb_berikutnya: '01-06-2027',
    no_sk_terakhir: 'SK-PPPK/W13-A8/VI/2025',
    keterangan: 'KGB PPPK 2 Tahun Sekali (PermenPAN-RB No. 7/2023)'
  },
  {
    nip: '199711272025211024',
    nama_pegawai: 'Achmal Fairuz Shobhi',
    jabatan: 'Operator Layanan Operasional',
    golongan: 'V',
    tgl_kgb_terakhir: '01-06-2025',
    tgl_kgb_berikutnya: '01-06-2027',
    no_sk_terakhir: 'SK-PPPK/W13-A8/VI/2025',
    keterangan: 'KGB PPPK 2 Tahun Sekali (PermenPAN-RB No. 7/2023)'
  },
  {
    nip: '197511112025211027',
    nama_pegawai: 'Sony Sahuri',
    jabatan: 'Operator Layanan Operasional',
    golongan: 'V',
    tgl_kgb_terakhir: '01-06-2025',
    tgl_kgb_berikutnya: '01-06-2027',
    no_sk_terakhir: 'SK-PPPK/W13-A8/VI/2025',
    keterangan: 'KGB PPPK 2 Tahun Sekali (PermenPAN-RB No. 7/2023)'
  }
]

const INITIAL_PENGAJUAN = [
  {
    id_cuti: 'CT-1729812001000',
    tanggal_pengajuan: '2026-10-20',
    nip: '197805142006041014',
    mulai: '2026-11-02',
    sampai: '2026-11-03',
    lama_cuti: 2,
    jenis_cuti: 'Tahunan',
    alasan: 'Keperluan keluarga di luar kota',
    alamat_cuti: 'Jl. Ahmad Yani No. 45, Malang',
    formulir: 'PNS',
    lampiran_file: '',
    status_approval: 'Disetujui',
    tgl_approval: '2026-10-21',
    catatan_approval: 'Disetujui sesuai permohonan',
    no_hp: '081234567890',
    nama_atasan: 'Dra. Nur Baiti, M.H. (Wakil Ketua)',
    nip_atasan: '196810231994032001',
    tanggal_disetujui_atasan: '2026-10-21',
    nama_pemberi_cuti: 'Drs. H. Faiq, M.H. (Ketua)',
    nip_pemberi_cuti: '196603121992031003',
    tanggal_disetujui_pemberi_cuti: '2026-10-21',
    no_surat: 'W13-A8/123/KP5.3/X/2026'
  },
  {
    id_cuti: 'CT-1729812002000',
    tanggal_pengajuan: '2026-03-08',
    nip: '197805142006041014',
    mulai: '2026-03-09',
    sampai: '2026-03-10',
    lama_cuti: 2,
    jenis_cuti: 'Sakit',
    alasan: 'Pemulihan pasca rawat jalan demam berdarah',
    alamat_cuti: 'Perum Grand Tompokersan C-12, Lumajang',
    formulir: 'PNS',
    lampiran_file: '',
    status_approval: 'Disetujui',
    tgl_approval: '2026-03-08',
    catatan_approval: 'Disetujui surat dokter terlampir',
    no_hp: '081234567890',
    nama_atasan: 'Dra. Nur Baiti, M.H. (Wakil Ketua)',
    nip_atasan: '196810231994032001',
    tanggal_disetujui_atasan: '2026-03-08',
    nama_pemberi_cuti: 'Drs. H. Faiq, M.H. (Ketua)',
    nip_pemberi_cuti: '196603121992031003',
    tanggal_disetujui_pemberi_cuti: '2026-03-08',
    no_surat: 'W13-A8/045/KP5.3/III/2026'
  },
  {
    id_cuti: 'CT-1729812003000',
    tanggal_pengajuan: '2026-04-10',
    nip: '199411262019032008',
    mulai: '2026-04-14',
    sampai: '2026-04-16',
    lama_cuti: 3,
    jenis_cuti: 'Tahunan',
    alasan: 'Acara wisuda saudara kandung di Surabaya',
    alamat_cuti: 'Jl. Kutai No. 12, Wonokromo, Surabaya',
    formulir: 'PNS',
    lampiran_file: '',
    status_approval: 'Disetujui',
    tgl_approval: '2026-04-11',
    catatan_approval: 'Disetujui',
    no_hp: '081398765432',
    nama_atasan: 'Achmad Chozin, S.H. (Sekretaris)',
    nip_atasan: '197805142006041014',
    tanggal_disetujui_atasan: '2026-04-11',
    nama_pemberi_cuti: 'Achmad Chozin, S.H. (Sekretaris)',
    nip_pemberi_cuti: '197805142006041014',
    tanggal_disetujui_pemberi_cuti: '2026-04-11',
    no_surat: 'W13-A8/062/KP5.3/IV/2026'
  },
  {
    id_cuti: 'CT-1729812004000',
    tanggal_pengajuan: '2026-08-05',
    nip: '199411262019032008',
    mulai: '2026-08-10',
    sampai: '2026-08-11',
    lama_cuti: 2,
    jenis_cuti: 'Alasan Penting',
    alasan: 'Mendampingi orang tua kontrol kesehatan di RS Saiful Anwar',
    alamat_cuti: 'Jl. Jaksa Agung Suprapto No. 2, Malang',
    formulir: 'PNS',
    lampiran_file: '',
    status_approval: 'Disetujui',
    tgl_approval: '2026-08-06',
    catatan_approval: 'Disetujui sesuai alasan penting',
    no_hp: '081398765432',
    nama_atasan: 'Achmad Chozin, S.H. (Sekretaris)',
    nip_atasan: '197805142006041014',
    tanggal_disetujui_atasan: '2026-08-06',
    nama_pemberi_cuti: 'Achmad Chozin, S.H. (Sekretaris)',
    nip_pemberi_cuti: '197805142006041014',
    tanggal_disetujui_pemberi_cuti: '2026-08-06',
    no_surat: 'W13-A8/098/KP5.3/VIII/2026'
  },
  {
    id_cuti: 'CT-1729812005000',
    tanggal_pengajuan: '2026-01-28',
    nip: '197011061994032004',
    mulai: '2026-02-02',
    sampai: '2026-02-04',
    lama_cuti: 3,
    jenis_cuti: 'Tahunan',
    alasan: 'Pernikahan kerabat keluarga di Jember',
    alamat_cuti: 'Jl. Hayam Wuruk No. 88, Kaliwates, Jember',
    formulir: 'PNS',
    lampiran_file: '',
    status_approval: 'Disetujui',
    tgl_approval: '2026-01-29',
    catatan_approval: 'Disetujui',
    no_hp: '081287654321',
    nama_atasan: 'Achmad Chozin, S.H. (Sekretaris)',
    nip_atasan: '197805142006041014',
    tanggal_disetujui_atasan: '2026-01-29',
    nama_pemberi_cuti: 'Achmad Chozin, S.H. (Sekretaris)',
    nip_pemberi_cuti: '197805142006041014',
    tanggal_disetujui_pemberi_cuti: '2026-01-29',
    no_surat: 'W13-A8/019/KP5.3/I/2026'
  },
  {
    id_cuti: 'CT-1729812006000',
    tanggal_pengajuan: '2026-06-10',
    nip: '197011061994032004',
    mulai: '2026-06-15',
    sampai: '2026-06-16',
    lama_cuti: 2,
    jenis_cuti: 'Tahunan',
    alasan: 'Dinas urusan keluarga pribadi',
    alamat_cuti: 'Lumajang',
    formulir: 'PNS',
    lampiran_file: '',
    status_approval: 'Disetujui',
    tgl_approval: '2026-06-11',
    catatan_approval: 'Disetujui',
    no_hp: '081287654321',
    nama_atasan: 'Achmad Chozin, S.H. (Sekretaris)',
    nip_atasan: '197805142006041014',
    tanggal_disetujui_atasan: '2026-06-11',
    nama_pemberi_cuti: 'Achmad Chozin, S.H. (Sekretaris)',
    nip_pemberi_cuti: '197805142006041014',
    tanggal_disetujui_pemberi_cuti: '2026-06-11',
    no_surat: 'W13-A8/077/KP5.3/VI/2026'
  },
  {
    id_cuti: 'CT-1729812007000',
    tanggal_pengajuan: '2026-05-14',
    nip: '199001012022031005',
    mulai: '2026-05-18',
    sampai: '2026-05-20',
    lama_cuti: 3,
    jenis_cuti: 'Tahunan',
    alasan: 'Keperluan keluarga di Banyuwangi',
    alamat_cuti: 'Jl. Piere Tendean No. 10, Banyuwangi',
    formulir: 'PNS',
    lampiran_file: '',
    status_approval: 'Disetujui',
    tgl_approval: '2026-05-15',
    catatan_approval: 'Disetujui',
    no_hp: '085712345678',
    nama_atasan: 'Achmad Chozin, S.H. (Sekretaris)',
    nip_atasan: '197805142006041014',
    tanggal_disetujui_atasan: '2026-05-15',
    nama_pemberi_cuti: 'Achmad Chozin, S.H. (Sekretaris)',
    nip_pemberi_cuti: '197805142006041014',
    tanggal_disetujui_pemberi_cuti: '2026-05-15',
    no_surat: 'W13-A8/071/KP5.3/V/2026'
  },
  {
    id_cuti: 'CT-1729812008000',
    tanggal_pengajuan: '2026-10-09',
    nip: '199001012022031005',
    mulai: '2026-10-12',
    sampai: '2026-10-13',
    lama_cuti: 2,
    jenis_cuti: 'Sakit',
    alasan: 'Gejala tifus dan disarankan istirahat dokter',
    alamat_cuti: 'Jl. Imam Bonjol No. 25, Lumajang',
    formulir: 'PNS',
    lampiran_file: '',
    status_approval: 'Disetujui',
    tgl_approval: '2026-10-09',
    catatan_approval: 'Disetujui',
    no_hp: '085712345678',
    nama_atasan: 'Achmad Chozin, S.H. (Sekretaris)',
    nip_atasan: '197805142006041014',
    tanggal_disetujui_atasan: '2026-10-09',
    nama_pemberi_cuti: 'Achmad Chozin, S.H. (Sekretaris)',
    nip_pemberi_cuti: '197805142006041014',
    tanggal_disetujui_pemberi_cuti: '2026-10-09',
    no_surat: 'W13-A8/119/KP5.3/X/2026'
  }
]

// LocalStorage Persistence Helpers
function getLocal(key, defaultData) {
  try {
    const raw = localStorage.getItem(`klikcuti_${key}`)
    if (raw) return JSON.parse(raw)
  } catch (e) {
    console.error(e)
  }
  return defaultData
}

function setLocal(key, data) {
  try {
    localStorage.setItem(`klikcuti_${key}`, JSON.stringify(data))
  } catch (e) {
    console.error(e)
  }
}

// Inisialisasi awal localStorage
function initLocalDb() {
  if (!localStorage.getItem('klikcuti_pegawai')) setLocal('pegawai', INITIAL_PEGAWAI)
  if (!localStorage.getItem('klikcuti_users')) setLocal('users', INITIAL_USERS)
  if (!localStorage.getItem('klikcuti_masa_kerja')) setLocal('masa_kerja', INITIAL_MASA_KERJA)
  if (!localStorage.getItem('klikcuti_master_cuti')) setLocal('master_cuti', INITIAL_MASTER_CUTI)
  if (!localStorage.getItem('klikcuti_master_libur')) setLocal('master_libur', INITIAL_MASTER_LIBUR)
  if (!localStorage.getItem('klikcuti_petugas_cuti')) setLocal('petugas_cuti', INITIAL_PETUGAS_CUTI)
  if (!localStorage.getItem('klikcuti_atasan_pns')) setLocal('atasan_pns', INITIAL_ATASAN_PNS)
  if (!localStorage.getItem('klikcuti_atasan_pppk')) setLocal('atasan_pppk', INITIAL_ATASAN_PPPK)
  if (!localStorage.getItem('klikcuti_pemberi_cuti')) setLocal('pemberi_cuti', INITIAL_PEMBERI_CUTI)
  if (!localStorage.getItem('klikcuti_master_kgb')) {
    setLocal('master_kgb', INITIAL_MASTER_KGB)
  } else {
    // Sanitasi otomatis cache master_kgb jika ada tanggal yang terbalik dari versi terdahulu
    try {
      const stored = JSON.parse(localStorage.getItem('klikcuti_master_kgb') || '[]')
      if (Array.isArray(stored) && stored.length > 0) {
        let fixed = false
        const cleaned = stored.map(item => {
          const tglTerakhir = formatStrDate(item.tgl_kgb_terakhir)
          const tglNext = hitungKGBBerikutnya(tglTerakhir)
          if (item.tgl_kgb_terakhir !== tglTerakhir || item.tgl_kgb_berikutnya !== tglNext) {
            fixed = true
            return { ...item, tgl_kgb_terakhir: tglTerakhir, tgl_kgb_berikutnya: tglNext }
          }
          return item
        })
        if (fixed) setLocal('master_kgb', cleaned)
      }
    } catch {}
  }
  if (!localStorage.getItem('klikcuti_pengajuan_cuti')) setLocal('pengajuan_cuti', INITIAL_PENGAJUAN)
  if (!localStorage.getItem('klikcuti_penerima_notifikasi')) setLocal('penerima_notifikasi', INITIAL_PENERIMA_NOTIFIKASI)
  if (!localStorage.getItem('klikcuti_app_settings')) {
    setLocal('app_settings', {
      tahunKuota: '2026',
      namaInstansi: 'Pengadilan Agama Lumajang'
    })
  }
}

initLocalDb()

// ============================================================================
// PENGATURAN APLIKASI (TAHUN KUOTA & NAMA PENGADILAN AGAMA / SATKER)
// ============================================================================
export const DEFAULT_APP_SETTINGS = {
  tahunKuota: '2026',
  namaInstansi: 'Pengadilan Agama Lumajang'
}

/**
 * Mengambil pengaturan aplikasi secara sinkron dari cache lokal.
 */
export function getAppSettingsSync() {
  const stored = getLocal('app_settings', {})
  return {
    tahunKuota: String(stored?.tahunKuota || DEFAULT_APP_SETTINGS.tahunKuota).trim() || '2026',
    namaInstansi: String(stored?.namaInstansi || DEFAULT_APP_SETTINGS.namaInstansi).trim() || 'Pengadilan Agama Lumajang'
  }
}

const APP_CFG_USERNAMES = {
  tahunKuota: '__cfg_tahun_kuota',
  namaInstansi: '__cfg_nama_instansi'
}

/**
 * Mengambil pengaturan aplikasi langsung dari Supabase ('users' config rows)
 * dengan fallback cache lokal agar sinkron di seluruh perangkat.
 */
export async function getAppSettings() {
  const localSettings = getAppSettingsSync()
  if (!isSupabaseConfigured()) return localSettings

  try {
    const { data, error } = await supabase
      .from('users')
      .select('username, password')
      .in('username', [APP_CFG_USERNAMES.tahunKuota, APP_CFG_USERNAMES.namaInstansi])

    if (!error && Array.isArray(data) && data.length > 0) {
      const merged = { ...localSettings }
      for (const row of data) {
        if (row.username === APP_CFG_USERNAMES.tahunKuota && row.password) {
          merged.tahunKuota = String(row.password).trim()
        } else if (row.username === APP_CFG_USERNAMES.namaInstansi && row.password) {
          merged.namaInstansi = String(row.password).trim()
        }
      }
      setLocal('app_settings', merged)
      return merged
    }
  } catch (e) {
    console.warn('getAppSettings fallback local:', e)
  }

  return localSettings
}

/**
 * Menyimpan pengaturan aplikasi langsung ke Supabase Cloud & cache lokal
 * (hanya dapat dilakukan oleh Administrator).
 */
export async function saveAppSettings(partialSettings = {}, currentUser = null) {
  if (currentUser && currentUser.role !== 'admin') {
    return {
      success: false,
      message: 'Akses ditolak: Hanya Administrator yang berwenang mengubah pengaturan aplikasi.'
    }
  }

  const current = getAppSettingsSync()
  const next = { ...current }

  if (partialSettings.tahunKuota !== undefined) {
    const cleanYear = String(partialSettings.tahunKuota).replace(/\D/g, '').slice(0, 4)
    if (!/^\d{4}$/.test(cleanYear)) {
      return {
        success: false,
        message: 'Tahun kuota harus berupa 4 digit angka yang valid (contoh: 2026).'
      }
    }
    next.tahunKuota = cleanYear
  }

  if (partialSettings.namaInstansi !== undefined) {
    const cleanInstansi = String(partialSettings.namaInstansi).trim()
    if (!cleanInstansi) {
      return {
        success: false,
        message: 'Nama Pengadilan Agama / Satuan Kerja tidak boleh kosong.'
      }
    }
    next.namaInstansi = cleanInstansi
  }

  setLocal('app_settings', next)

  let cloudSynced = false
  if (isSupabaseConfigured()) {
    try {
      const nowIso = new Date().toISOString()
      const rows = []
      if (partialSettings.tahunKuota !== undefined) {
        rows.push({
          username: APP_CFG_USERNAMES.tahunKuota,
          password: next.tahunKuota,
          role: 'config',
          updated_at: nowIso
        })
      }
      if (partialSettings.namaInstansi !== undefined) {
        rows.push({
          username: APP_CFG_USERNAMES.namaInstansi,
          password: next.namaInstansi,
          role: 'config',
          updated_at: nowIso
        })
      }
      if (rows.length > 0) {
        const { error } = await supabase
          .from('users')
          .upsert(rows, { onConflict: 'username' })
        if (error) {
          return {
            success: false,
            message: `Gagal menyimpan ke Supabase: ${error.message}`
          }
        }
        cloudSynced = true
      }
    } catch (e) {
      return {
        success: false,
        message: `Gagal menghubungi Supabase: ${e.message}`
      }
    }
  }

  return {
    success: true,
    settings: next,
    cloudSynced,
    message: cloudSynced
      ? 'Pengaturan berhasil disimpan langsung ke Supabase Cloud!'
      : 'Pengaturan aplikasi berhasil diperbarui!'
  }
}

// ============================================================================
// STATUS KONEKSI DATABASE
// ============================================================================
export async function checkDatabaseConnection() {
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase.from('pegawai').select('nip').limit(1)
      if (error) throw error
      return {
        isSupabase: true,
        connected: true,
        message: '🟢 Supabase Cloud Terhubung'
      }
    } catch (err) {
      return {
        isSupabase: true,
        connected: false,
        message: `🔴 Supabase Error: ${err.message || 'Koneksi gagal'}`
      }
    }
  }

  return {
    isSupabase: false,
    connected: true,
    message: '🟡 Mode Demo / Mock Database Lokal (Masukkan URL Supabase di .env)'
  }
}

// ============================================================================
// AUTENTIKASI: LOGIN, REGISTER, FORGOT PASSWORD
// ============================================================================
export async function loginUser(username, password) {
  const cleanU = cleanNip(username).toLowerCase()
  const cleanP = (password || '').toString().trim()
  const hashedInput = await hashPassword(cleanP)

  if (isSupabaseConfigured()) {
    try {
      // 1. Cek tabel users
      const { data: userRows, error } = await supabase
        .from('users')
        .select('*')
        .ilike('username', cleanU)

      if (error) throw error

      if (userRows && userRows.length > 0) {
        const user = userRows.find(u => u.role !== 'config' && !String(u.username || '').startsWith('__cfg_'))
        if (user) {
          const isMatch =
            user.password === hashedInput ||
            user.password === cleanP ||
            (user.password === '' && cleanP === '123456')

          if (isMatch) {
            // Ambil nama & jabatan
            let nama = user.username === 'admin' ? 'Administrator Sistem' : user.username
            let jabatan = user.role === 'admin' ? 'Super Admin' : 'Pegawai'
            let linkBarcode = ''

            if (user.username !== 'admin') {
              const { data: pegData } = await supabase
                .from('pegawai')
                .select('*')
                .eq('nip', user.username)
                .maybeSingle()

              if (pegData) {
                nama = pegData.nama_pegawai || nama
                jabatan = pegData.jabatan || jabatan
                linkBarcode = pegData.link_barcode_ttd || ''
                if (['non aktif', 'mutasi'].includes((pegData.status || '').toLowerCase())) {
                  return { success: false, message: `Akun Anda berstatus ${pegData.status}. Akses ditolak.` }
                }
              }
            }

            return {
              success: true,
              user: {
                username: user.username,
                role: user.role || 'pegawai',
                nama,
                jabatan,
                linkBarcode
              }
            }
          }
        }
      }

      // Jika user admin pertama kali dan belum ada di tabel users
      if (cleanU === 'admin' && cleanP === '123456') {
        await supabase.from('users').upsert({ username: 'admin', password: hashedInput, role: 'admin' })
        return {
          success: true,
          user: {
            username: 'admin',
            role: 'admin',
            nama: 'Administrator Sistem',
            jabatan: 'Super Admin',
            linkBarcode: ''
          }
        }
      }

      return { success: false, message: 'NIP atau Password salah! (Default PIN baru: 123456)' }
    } catch (err) {
      return { success: false, message: `Error Database Supabase: ${err.message}` }
    }
  }

  // --- LOCAL FALLBACK ---
  const users = getLocal('users', INITIAL_USERS)
  const user = users.find(u => cleanNip(u.username).toLowerCase() === cleanU)

  if (user) {
    const isMatch =
      user.password === hashedInput ||
      user.password === cleanP ||
      (cleanP === '123456' && (user.password === DEFAULT_HASH_123456 || user.password === '123456'))

    if (isMatch) {
      const pegList = getLocal('pegawai', INITIAL_PEGAWAI)
      const peg = pegList.find(p => cleanNip(p.nip).toLowerCase() === cleanU)

      return {
        success: true,
        user: {
          username: user.username,
          role: user.role || 'pegawai',
          nama: peg ? peg.nama_pegawai : (user.username === 'admin' ? 'Administrator Sistem' : user.username),
          jabatan: peg ? peg.jabatan : (user.role === 'admin' ? 'Super Admin' : 'Pegawai'),
          linkBarcode: peg ? peg.link_barcode_ttd : ''
        }
      }
    }
  }

  if (cleanU === 'admin' && cleanP === '123456') {
    return {
      success: true,
      user: {
        username: 'admin',
        role: 'admin',
        nama: 'Administrator Sistem',
        jabatan: 'Super Admin',
        linkBarcode: ''
      }
    }
  }

  return { success: false, message: 'NIP atau Password salah. (Gunakan PIN default: 123456)' }
}

export async function registerUser(nip, password) {
  const cleanN = cleanNip(nip)
  const cleanP = (password || '').toString().trim()
  if (!cleanN || cleanP.length !== 6 || isNaN(cleanP)) {
    return { success: false, message: 'NIP wajib diisi dan PIN harus 6 angka!' }
  }

  const hashedPass = await hashPassword(cleanP)

  if (isSupabaseConfigured()) {
    try {
      const { data: peg, error: pegErr } = await supabase
        .from('pegawai')
        .select('*')
        .eq('nip', cleanN)
        .maybeSingle()

      if (pegErr) throw pegErr
      if (!peg) {
        return { success: false, message: 'NIP tidak ditemukan, silahkan hubungi kepegawaian' }
      }

      const { error: userErr } = await supabase
        .from('users')
        .upsert({ username: cleanN, password: hashedPass, role: 'pegawai' }, { onConflict: 'username' })

      if (userErr) throw userErr
      return { success: true, message: 'Daftar akun berhasil! Silakan masuk dengan PIN Anda.' }
    } catch (err) {
      return { success: false, message: err.message }
    }
  }

  const pegList = getLocal('pegawai', INITIAL_PEGAWAI)
  const peg = pegList.find(p => cleanNip(p.nip) === cleanN)
  if (!peg) {
    return { success: false, message: 'NIP tidak ditemukan, silahkan hubungi kepegawaian' }
  }

  const users = getLocal('users', [])
  const existingIdx = users.findIndex(u => cleanNip(u.username) === cleanN)
  if (existingIdx > -1) {
    users[existingIdx].password = hashedPass
  } else {
    users.push({ username: cleanN, password: hashedPass, role: 'pegawai' })
  }
  setLocal('users', users)
  return { success: true, message: 'Daftar akun berhasil! Silakan masuk dengan PIN Anda.' }
}

export async function forgotPasswordUser(nip, password, verifikasiWa = '') {
  const cleanN = cleanNip(nip)
  const cleanP = (password || '').toString().trim()
  if (!cleanN || cleanP.length !== 6 || isNaN(cleanP)) {
    return { success: false, message: 'NIP wajib diisi dan PIN baru harus 6 angka!' }
  }

  const hashedPass = await hashPassword(cleanP)

  if (isSupabaseConfigured()) {
    try {
      const { data: peg } = await supabase.from('pegawai').select('*').eq('nip', cleanN).maybeSingle()
      if (!peg) return { success: false, message: 'NIP tidak ditemukan, silahkan hubungi kepegawaian' }

      // Opsional validasi 4 digit WA jika diisi
      if (verifikasiWa && peg.no_wa) {
        const waClean = peg.no_wa.replace(/\D/g, '')
        if (!waClean.endsWith(verifikasiWa.trim())) {
          return { success: false, message: '4 digit nomor WhatsApp verifikasi tidak cocok.' }
        }
      }

      await supabase.from('users').upsert({ username: cleanN, password: hashedPass, role: 'pegawai' }, { onConflict: 'username' })
      return { success: true, message: 'PIN berhasil diubah! Silakan masuk ke aplikasi.' }
    } catch (err) {
      return { success: false, message: err.message }
    }
  }

  const pegList = getLocal('pegawai', INITIAL_PEGAWAI)
  const peg = pegList.find(p => cleanNip(p.nip) === cleanN)
  if (!peg) return { success: false, message: 'NIP tidak ditemukan, silahkan hubungi kepegawaian' }

  const users = getLocal('users', [])
  const existingIdx = users.findIndex(u => cleanNip(u.username) === cleanN)
  if (existingIdx > -1) {
    users[existingIdx].password = hashedPass
  } else {
    users.push({ username: cleanN, password: hashedPass, role: 'pegawai' })
  }
  setLocal('users', users)
  return { success: true, message: 'PIN berhasil diperbarui. Silakan login.' }
}

// ============================================================================
// KUOTA CUTI PEGAWAI (LENGKAP TAHUNAN & LAINNYA)
// ============================================================================
export async function getInfoCuti(nip) {
  const cleanN = cleanNip(nip)

  let rowCuti = null
  let linkBarcode = ''
  let jenisKepegawaian = 'PNS'

  if (isSupabaseConfigured()) {
    try {
      const { data: cutiData } = await supabase
        .from('master_cuti')
        .select('*')
        .eq('nip', cleanN)
        .maybeSingle()

      rowCuti = cutiData

      const { data: pegData } = await supabase
        .from('pegawai')
        .select('link_barcode_ttd, jenis_kepegawaian')
        .eq('nip', cleanN)
        .maybeSingle()

      if (pegData) {
        linkBarcode = pegData.link_barcode_ttd || ''
        jenisKepegawaian = (pegData.jenis_kepegawaian || 'PNS').toUpperCase()
      }
    } catch (e) {
      console.error(e)
    }
  } else {
    const listCuti = getLocal('master_cuti', INITIAL_MASTER_CUTI)
    rowCuti = listCuti.find(c => cleanNip(c.nip) === cleanN)
    const listPeg = getLocal('pegawai', INITIAL_PEGAWAI)
    const peg = listPeg.find(p => cleanNip(p.nip) === cleanN)
    if (peg) {
      linkBarcode = peg.link_barcode_ttd || ''
      jenisKepegawaian = (peg.jenis_kepegawaian || 'PNS').toUpperCase()
    }
  }

  const isPPPK = jenisKepegawaian === 'PPPK'

  // Nilai default jika belum ada di tabel
  // PPPK: Hanya berhak atas 3 jenis cuti (Tahunan, Sakit, Melahirkan) sesuai PP No. 49 Tahun 2018
  // Cuti tahunan PPPK tidak dapat diakumulasikan ke tahun berikutnya (n-1 dan n-2 = 0)
  const n_murni = rowCuti ? Number(rowCuti.n ?? 12) : 12
  const n1_murni = isPPPK ? 0 : (rowCuti ? Number(rowCuti.n_1 ?? 0) : 0)
  const n2_murni = isPPPK ? 0 : (rowCuti ? Number(rowCuti.n_2 ?? 0) : 0)

  const dN = rowCuti ? Number(rowCuti.diambil_n ?? 0) : 0
  const dN1 = isPPPK ? 0 : (rowCuti ? Number(rowCuti.diambil_n_1 ?? 0) : 0)
  const dN2 = isPPPK ? 0 : (rowCuti ? Number(rowCuti.diambil_n_2 ?? 0) : 0)

  // Kuota Cuti Non-Tahunan (PPPK tidak berhak Cuti Besar, Cuti Alasan Penting, dan CLTN)
  const kuotaBesar = isPPPK ? 0 : (rowCuti ? Number(rowCuti.kuota_besar ?? 90) : 90)
  const kuotaSakit = rowCuti ? Number(rowCuti.kuota_sakit ?? 14) : 14
  const kuotaMelahirkan = rowCuti ? Number(rowCuti.kuota_melahirkan ?? 90) : 90
  const kuotaPenting = isPPPK ? 0 : (rowCuti ? Number(rowCuti.kuota_penting ?? 30) : 30)
  const kuotaCLTN = isPPPK ? 0 : (rowCuti ? Number(rowCuti.kuota_cltn ?? 1096) : 1096)

  const dBesar = isPPPK ? 0 : (rowCuti ? Number(rowCuti.diambil_besar ?? 0) : 0)
  const dSakit = rowCuti ? Number(rowCuti.diambil_sakit ?? 0) : 0
  const dMelahirkan = rowCuti ? Number(rowCuti.diambil_melahirkan ?? 0) : 0
  const dPenting = isPPPK ? 0 : (rowCuti ? Number(rowCuti.diambil_penting ?? 0) : 0)
  const dCLTN = isPPPK ? 0 : (rowCuti ? Number(rowCuti.diambil_cltn ?? 0) : 0)

  // Rumus: (n-2) + (n-1) + (n) = Total Hak Cuti Tahunan (bagi PPPK hanya n murni)
  const totalHak = n2_murni + n1_murni + n_murni
  const totalDiambil = dN2 + dN1 + dN
  const totalSisa = Math.max(0, totalHak - totalDiambil)

  return {
    isPPPK,
    jenisKepegawaian,
    tahunBerjalan: n_murni,
    sisaTahunLalu: n1_murni,
    sisa2TahunLalu: n2_murni,
    hakN: n_murni,
    hakN1: n1_murni,
    hakN2: n2_murni,
    totalHak,
    diambil: totalDiambil,
    sisa: totalSisa,
    kuotaBesar,
    kuotaSakit,
    kuotaMelahirkan,
    kuotaPenting,
    kuotaCLTN,
    sisaBesar: Math.max(0, kuotaBesar - dBesar),
    sisaSakit: Math.max(0, kuotaSakit - dSakit),
    sisaMelahirkan: Math.max(0, kuotaMelahirkan - dMelahirkan),
    sisaPenting: Math.max(0, kuotaPenting - dPenting),
    sisaCLTN: Math.max(0, kuotaCLTN - dCLTN),
    linkBarcode
  }
}

// ============================================================================
// DAFTAR SELURUH PEGAWAI (UNTUK MODE ADMIN & SELECTOR)
// ============================================================================
export async function getDaftarPegawai() {
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('pegawai')
        .select('nip, nama_pegawai, jenis_kepegawaian, jabatan, no_wa')
        .order('nama_pegawai', { ascending: true })
      if (!error && data && data.length > 0) return data
    } catch (e) {
      console.error(e)
    }
  }
  const local = getLocal('pegawai', INITIAL_PEGAWAI)
  return local.map(p => ({
    nip: p.nip,
    nama_pegawai: p.nama_pegawai,
    jenis_kepegawaian: p.jenis_kepegawaian,
    jabatan: p.jabatan,
    no_wa: p.no_wa || ''
  }))
}

// ============================================================================
// DATA PEGAWAI UNTUK FORM PENGAJUAN
// ============================================================================
export async function getFormDataPengajuan(nip, tglPengajuan) {
  const cleanN = cleanNip(nip)
  let peg = null
  let mkRow = null

  if (isSupabaseConfigured()) {
    try {
      const { data: p } = await supabase.from('pegawai').select('*').eq('nip', cleanN).maybeSingle()
      peg = p
      const { data: m } = await supabase.from('masa_kerja').select('*').eq('nip', cleanN).maybeSingle()
      mkRow = m
    } catch (e) {
      console.error(e)
    }
  } else {
    const listPeg = getLocal('pegawai', INITIAL_PEGAWAI)
    peg = listPeg.find(p => cleanNip(p.nip) === cleanN)
    const listMk = getLocal('masa_kerja', INITIAL_MASA_KERJA)
    mkRow = listMk.find(m => cleanNip(m.nip) === cleanN)
  }

  if (!peg) return null

  const masaKerjaFormatted = hitungMasaKerja(
    mkRow?.tmt,
    tglPengajuan,
    mkRow?.masa_kerja_tahun || 0,
    mkRow?.masa_kerja_bulan || 0
  )

  return {
    nip: peg.nip,
    nama: peg.nama_pegawai,
    hp: peg.no_wa || '',
    jabatan: peg.jabatan || 'Pegawai',
    golongan: peg.golongan || '-',
    unit: peg.unit_kerja || getAppSettingsSync().namaInstansi,
    jenis_kepegawaian: (peg.jenis_kepegawaian || 'PNS').toUpperCase(),
    mk: masaKerjaFormatted,
    linkBarcode: peg.link_barcode_ttd || ''
  }
}

// ============================================================================
// PERHITUNGAN HARI KERJA (EKSKLUD SABTU, MINGGU, DAN HARI LIBUR NASIONAL)
// ============================================================================
export async function hitungLamaCuti(startStr, endStr) {
  if (!startStr || !endStr) return 0
  const start = new Date(startStr)
  const end = new Date(endStr)
  start.setHours(0, 0, 0, 0)
  end.setHours(0, 0, 0, 0)

  if (end < start) return 0

  let liburList = []
  if (isSupabaseConfigured()) {
    try {
      const { data } = await supabase.from('master_libur').select('tanggal_libur')
      if (data) liburList = data.map(d => d.tanggal_libur)
    } catch (e) {
      console.error(e)
    }
  } else {
    const list = getLocal('master_libur', INITIAL_MASTER_LIBUR)
    liburList = list.map(l => l.tanggal_libur)
  }

  let count = 0
  let cur = new Date(start)

  while (cur <= end) {
    const day = cur.getDay()
    const isoDate = cur.toISOString().split('T')[0]
    // 0 = Minggu, 6 = Sabtu
    if (day !== 0 && day !== 6 && !liburList.includes(isoDate)) {
      count++
    }
    cur.setDate(cur.getDate() + 1)
  }

  return count
}

// ============================================================================
// DAFTAR ATASAN & PEJABAT
// ============================================================================
export async function getOptionsPersetujuan() {
  if (isSupabaseConfigured()) {
    try {
      const [{ data: pns }, { data: pppk }, { data: pejabat }] = await Promise.all([
        supabase.from('atasan_pns').select('nama_pegawai, nip'),
        supabase.from('atasan_pppk').select('nama_pegawai, nip'),
        supabase.from('pemberi_cuti').select('nama_pegawai, nip')
      ])

      return {
        atasanPNS: pns?.map(i => ({ nama: i.nama_pegawai, nip: i.nip })) || [],
        atasanPPPK: pppk?.map(i => ({ nama: i.nama_pegawai, nip: i.nip })) || [],
        pejabat: pejabat?.map(i => ({ nama: i.nama_pegawai, nip: i.nip })) || []
      }
    } catch (e) {
      console.error(e)
    }
  }

  return {
    atasanPNS: getLocal('atasan_pns', INITIAL_ATASAN_PNS).map(i => ({ nama: i.nama_pegawai, nip: i.nip })),
    atasanPPPK: getLocal('atasan_pppk', INITIAL_ATASAN_PPPK).map(i => ({ nama: i.nama_pegawai, nip: i.nip })),
    pejabat: getLocal('pemberi_cuti', INITIAL_PEMBERI_CUTI).map(i => ({ nama: i.nama_pegawai, nip: i.nip }))
  }
}

// ============================================================================
// PENGATURAN PENERIMA NOTIFIKASI PENGAJUAN CUTI (WHATSAPP GATEWAY)
// ============================================================================

/**
 * Mengambil seluruh daftar penerima notifikasi pengajuan cuti.
 * Mengutamakan data dari Supabase table 'penerima_notifikasi' jika ada,
 * dengan fallback otomatis ke localStorage (INITIAL_PENERIMA_NOTIFIKASI).
 */
export async function getPenerimaNotifikasi() {
  let list = []
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('penerima_notifikasi')
        .select('*')
        .order('id', { ascending: true })

      if (!error && Array.isArray(data)) {
        if (data.length > 0) {
          list = data
        } else {
          const localData = getLocal('penerima_notifikasi', null)
          list = localData !== null ? localData : INITIAL_PENERIMA_NOTIFIKASI
        }
      } else {
        list = getLocal('penerima_notifikasi', INITIAL_PENERIMA_NOTIFIKASI)
      }
    } catch {
      list = getLocal('penerima_notifikasi', INITIAL_PENERIMA_NOTIFIKASI)
    }
  } else {
    list = getLocal('penerima_notifikasi', INITIAL_PENERIMA_NOTIFIKASI)
  }

  // Normalisasi data
  return list.map(item => ({
    id: item.id || Date.now(),
    nip: item.nip || '',
    nama: item.nama || item.nama_pegawai || '',
    jabatan: item.jabatan || '',
    no_hp: item.no_hp || item.noHp || '',
    is_active: item.is_active !== false,
    tipe_notif: item.tipe_notif || 'semua',
    keterangan: item.keterangan || '-'
  }))
}

/**
 * Menyimpan / memperbarui data penerima notifikasi pengajuan cuti.
 */
export async function savePenerimaNotifikasi(data) {
  const currentList = await getPenerimaNotifikasi()
  const item = {
    id: data.id ? Number(data.id) : Date.now(),
    nip: cleanNip(data.nip || ''),
    nama: (data.nama || data.nama_pegawai || '').trim(),
    jabatan: (data.jabatan || '').trim(),
    no_hp: (data.no_hp || data.noHp || '').toString().trim(),
    is_active: data.is_active !== false,
    tipe_notif: data.tipe_notif || 'semua',
    keterangan: data.keterangan || '-',
    updated_at: new Date().toISOString()
  }

  // Simpan ke local storage
  const idx = currentList.findIndex(p => String(p.id) === String(item.id))
  let newList
  if (idx >= 0) {
    newList = [...currentList]
    newList[idx] = { ...newList[idx], ...item }
  } else {
    newList = [...currentList, item]
  }
  setLocal('penerima_notifikasi', newList)

  // Simpan ke Supabase jika tabel tersedia
  if (isSupabaseConfigured()) {
    try {
      await supabase.from('penerima_notifikasi').upsert(item, { onConflict: 'id' })
    } catch (e) {
      console.warn('Supabase penerima_notifikasi upsert exception:', e)
    }
  }

  return { success: true, message: 'Data penerima notifikasi berhasil disimpan!', data: item }
}

/**
 * Mengubah status aktif/nonaktif penerima notifikasi pengajuan cuti secara instan.
 */
export async function toggleStatusPenerimaNotifikasi(id, isActive) {
  const currentList = await getPenerimaNotifikasi()
  const idx = currentList.findIndex(p => String(p.id) === String(id))
  if (idx >= 0) {
    currentList[idx].is_active = isActive
    setLocal('penerima_notifikasi', currentList)

    if (isSupabaseConfigured()) {
      try {
        await supabase.from('penerima_notifikasi').update({ is_active: isActive }).eq('id', id)
      } catch (e) {
        console.warn('Supabase toggle error:', e)
      }
    }
    return { success: true, message: `Penerima notifikasi berhasil ${isActive ? 'diaktifkan' : 'dinonaktifkan'}.` }
  }
  return { success: false, message: 'Penerima notifikasi tidak ditemukan.' }
}

/**
 * Menghapus penerima notifikasi pengajuan cuti.
 */
export async function deletePenerimaNotifikasi(id) {
  const currentList = await getPenerimaNotifikasi()
  const newList = currentList.filter(p => String(p.id) !== String(id))
  setLocal('penerima_notifikasi', newList)

  if (isSupabaseConfigured()) {
    try {
      await supabase.from('penerima_notifikasi').delete().eq('id', id)
    } catch (e) {
      console.warn('Supabase delete error:', e)
    }
  }

  return { success: true, message: 'Penerima notifikasi berhasil dihapus!' }
}

/**
 * Melakukan uji coba pengiriman pesan notifikasi WhatsApp (Fonnte & Direct).
 */
export async function kirimUjiNotifikasi(noHp, namaPenerima) {
  if (!noHp) return { success: false, message: 'Nomor WhatsApp belum valid' }

  const cleanWa = noHp.replace(/\D/g, '')
  const formatWa = cleanWa.startsWith('0')
    ? '62' + cleanWa.slice(1)
    : (cleanWa.startsWith('8') ? '62' + cleanWa : cleanWa)

  const { namaInstansi } = getAppSettingsSync()
  const pesanUji =
    `🔔 *UJI COBA NOTIFIKASI WHATSAPP (KlikCuti)*\n` +
    `_${namaInstansi}_\n\n` +
    `Assalamu'alaikum Wr. Wb.\n` +
    `Halo *${namaPenerima || 'Bapak/Ibu'}*,\n\n` +
    `Ini adalah pesan uji coba dari sistem *KlikCuti ${namaInstansi}*.\n` +
    `Nomor WhatsApp Anda terdaftar sebagai *Penerima Notifikasi Pengajuan Cuti Pegawai*.\n\n` +
    `📅 *Waktu Uji:* ${new Date().toLocaleString('id-ID')}\n` +
    `✅ *Status Sistem:* Notifikasi Otomatis Terhubung & Aktif\n\n` +
    `Terima kasih.`

  // Coba kirim via Fonnte
  const resFonnte = await kirimPesanFonnte(formatWa, pesanUji)
  const waUrl = `https://api.whatsapp.com/send?phone=${formatWa}&text=${encodeURIComponent(pesanUji)}`

  return {
    success: resFonnte.success,
    fonnteResult: resFonnte,
    waUrl,
    pesanUji,
    noHp: formatWa
  }
}

/**
 * Mengambil daftar kontak pejabat & staf yang berhak menerima notifikasi WA.
 * Disaring dari konfigurasi penerima_notifikasi (hanya yang statusnya is_active === true).
 * Mendukung filter tipe_notif: 'semua', 'pns', atau 'pppk'.
 */
export async function getKontakPejabatSDM(formulir = 'PNS') {
  const allPenerima = await getPenerimaNotifikasi()
  const fUpper = (formulir || 'PNS').toUpperCase()

  const activeList = allPenerima.filter(p => {
    if (p.is_active === false) return false
    const tipe = (p.tipe_notif || 'semua').toLowerCase()
    if (tipe === 'semua') return true
    if (tipe === 'pns' && fUpper === 'PNS') return true
    if (tipe === 'pppk' && fUpper === 'PPPK') return true
    return false
  })

  const hasil = activeList.map(p => {
    const rawWa = (p.no_hp || p.noHp || '').toString().trim()
    const cleanWa = rawWa.replace(/\D/g, '')
    const formatWa = cleanWa.startsWith('0')
      ? '62' + cleanWa.slice(1)
      : (cleanWa.startsWith('8') ? '62' + cleanWa : cleanWa)

    return {
      id: p.id,
      jabatan: p.jabatan || 'Pejabat Verifikator',
      nama: p.nama || p.nama_pegawai || 'Pejabat',
      noHp: formatWa,
      nip: p.nip || ''
    }
  }).filter(p => p.noHp && p.noHp.length >= 9)

  // Fallback pengaman jika seluruh penerima dinonaktifkan / kosong
  if (hasil.length === 0) {
    return [
      { jabatan: 'Sekretaris', nama: 'Abdul Kodir, S.Ag., M.M.', noHp: '6285232575331' },
      { jabatan: 'Analis SDMA Ahli Muda', nama: 'Nindyra Ayu Sagita, S.Sos.', noHp: '6285755866177' }
    ]
  }

  return hasil
}

// ============================================================================
// WHATSAPP GATEWAY (FONNTE API)
// ============================================================================
const FONNTE_TOKEN = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_FONNTE_TOKEN) || (typeof process !== 'undefined' && process.env?.VITE_FONNTE_TOKEN) || '18Tk5JjYXQxCpeGBuDZT'

export async function cekStatusFonnte() {
  if (!FONNTE_TOKEN) return { status: false, reason: 'Token Fonnte belum disetel' }
  try {
    const res = await fetch('https://api.fonnte.com/device', {
      method: 'POST',
      headers: {
        Authorization: FONNTE_TOKEN
      }
    })
    const data = await res.json()
    return data
  } catch (err) {
    return { status: false, reason: err.message }
  }
}

export async function kirimPesanFonnte(targetPhone, message) {
  if (!FONNTE_TOKEN || !targetPhone || !message) {
    return { success: false, reason: 'Token atau parameter tidak lengkap' }
  }

  try {
    const formData = new FormData()
    formData.append('target', targetPhone)
    formData.append('message', message)
    formData.append('countryCode', '62')

    const res = await fetch('https://api.fonnte.com/send', {
      method: 'POST',
      headers: {
        Authorization: FONNTE_TOKEN
      },
      body: formData
    })

    const data = await res.json()
    if (data && data.status === true) {
      return { success: true, data }
    } else {
      return { success: false, reason: data?.reason || 'Gagal mengirim via Fonnte', data }
    }
  } catch (err) {
    return { success: false, reason: err.message }
  }
}

// ============================================================================
// SUBMIT PENGAJUAN CUTI
// ============================================================================
export async function submitPengajuanCuti(payload) {
  const cleanN = cleanNip(payload.nip)
  const lama = await hitungLamaCuti(payload.mulai, payload.sampai)
  const lamaFinal = lama > 0 ? lama : (parseInt(payload.lama, 10) || 0)

  if (lamaFinal <= 0) {
    return { success: false, message: 'Lama cuti minimal 1 hari kerja (Pastikan tanggal bukan hari libur).' }
  }

  // 1. Cek Kuota & Hak Cuti Berdasarkan Jenis Kepegawaian (PNS vs PPPK)
  const infoKuota = await getInfoCuti(cleanN)
  const isPPPK = infoKuota.isPPPK || (payload.form || '').toUpperCase() === 'PPPK'
  const jenisLower = (payload.jenis || '').toLowerCase()

  // VALIDASI PPPK: Berdasarkan PP No. 49 Tahun 2018 (Pasal 77-85),
  // Pegawai PPPK hanya berhak mendapatkan 3 jenis cuti dalam 1 tahun:
  // 1. Cuti Tahunan
  // 2. Cuti Sakit
  // 3. Cuti Melahirkan
  if (isPPPK) {
    const isTahunan = jenisLower.includes('tahunan')
    const isSakit = jenisLower.includes('sakit')
    const isMelahirkan = jenisLower.includes('melahirkan')

    if (!isTahunan && !isSakit && !isMelahirkan) {
      return {
        success: false,
        message: 'Pengajuan ditolak! Pegawai PPPK hanya berhak mendapatkan 3 jenis cuti dalam 1 tahun: Cuti Tahunan, Cuti Sakit, dan Cuti Melahirkan (sesuai PP No. 49 Tahun 2018).'
      }
    }
  }

  let sisaTersedia = 9999

  if (jenisLower.includes('tahunan')) sisaTersedia = infoKuota.sisa
  else if (jenisLower.includes('sakit')) sisaTersedia = infoKuota.sisaSakit
  else if (jenisLower.includes('penting')) sisaTersedia = infoKuota.sisaPenting
  else if (jenisLower.includes('besar')) sisaTersedia = infoKuota.sisaBesar
  else if (jenisLower.includes('melahirkan')) sisaTersedia = infoKuota.sisaMelahirkan
  else if (jenisLower.includes('tanggungan')) sisaTersedia = infoKuota.sisaCLTN

  if (lamaFinal > sisaTersedia) {
    return {
      success: false,
      message: `Jumlah hari pengajuan (${lamaFinal} hari) melebihi sisa kuota Cuti ${payload.jenis} Anda (${sisaTersedia} hari).`
    }
  }

  const idCuti = `CT-${Date.now()}`
  const dataInsert = {
    id_cuti: idCuti,
    tanggal_pengajuan: payload.tglPengajuan || new Date().toISOString().split('T')[0],
    nip: cleanN,
    mulai: payload.mulai,
    sampai: payload.sampai,
    lama_cuti: lamaFinal,
    jenis_cuti: payload.jenis,
    alasan: payload.alasan,
    alamat_cuti: payload.alamat,
    formulir: payload.form || 'PNS',
    lampiran_file: payload.fileBase64 ? `Lampiran-${idCuti}` : '',
    status_approval: 'Menunggu',
    no_hp: payload.hp || '',
    nama_atasan: payload.namaAtasan || '',
    nip_atasan: cleanNip(payload.nipAtasan || ''),
    nama_pemberi_cuti: payload.namaPejabat || '',
    nip_pemberi_cuti: cleanNip(payload.nipPejabat || '')
  }

  if (isSupabaseConfigured()) {
    try {
      const { error } = await supabase.from('pengajuan_cuti').insert([dataInsert])
      if (error) throw error
    } catch (err) {
      return { success: false, message: `Gagal menyimpan ke Supabase: ${err.message}` }
    }
  } else {
    const list = getLocal('pengajuan_cuti', [])
    list.unshift(dataInsert)
    setLocal('pengajuan_cuti', list)
  }

  // Siapkan data pesan WhatsApp
  const penerimaWa = await getKontakPejabatSDM(payload.form)
  const { namaInstansi } = getAppSettingsSync()
  const pesanWa =
    `🔔 *NOTIFIKASI PENGAJUAN CUTI (KlikCuti)*\n` +
    `_${namaInstansi}_\n\n` +
    `Assalamu'alaikum Wr. Wb.\n` +
    `Diberitahukan bahwa terdapat pengajuan permohonan cuti baru:\n\n` +
    `👤 *Atas Nama:* ${payload.nama}\n` +
    `🆔 *NIP:* ${cleanN}\n` +
    `📋 *Jenis Cuti:* Cuti ${payload.jenis}\n` +
    `⏳ *Lama Cuti:* ${lamaFinal} Hari Kerja\n` +
    `📅 *Pelaksanaan:* ${formatStrDate(payload.mulai)} s/d ${formatStrDate(payload.sampai)}\n\n` +
    `Mohon berkenan untuk melakukan verifikasi pada aplikasi KlikCuti. Terima kasih.`

  // Coba kirim via Fonnte otomatis
  let fonnteSuccess = false
  const fonnteDetails = []
  if (penerimaWa && penerimaWa.length > 0) {
    for (const p of penerimaWa) {
      if (p.noHp) {
        const resFonnte = await kirimPesanFonnte(p.noHp, pesanWa)
        fonnteDetails.push({ nama: p.nama, noHp: p.noHp, ...resFonnte })
        if (resFonnte.success) fonnteSuccess = true
      }
    }
  }

  return {
    success: true,
    message: 'Permohonan cuti berhasil diajukan!',
    penerimaWa,
    pesanWa,
    idCuti,
    fonnteSuccess,
    fonnteDetails
  }
}

// ============================================================================
// RIWAYAT PENGAJUAN USER
// ============================================================================
export async function getRiwayatCutiUser(nip) {
  const cleanN = cleanNip(nip)

  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('pengajuan_cuti')
        .select('*')
        .eq('nip', cleanN)
        .order('tanggal_pengajuan', { ascending: false })

      if (error) throw error
      return (data || []).map(r => ({
        id: r.id_cuti,
        tgl: formatStrDate(r.tanggal_pengajuan),
        jenis: r.jenis_cuti,
        mulai: r.mulai,
        sampai: r.sampai,
        lama: r.lama_cuti,
        statusApproval: r.status_approval || 'Menunggu',
        tglApproval: r.tgl_approval ? formatStrDate(r.tgl_approval) : '',
        catatanApproval: r.catatan_approval || ''
      }))
    } catch (e) {
      console.error(e)
    }
  }

  const list = getLocal('pengajuan_cuti', INITIAL_PENGAJUAN)
  return list
    .filter(r => cleanNip(r.nip) === cleanN)
    .map(r => ({
      id: r.id_cuti,
      tgl: formatStrDate(r.tanggal_pengajuan),
      jenis: r.jenis_cuti,
      mulai: r.mulai,
      sampai: r.sampai,
      lama: r.lama_cuti,
      statusApproval: r.status_approval || 'Menunggu',
      tglApproval: r.tgl_approval ? formatStrDate(r.tgl_approval) : '',
      catatanApproval: r.catatan_approval || ''
    }))
}

// ============================================================================
// PANEL PERSETUJUAN ADMIN
// ============================================================================
export async function getPersetujuanData() {
  if (isSupabaseConfigured()) {
    try {
      const { data: cutiList, error } = await supabase
        .from('pengajuan_cuti')
        .select(`
          *,
          pegawai:nip (nama_pegawai, link_barcode_ttd, no_wa)
        `)
        .order('tanggal_pengajuan', { ascending: false })

      if (error) throw error

      return (cutiList || []).map(r => ({
        id: r.id_cuti,
        tgl: formatStrDate(r.tanggal_pengajuan),
        nip: r.nip,
        nama: r.pegawai?.nama_pegawai || `Pegawai (${r.nip})`,
        mulai: r.mulai,
        sampai: r.sampai,
        lama: r.lama_cuti,
        jenis: r.jenis_cuti,
        alasan: r.alasan,
        alamat: r.alamat_cuti,
        form: r.formulir || 'PNS',
        lampiran: r.lampiran_file || '',
        statusApproval: r.status_approval || 'Menunggu',
        tglApproval: r.tgl_approval ? formatStrDate(r.tgl_approval) : '',
        catatanApproval: r.catatan_approval || '',
        noSurat: r.no_surat || '',
        namaAtasan: r.nama_atasan,
        nipAtasan: r.nip_atasan,
        tglAtasan: r.tanggal_disetujui_atasan,
        namaPejabat: r.nama_pemberi_cuti,
        nipPejabat: r.nip_pemberi_cuti,
        tglPejabat: r.tanggal_disetujui_pemberi_cuti,
        hp: r.no_hp || r.pegawai?.no_wa || ''
      }))
    } catch (e) {
      console.error(e)
    }
  }

  const list = getLocal('pengajuan_cuti', INITIAL_PENGAJUAN)
  const pegList = getLocal('pegawai', INITIAL_PEGAWAI)
  const mapPeg = {}
  const mapWa = {}
  pegList.forEach(p => {
    mapPeg[cleanNip(p.nip)] = p.nama_pegawai
    mapWa[cleanNip(p.nip)] = p.no_wa
  })

  return list.map(r => ({
    id: r.id_cuti,
    tgl: formatStrDate(r.tanggal_pengajuan),
    nip: r.nip,
    nama: mapPeg[cleanNip(r.nip)] || `Pegawai (${r.nip})`,
    mulai: r.mulai,
    sampai: r.sampai,
    lama: r.lama_cuti,
    jenis: r.jenis_cuti,
    alasan: r.alasan,
    alamat: r.alamat_cuti,
    form: r.formulir || 'PNS',
    lampiran: r.lampiran_file || '',
    statusApproval: r.status_approval || 'Menunggu',
    tglApproval: r.tgl_approval ? formatStrDate(r.tgl_approval) : '',
    catatanApproval: r.catatan_approval || '',
    noSurat: r.no_surat || '',
    namaAtasan: r.nama_atasan,
    nipAtasan: r.nip_atasan,
    tglAtasan: r.tanggal_disetujui_atasan,
    namaPejabat: r.nama_pemberi_cuti,
    nipPejabat: r.nip_pemberi_cuti,
    tglPejabat: r.tanggal_disetujui_pemberi_cuti,
    hp: r.no_hp || mapWa[cleanNip(r.nip)] || ''
  }))
}

// Logika Pemotongan & Pengembalian Kuota Master Cuti
async function sesuaikanKuotaCutiInternal(nip, jenis, lama, mode) {
  const cleanN = cleanNip(nip)
  if (!cleanN || lama <= 0) return

  if (isSupabaseConfigured()) {
    try {
      const { data: row } = await supabase.from('master_cuti').select('*').eq('nip', cleanN).maybeSingle()
      if (!row) return

      const jenisLower = (jenis || '').toLowerCase()
      const updatePayload = {}

      if (jenisLower.includes('tahunan')) {
        let s2_awal = Number(row.n_2 || 0)
        let s1_awal = Number(row.n_1 || 0)
        let dN2 = Number(row.diambil_n_2 || 0)
        let dN1 = Number(row.diambil_n_1 || 0)
        let dN = Number(row.diambil_n || 0)

        if (mode === 'potong') {
          let beban = lama
          let sisaN2 = Math.max(0, s2_awal - dN2)
          if (beban > 0 && sisaN2 > 0) {
            let p2 = Math.min(beban, sisaN2)
            dN2 += p2
            beban -= p2
          }
          let sisaN1 = Math.max(0, s1_awal - dN1)
          if (beban > 0 && sisaN1 > 0) {
            let p1 = Math.min(beban, sisaN1)
            dN1 += p1
            beban -= p1
          }
          if (beban > 0) dN += beban
        } else if (mode === 'kembalikan') {
          let refund = lama
          if (refund > 0 && dN > 0) {
            let rN = Math.min(refund, dN)
            dN -= rN
            refund -= rN
          }
          if (refund > 0 && dN1 > 0) {
            let rN1 = Math.min(refund, dN1)
            dN1 -= rN1
            refund -= rN1
          }
          if (refund > 0 && dN2 > 0) {
            let rN2 = Math.min(refund, dN2)
            dN2 -= rN2
            refund -= rN2
          }
        }

        updatePayload.diambil_n_2 = Math.max(0, dN2)
        updatePayload.diambil_n_1 = Math.max(0, dN1)
        updatePayload.diambil_n = Math.max(0, dN)
      } else {
        let col = ''
        if (jenisLower.includes('sakit')) col = 'diambil_sakit'
        else if (jenisLower.includes('melahirkan')) col = 'diambil_melahirkan'
        else if (jenisLower.includes('besar')) col = 'diambil_besar'
        else if (jenisLower.includes('penting')) col = 'diambil_penting'
        else if (jenisLower.includes('tanggungan')) col = 'diambil_cltn'

        if (col) {
          const cur = Number(row[col] || 0)
          updatePayload[col] = mode === 'potong' ? cur + lama : Math.max(0, cur - lama)
        }
      }

      await supabase.from('master_cuti').update(updatePayload).eq('nip', cleanN)
    } catch (e) {
      console.error('Error sesuaikan kuota Supabase:', e)
    }
    return
  }

  // --- LOCAL FALLBACK ---
  const listCuti = getLocal('master_cuti', INITIAL_MASTER_CUTI)
  const idx = listCuti.findIndex(c => cleanNip(c.nip) === cleanN)
  if (idx === -1) return

  const row = listCuti[idx]
  const jenisLower = (jenis || '').toLowerCase()

  if (jenisLower.includes('tahunan')) {
    let s2_awal = Number(row.n_2 || 0)
    let s1_awal = Number(row.n_1 || 0)
    let dN2 = Number(row.diambil_n_2 || 0)
    let dN1 = Number(row.diambil_n_1 || 0)
    let dN = Number(row.diambil_n || 0)

    if (mode === 'potong') {
      let beban = lama
      let sisaN2 = Math.max(0, s2_awal - dN2)
      if (beban > 0 && sisaN2 > 0) {
        let p2 = Math.min(beban, sisaN2)
        dN2 += p2
        beban -= p2
      }
      let sisaN1 = Math.max(0, s1_awal - dN1)
      if (beban > 0 && sisaN1 > 0) {
        let p1 = Math.min(beban, sisaN1)
        dN1 += p1
        beban -= p1
      }
      if (beban > 0) dN += beban
    } else if (mode === 'kembalikan') {
      let refund = lama
      if (refund > 0 && dN > 0) {
        let rN = Math.min(refund, dN)
        dN -= rN
        refund -= rN
      }
      if (refund > 0 && dN1 > 0) {
        let rN1 = Math.min(refund, dN1)
        dN1 -= rN1
        refund -= rN1
      }
      if (refund > 0 && dN2 > 0) {
        let rN2 = Math.min(refund, dN2)
        dN2 -= rN2
        refund -= rN2
      }
    }

    row.diambil_n_2 = Math.max(0, dN2)
    row.diambil_n_1 = Math.max(0, dN1)
    row.diambil_n = Math.max(0, dN)
  } else {
    let col = ''
    if (jenisLower.includes('sakit')) col = 'diambil_sakit'
    else if (jenisLower.includes('melahirkan')) col = 'diambil_melahirkan'
    else if (jenisLower.includes('besar')) col = 'diambil_besar'
    else if (jenisLower.includes('penting')) col = 'diambil_penting'
    else if (jenisLower.includes('tanggungan')) col = 'diambil_cltn'

    if (col) {
      const cur = Number(row[col] || 0)
      row[col] = mode === 'potong' ? cur + lama : Math.max(0, cur - lama)
    }
  }

  setLocal('master_cuti', listCuti)
}

/**
 * Mengirimkan notifikasi WhatsApp kepada pegawai pemohon cuti terkait keputusan persetujuan.
 */
export async function kirimNotifikasiKeputusanCuti(cutiData, statusBaru, catatan = '', noSurat = '', manualPhone = '') {
  if (!cutiData || !cutiData.nip) return { success: false, reason: 'Data cuti tidak valid' }

  const cleanN = cleanNip(cutiData.nip)

  let namaPegawai = cutiData.nama || cutiData.nama_pegawai || ''
  let targetPhone = manualPhone || cutiData.no_hp || cutiData.hp || ''

  // Jika nama atau nomor belum ada, cari di tabel pegawai
  if (!targetPhone || !namaPegawai) {
    if (isSupabaseConfigured()) {
      try {
        const { data: peg } = await supabase
          .from('pegawai')
          .select('nama_pegawai, no_wa')
          .eq('nip', cleanN)
          .maybeSingle()
        if (peg) {
          if (!namaPegawai) namaPegawai = peg.nama_pegawai
          if (!targetPhone) targetPhone = peg.no_wa
        }
      } catch (e) {
        console.warn('Gagal ambil data pegawai dari Supabase:', e)
      }
    }

    if (!targetPhone || !namaPegawai) {
      const pegList = getLocal('pegawai', INITIAL_PEGAWAI)
      const peg = pegList.find(p => cleanNip(p.nip) === cleanN)
      if (peg) {
        if (!namaPegawai) namaPegawai = peg.nama_pegawai
        if (!targetPhone) targetPhone = peg.no_wa
      }
    }
  }

  if (!namaPegawai) namaPegawai = `Pegawai (${cleanN})`

  const sBaruLower = (statusBaru || '').toLowerCase()
  const statusIcon =
    sBaruLower === 'disetujui' ? '✅' :
    sBaruLower.includes('perubahan') ? '⚠️' :
    sBaruLower.includes('tangguh') ? '⏳' : '❌'

  const statusExpl =
    sBaruLower === 'disetujui'
      ? 'Permohonan cuti Anda telah DISETUJUI oleh Pejabat Berwenang dan formulir cuti telah ditandatangani secara digital.'
      : sBaruLower.includes('perubahan')
      ? 'Terdapat PERUBAHAN pada permohonan cuti Anda. Silakan membuka aplikasi KlikCuti untuk memeriksa rincian perubahan yang diberikan.'
      : sBaruLower.includes('tangguh')
      ? 'Permohonan cuti Anda DITANGGUHKAN sementara. Silakan berkoordinasi lebih lanjut dengan Atasan Langsung atau Kepegawaian.'
      : 'Mohon maaf, permohonan cuti Anda TIDAK DISETUJUI. Silakan cek catatan pertimbangan pada aplikasi KlikCuti.'

  const { namaInstansi } = getAppSettingsSync()
  const shortInstansi = getNamaSingkatInstansi(namaInstansi)
  const penutupInstruksi =
    sBaruLower === 'disetujui'
      ? 'Silakan cek surat cuti anda pada Aplikasi SIKEP menu Cuti & Izin.\nTerima kasih.'
      : `Silakan akses portal *KlikCuti ${shortInstansi}* untuk mengecek riwayat lengkap atau berkoordinasi dengan Kepegawaian.\nTerima kasih.`

  const jenisStr = cutiData.jenis_cuti || cutiData.jenis || 'Tahunan'
  const lamaStr = cutiData.lama_cuti || cutiData.lama || 1
  const tglMulaiStr = formatStrDate(cutiData.mulai)
  const tglSampaiStr = formatStrDate(cutiData.sampai)

  const pesanWa =
    `🔔 *NOTIFIKASI KEPUTUSAN CUTI (KlikCuti)*\n` +
    `_${namaInstansi}_\n\n` +
    `Assalamu'alaikum Wr. Wb.\n` +
    `Yth. *${namaPegawai}*\n` +
    `NIP: ${cleanN}\n\n` +
    `Diberitahukan bahwa permohonan cuti Anda telah diproses oleh Administrator Kepegawaian dengan keputusan sebagai berikut:\n\n` +
    `📌 *Status Keputusan:* *${statusBaru.toUpperCase()}* ${statusIcon}\n` +
    `📋 *Jenis Cuti:* Cuti ${jenisStr}\n` +
    `⏳ *Lama Cuti:* ${lamaStr} Hari Kerja\n` +
    `📅 *Pelaksanaan:* ${tglMulaiStr} s/d ${tglSampaiStr}\n` +
    `📄 *Nomor Surat:* ${noSurat || '-'}\n` +
    `💬 *Catatan / Pertimbangan:* ${catatan || '-'}\n\n` +
    `ℹ️ *Keterangan:* ${statusExpl}\n\n` +
    `${penutupInstruksi}`

  let fonnteResult = { success: false, reason: 'Nomor WhatsApp belum terdaftar' }
  if (targetPhone && targetPhone.trim() !== '') {
    fonnteResult = await kirimPesanFonnte(targetPhone, pesanWa)
  }

  return {
    success: true,
    targetPhone,
    namaPegawai,
    pesanWa,
    fonnteResult
  }
}

export async function ubahStatusCutiPro(
  idCuti,
  statusBaru,
  tglAksi,
  catatan,
  tglAtasan,
  tglPejabat,
  noSurat,
  options = { kirimNotif: true, targetPhone: '' }
) {
  const sBaruLower = (statusBaru || '').toLowerCase()
  let cur = null

  if (isSupabaseConfigured()) {
    try {
      const { data } = await supabase.from('pengajuan_cuti').select('*').eq('id_cuti', idCuti).maybeSingle()
      if (!data) return { success: false, message: 'Data pengajuan cuti tidak ditemukan.' }
      cur = data

      const sLamaLower = (cur.status_approval || '').toLowerCase()

      // Potong atau kembalikan kuota
      if (sBaruLower === 'disetujui' && sLamaLower !== 'disetujui') {
        await sesuaikanKuotaCutiInternal(cur.nip, cur.jenis_cuti, cur.lama_cuti, 'potong')
      } else if (sLamaLower === 'disetujui' && sBaruLower !== 'disetujui') {
        await sesuaikanKuotaCutiInternal(cur.nip, cur.jenis_cuti, cur.lama_cuti, 'kembalikan')
      }

      const updateData = {
        status_approval: statusBaru,
        tgl_approval: tglAksi || new Date().toISOString().split('T')[0],
        catatan_approval: catatan || '',
        tanggal_disetujui_atasan: tglAtasan || null,
        tanggal_disetujui_pemberi_cuti: tglPejabat || null,
        no_surat: noSurat || ''
      }

      if (options?.targetPhone && options.targetPhone.trim() !== '') {
        updateData.no_hp = options.targetPhone.trim()
        cur.no_hp = options.targetPhone.trim()
      }

      await supabase.from('pengajuan_cuti').update(updateData).eq('id_cuti', idCuti)

      // Kirim Notifikasi WhatsApp ke Pegawai Pemohon
      let notifInfo = null
      if (options?.kirimNotif !== false) {
        notifInfo = await kirimNotifikasiKeputusanCuti(cur, statusBaru, catatan, noSurat, options?.targetPhone)
      }

      return {
        success: true,
        message: 'Keputusan berhasil disimpan & kuota telah disesuaikan!',
        notifInfo
      }
    } catch (err) {
      return { success: false, message: err.message }
    }
  }

  const list = getLocal('pengajuan_cuti', INITIAL_PENGAJUAN)
  const idx = list.findIndex(r => r.id_cuti === idCuti)
  if (idx === -1) return { success: false, message: 'ID Cuti tidak ditemukan.' }

  cur = list[idx]
  const sLamaLower = (cur.status_approval || '').toLowerCase()

  if (sBaruLower === 'disetujui' && sLamaLower !== 'disetujui') {
    await sesuaikanKuotaCutiInternal(cur.nip, cur.jenis_cuti, cur.lama_cuti, 'potong')
  } else if (sLamaLower === 'disetujui' && sBaruLower !== 'disetujui') {
    await sesuaikanKuotaCutiInternal(cur.nip, cur.jenis_cuti, cur.lama_cuti, 'kembalikan')
  }

  cur.status_approval = statusBaru
  cur.tgl_approval = tglAksi
  cur.catatan_approval = catatan
  cur.tanggal_disetujui_atasan = tglAtasan
  cur.tanggal_disetujui_pemberi_cuti = tglPejabat
  cur.no_surat = noSurat

  if (options?.targetPhone && options.targetPhone.trim() !== '') {
    cur.no_hp = options.targetPhone.trim()
  }

  setLocal('pengajuan_cuti', list)

  let notifInfo = null
  if (options?.kirimNotif !== false) {
    notifInfo = await kirimNotifikasiKeputusanCuti(cur, statusBaru, catatan, noSurat, options?.targetPhone)
  }

  return {
    success: true,
    message: 'Keputusan berhasil disimpan & kuota otomatis disesuaikan!',
    notifInfo
  }
}

export async function editPengajuanCuti(idCuti, mulaiBaru, sampaiBaru, lamaBaru, alasanBaru) {
  let lamaFinal
  if (lamaBaru !== undefined && lamaBaru !== null && !isNaN(parseInt(lamaBaru, 10))) {
    lamaFinal = Math.max(0, parseInt(lamaBaru, 10))
  } else {
    const hitung = await hitungLamaCuti(mulaiBaru, sampaiBaru)
    lamaFinal = hitung > 0 ? hitung : 0
  }

  if (isSupabaseConfigured()) {
    try {
      const { data: cur } = await supabase.from('pengajuan_cuti').select('*').eq('id_cuti', idCuti).maybeSingle()
      if (!cur) return { success: false, message: 'Data tidak ditemukan.' }

      const lamaLama = Number(cur.lama_cuti || 0)
      const selisih = lamaFinal - lamaLama

      if ((cur.status_approval || '').toLowerCase() === 'disetujui' && selisih !== 0) {
        if (selisih < 0) {
          // Kembalikan sisa cuti (mengurangi hari terpakai, menambah sisa kuota)
          await sesuaikanKuotaCutiInternal(cur.nip, cur.jenis_cuti, Math.abs(selisih), 'kembalikan')
        } else {
          // Tambah potongan cuti (menambah hari terpakai)
          await sesuaikanKuotaCutiInternal(cur.nip, cur.jenis_cuti, selisih, 'potong')
        }
      }

      await supabase.from('pengajuan_cuti').update({
        mulai: mulaiBaru,
        sampai: sampaiBaru,
        lama_cuti: lamaFinal,
        alasan: alasanBaru
      }).eq('id_cuti', idCuti)

      return { success: true, message: 'Data pengajuan cuti berhasil diperbarui & kuota disesuaikan!' }
    } catch (err) {
      return { success: false, message: err.message }
    }
  }

  const list = getLocal('pengajuan_cuti', INITIAL_PENGAJUAN)
  const idx = list.findIndex(r => r.id_cuti === idCuti)
  if (idx === -1) return { success: false, message: 'Data tidak ditemukan.' }

  const cur = list[idx]
  const lamaLama = Number(cur.lama_cuti || 0)
  const selisih = lamaFinal - lamaLama

  if ((cur.status_approval || '').toLowerCase() === 'disetujui' && selisih !== 0) {
    if (selisih < 0) {
      await sesuaikanKuotaCutiInternal(cur.nip, cur.jenis_cuti, Math.abs(selisih), 'kembalikan')
    } else {
      await sesuaikanKuotaCutiInternal(cur.nip, cur.jenis_cuti, selisih, 'potong')
    }
  }

  cur.mulai = mulaiBaru
  cur.sampai = sampaiBaru
  cur.lama_cuti = lamaFinal
  cur.alasan = alasanBaru
  setLocal('pengajuan_cuti', list)

  return { success: true, message: 'Data pengajuan cuti berhasil diperbarui & kuota disesuaikan!' }
}

export async function hapusPengajuanCuti(idCuti) {
  if (isSupabaseConfigured()) {
    try {
      const { data: cur } = await supabase.from('pengajuan_cuti').select('*').eq('id_cuti', idCuti).maybeSingle()
      if (cur && (cur.status_approval || '').toLowerCase() === 'disetujui') {
        await sesuaikanKuotaCutiInternal(cur.nip, cur.jenis_cuti, cur.lama_cuti, 'kembalikan')
      }
      await supabase.from('pengajuan_cuti').delete().eq('id_cuti', idCuti)
      return { success: true, message: 'Pengajuan cuti berhasil dihapus.' }
    } catch (err) {
      return { success: false, message: err.message }
    }
  }

  const list = getLocal('pengajuan_cuti', INITIAL_PENGAJUAN)
  const idx = list.findIndex(r => r.id_cuti === idCuti)
  if (idx > -1) {
    const cur = list[idx]
    if ((cur.status_approval || '').toLowerCase() === 'disetujui') {
      await sesuaikanKuotaCutiInternal(cur.nip, cur.jenis_cuti, cur.lama_cuti, 'kembalikan')
    }
    list.splice(idx, 1)
    setLocal('pengajuan_cuti', list)
    return { success: true, message: 'Pengajuan cuti berhasil dihapus.' }
  }
  return { success: false, message: 'ID cuti tidak ditemukan.' }
}

// ============================================================================
// DAFTAR PETUGAS CUTI (UNTUK CETAK FORMULIR)
// ============================================================================
export async function getDaftarPetugasCuti() {
  if (isSupabaseConfigured()) {
    try {
      const { data } = await supabase.from('petugas_cuti').select('*')
      if (data && data.length > 0) return data
    } catch (e) {
      console.error(e)
    }
  }
  return getLocal('petugas_cuti', INITIAL_PETUGAS_CUTI)
}

// ============================================================================
// CRUD DINAMIS TABEL MASTER DATA (UNTUK ADMIN)
// ============================================================================
const SHEET_TO_TABLE_MAP = {
  Users: 'users',
  Pegawai: 'pegawai',
  Masa_Kerja: 'masa_kerja',
  Master_Cuti: 'master_cuti',
  Master_Libur: 'master_libur',
  Petugas_Cuti: 'petugas_cuti',
  Atasan_PNS: 'atasan_pns',
  Atasan_PPPK: 'atasan_pppk',
  Pemberi_Cuti: 'pemberi_cuti',
  Penerima_Notif: 'penerima_notifikasi'
}

export async function getCrudData(sheetName) {
  const tableName = SHEET_TO_TABLE_MAP[sheetName] || sheetName.toLowerCase()

  let rawData = []
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase.from(tableName).select('*')
      if (error) throw error
      rawData = data || []
    } catch (e) {
      console.error(e)
    }
  } else {
    rawData = getLocal(tableName, [])
  }

  // Standarisasi Headers dan baris sesuai format aplikasi lama
  let headers = []
  let formattedData = []

  if (sheetName === 'Users') {
    headers = ['Username', 'Password', 'Role']
    rawData = rawData.filter(r => r.role !== 'config' && !String(r.username || '').startsWith('__cfg_'))
    formattedData = rawData.map(r => [r.username, '••••••••', r.role || 'pegawai'])
  } else if (sheetName === 'Pegawai') {
    headers = ['NIP', 'Nama_Pegawai', 'No_WA', 'Jabatan', 'Golongan', 'Unit_Kerja', 'Link_Barcode_TTD', 'Jenis_Kepegawaian', 'Status']
    formattedData = rawData.map(r => [r.nip, r.nama_pegawai, r.no_wa, r.jabatan, r.golongan, r.unit_kerja, r.link_barcode_ttd, r.jenis_kepegawaian, r.status])
  } else if (sheetName === 'Masa_Kerja') {
    headers = ['NIP', 'Nama_Pegawai', 'Masa_Kerja_Tahun', 'Masa_Kerja_Bulan', 'TMT', 'TOTAL MASA KERJA (SAAT INI)']
    formattedData = rawData.map(r => [
      r.nip,
      r.nama_pegawai,
      r.masa_kerja_tahun,
      r.masa_kerja_bulan,
      formatStrDate(r.tmt),
      hitungMasaKerja(r.tmt, new Date().toISOString(), r.masa_kerja_tahun, r.masa_kerja_bulan)
    ])
  } else if (sheetName === 'Master_Cuti') {
    headers = ['NIP', 'Nama_Pegawai', 'N', 'N-1', 'N-2', 'Kuota_Besar', 'Kuota_Sakit', 'Kuota_Melahirkan', 'Kuota_Penting', 'Kuota_CLTN', 'Diambil_N', 'Diambil_N-1', 'Diambil_N-2', 'Diambil_Besar', 'Diambil_Sakit', 'Diambil_Melahirkan', 'Diambil_Penting', 'Diambil_CLTN', 'SISA TAHUNAN']
    formattedData = rawData.map(r => {
      const sTahunan = Math.max(0, (Number(r.n_2 || 0) + Number(r.n_1 || 0) + Number(r.n || 0)) - (Number(r.diambil_n_2 || 0) + Number(r.diambil_n_1 || 0) + Number(r.diambil_n || 0)))
      return [
        r.nip, r.nama_pegawai, r.n, r.n_1, r.n_2,
        r.kuota_besar, r.kuota_sakit, r.kuota_melahirkan, r.kuota_penting, r.kuota_cltn,
        r.diambil_n, r.diambil_n_1, r.diambil_n_2,
        r.diambil_besar, r.diambil_sakit, r.diambil_melahirkan, r.diambil_penting, r.diambil_cltn,
        sTahunan
      ]
    })
  } else if (sheetName === 'Master_Libur') {
    headers = ['Tanggal_Libur', 'Keterangan']
    formattedData = rawData.map(r => [r.tanggal_libur, r.keterangan])
  } else if (sheetName === 'Petugas_Cuti') {
    headers = ['NIP', 'Nama_Pegawai', 'Jabatan']
    formattedData = rawData.map(r => [r.nip, r.nama_pegawai, r.jabatan])
  } else if (['Atasan_PNS', 'Atasan_PPPK', 'Pemberi_Cuti'].includes(sheetName)) {
    headers = ['Nama_Pegawai', 'NIP']
    formattedData = rawData.map(r => [r.nama_pegawai, r.nip])
  } else if (sheetName === 'Penerima_Notif') {
    headers = ['ID', 'NIP', 'Nama', 'Jabatan', 'No_WhatsApp', 'Status_Aktif', 'Tipe_Notifikasi', 'Keterangan']
    const notifs = await getPenerimaNotifikasi()
    formattedData = notifs.map(r => [
      r.id,
      r.nip || '-',
      r.nama,
      r.jabatan,
      r.no_hp,
      r.is_active ? 'Aktif' : 'Nonaktif',
      r.tipe_notif || 'semua',
      r.keterangan || '-'
    ])
    return { headers, data: formattedData, raw: notifs }
  } else {
    headers = Object.keys(rawData[0] || {})
    formattedData = rawData.map(r => Object.values(r))
  }

  return { headers, data: formattedData, raw: rawData }
}

export async function saveCrudData(sheetName, rowArray, rowIndex) {
  const tableName = SHEET_TO_TABLE_MAP[sheetName] || sheetName.toLowerCase()
  const isEdit = rowIndex !== undefined && rowIndex !== null && rowIndex >= 0

  const parseNumVal = (val, def = 0) => {
    if (val === undefined || val === null || String(val).trim() === '') return def
    const n = parseInt(String(val).trim(), 10)
    return isNaN(n) ? def : n
  }

  let item = {}
  if (sheetName === 'Users') {
    item.username = cleanNip(rowArray[0])
    if (rowArray[1] && rowArray[1] !== '••••••••') {
      item.password = await hashPassword(rowArray[1])
    }
    item.role = rowArray[2] || 'pegawai'
  } else if (sheetName === 'Pegawai') {
    item.nip = cleanNip(rowArray[0])
    item.nama_pegawai = rowArray[1] || '-'
    item.no_wa = rowArray[2] || ''
    item.jabatan = rowArray[3] || 'Pegawai'
    item.golongan = rowArray[4] || '-'
    item.unit_kerja = rowArray[5] || 'Pengadilan Agama Lumajang'
    item.link_barcode_ttd = rowArray[6] || ''
    item.jenis_kepegawaian = rowArray[7] || 'PNS'
    item.status = rowArray[8] || 'Aktif'
  } else if (sheetName === 'Masa_Kerja') {
    item.nip = cleanNip(rowArray[0])
    item.nama_pegawai = rowArray[1] || '-'
    item.masa_kerja_tahun = parseNumVal(rowArray[2], 0)
    item.masa_kerja_bulan = parseNumVal(rowArray[3], 0)
    item.tmt = rowArray[4] || null
  } else if (sheetName === 'Master_Cuti') {
    item.nip = cleanNip(rowArray[0])
    item.nama_pegawai = rowArray[1] || '-'
    item.n = parseNumVal(rowArray[2], 12)
    item.n_1 = parseNumVal(rowArray[3], 0)
    item.n_2 = parseNumVal(rowArray[4], 0)
    item.kuota_besar = parseNumVal(rowArray[5], 90)
    item.kuota_sakit = parseNumVal(rowArray[6], 14)
    item.kuota_melahirkan = parseNumVal(rowArray[7], 90)
    item.kuota_penting = parseNumVal(rowArray[8], 30)
    item.kuota_cltn = parseNumVal(rowArray[9], 1096)
    item.diambil_n = parseNumVal(rowArray[10], 0)
    item.diambil_n_1 = parseNumVal(rowArray[11], 0)
    item.diambil_n_2 = parseNumVal(rowArray[12], 0)
    item.diambil_besar = parseNumVal(rowArray[13], 0)
    item.diambil_sakit = parseNumVal(rowArray[14], 0)
    item.diambil_melahirkan = parseNumVal(rowArray[15], 0)
    item.diambil_penting = parseNumVal(rowArray[16], 0)
    item.diambil_cltn = parseNumVal(rowArray[17], 0)
    item.updated_at = new Date().toISOString()
  } else if (sheetName === 'Master_Libur') {
    item.tanggal_libur = rowArray[0]
    item.keterangan = rowArray[1]
  } else if (sheetName === 'Petugas_Cuti') {
    item.nip = cleanNip(rowArray[0])
    item.nama_pegawai = rowArray[1]
    item.jabatan = rowArray[2]
  } else if (['Atasan_PNS', 'Atasan_PPPK', 'Pemberi_Cuti'].includes(sheetName)) {
    item.nama_pegawai = rowArray[0]
    item.nip = cleanNip(rowArray[1])
  } else if (sheetName === 'Penerima_Notif') {
    const notifs = await getPenerimaNotifikasi()
    const existing = (isEdit && rowIndex >= 0 && notifs[rowIndex]) ? notifs[rowIndex] : null

    let idVal = Date.now()
    if (rowArray[0] && !isNaN(Number(rowArray[0])) && Number(rowArray[0]) > 0) {
      idVal = Number(rowArray[0])
    } else if (existing?.id) {
      idVal = existing.id
    }

    item.id = idVal
    item.nip = cleanNip(rowArray[1] || '')
    item.nama = (rowArray[2] || '').trim() || (existing?.nama || 'Pejabat')
    item.jabatan = (rowArray[3] || '').trim() || (existing?.jabatan || 'Verifikator')
    item.no_hp = (rowArray[4] || '').toString().trim()
    const rawStatus = String(rowArray[5] || '').toLowerCase().trim()
    item.is_active = rawStatus !== 'nonaktif' && rawStatus !== 'false' && rawStatus !== '0'
    const rawTipe = (rowArray[6] || 'semua').toLowerCase().trim()
    item.tipe_notif = ['pns', 'pppk'].includes(rawTipe) ? rawTipe : 'semua'
    item.keterangan = (rowArray[7] || '').trim() || '-'
    return await savePenerimaNotifikasi(item)
  }

  if (isSupabaseConfigured()) {
    try {
      let sbRes
      if (sheetName === 'Users') {
        if (!item.password) delete item.password
        sbRes = await supabase.from(tableName).upsert(item, { onConflict: 'username' })
      } else if (['Pegawai', 'Masa_Kerja', 'Master_Cuti'].includes(sheetName)) {
        sbRes = await supabase.from(tableName).upsert(item, { onConflict: 'nip' })
      } else if (sheetName === 'Master_Libur') {
        sbRes = await supabase.from(tableName).upsert(item, { onConflict: 'tanggal_libur' })
      } else {
        sbRes = await supabase.from(tableName).insert([item])
      }

      if (sbRes?.error) {
        throw sbRes.error
      }

      // Update juga local storage cache agar sinkron
      const list = getLocal(tableName, [])
      const existIdx = list.findIndex(r => (item.nip && cleanNip(r.nip) === item.nip) || (item.username && cleanNip(r.username) === item.username))
      if (existIdx >= 0) list[existIdx] = { ...list[existIdx], ...item }
      else list.push(item)
      setLocal(tableName, list)

      return { success: true, message: 'Data berhasil disimpan ke Supabase Cloud!' }
    } catch (err) {
      console.error('saveCrudData Supabase error:', err)
      return { success: false, message: `Gagal menyimpan: ${err.message || 'Error Supabase'}` }
    }
  }

  // Local storage save
  const list = getLocal(tableName, [])
  if (isEdit && rowIndex < list.length) {
    list[rowIndex] = { ...list[rowIndex], ...item }
  } else {
    list.push(item)
  }
  setLocal(tableName, list)
  return { success: true, message: 'Data berhasil disimpan!' }
}

export async function deleteCrudData(sheetName, rowIndex, targetIdentifier = null) {
  if (sheetName === 'Penerima_Notif') {
    const notifs = await getPenerimaNotifikasi()
    let found = null
    if (targetIdentifier !== null && targetIdentifier !== undefined && String(targetIdentifier).trim() !== '') {
      found = notifs.find(n => String(n.id) === String(targetIdentifier) || String(n.nip) === String(targetIdentifier))
    }
    if (!found && rowIndex !== undefined && rowIndex !== null && rowIndex >= 0 && rowIndex < notifs.length) {
      found = notifs[rowIndex]
    }
    if (found) {
      return await deletePenerimaNotifikasi(found.id)
    }
    return { success: false, message: 'Data penerima notifikasi tidak ditemukan.' }
  }

  const tableName = SHEET_TO_TABLE_MAP[sheetName] || sheetName.toLowerCase()

  if (isSupabaseConfigured()) {
    try {
      const { data: rawSbData, error } = await supabase.from(tableName).select('*')
      if (error) throw error
      const data = sheetName === 'Users'
        ? (rawSbData || []).filter(r => r.role !== 'config' && !String(r.username || '').startsWith('__cfg_'))
        : (rawSbData || [])
      if (data && rowIndex < data.length) {
        const row = data[rowIndex]
        if (row.id) {
          await supabase.from(tableName).delete().eq('id', row.id)
        } else if (row.nip) {
          await supabase.from(tableName).delete().eq('nip', row.nip)
        } else if (row.username) {
          await supabase.from(tableName).delete().eq('username', row.username)
        } else if (row.tanggal_libur) {
          await supabase.from(tableName).delete().eq('tanggal_libur', row.tanggal_libur)
        }
        // Update local storage cache juga agar sinkron
        const localList = getLocal(tableName, [])
        if (rowIndex >= 0 && rowIndex < localList.length) {
          localList.splice(rowIndex, 1)
          setLocal(tableName, localList)
        }
        return { success: true, message: 'Data berhasil dihapus dari Supabase!' }
      }
    } catch (err) {
      console.warn(`Supabase delete error on ${tableName}, trying local fallback:`, err.message)
    }
  }

  const list = getLocal(tableName, [])
  if (rowIndex >= 0 && rowIndex < list.length) {
    list.splice(rowIndex, 1)
    setLocal(tableName, list)
    return { success: true, message: 'Data berhasil dihapus!' }
  }
  return { success: false, message: 'Baris data tidak ditemukan.' }
}

// ============================================================================
// MODUL REKAPITULASI CUTI BULANAN, TAHUNAN & SISA CUTI AKHIR DESEMBER
// ============================================================================

const NAMA_BULAN_INDONESIA = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
]

/**
 * Mengambil rekapitulasi cuti per bulan dan per tahun
 */
export async function getRekapitulasiCutiBulananDanTahunan({
  tahun = 2026,
  bulan = 'all',
  jenisCuti = 'all',
  statusApproval = 'Disetujui'
} = {}) {
  const targetTahun = parseInt(tahun, 10) || new Date().getFullYear()
  const targetBulan = bulan !== 'all' ? parseInt(bulan, 10) : 'all'

  let listPegawai = []
  let listPengajuan = []

  if (isSupabaseConfigured()) {
    try {
      const { data: pegData } = await supabase
        .from('pegawai')
        .select('*')
        .order('nama_pegawai', { ascending: true })
      if (pegData) listPegawai = pegData

      const { data: cutiData } = await supabase
        .from('pengajuan_cuti')
        .select('*')
        .order('tanggal_pengajuan', { ascending: false })
      if (cutiData) listPengajuan = cutiData
    } catch (e) {
      console.error('Error Supabase Rekap Cuti:', e)
    }
  }

  // Fallback ke Local Storage jika data kosong
  if (listPegawai.length === 0) {
    listPegawai = getLocal('pegawai', INITIAL_PEGAWAI)
  }
  if (listPengajuan.length === 0) {
    listPengajuan = getLocal('pengajuan_cuti', INITIAL_PENGAJUAN)
  }

  // Petakan pegawai
  const mapPegawai = {}
  listPegawai.forEach(p => {
    mapPegawai[cleanNip(p.nip)] = p
  })

  // Normalisasi data cuti
  const cutiNormalized = listPengajuan.map(c => {
    const tglMulai = c.mulai || ''
    const yearMulai = tglMulai ? parseInt(tglMulai.substring(0, 4), 10) : null
    const monthMulai = tglMulai ? parseInt(tglMulai.substring(5, 7), 10) : null
    const peg = mapPegawai[cleanNip(c.nip)]

    return {
      id: c.id_cuti,
      tanggalPengajuan: formatStrDate(c.tanggal_pengajuan),
      nip: cleanNip(c.nip),
      nama: peg?.nama_pegawai || `Pegawai (${c.nip})`,
      jabatan: peg?.jabatan || '-',
      golongan: peg?.golongan || '-',
      jenisKepegawaian: peg?.jenis_kepegawaian || 'PNS',
      mulai: c.mulai,
      sampai: c.sampai,
      lama: parseInt(c.lama_cuti, 10) || 0,
      jenis: c.jenis_cuti || 'Tahunan',
      alasan: c.alasan || '-',
      status: c.status_approval || 'Menunggu',
      noSurat: c.no_surat || '-',
      tahun: yearMulai,
      bulan: monthMulai
    }
  })

  // Filter data sesuai parameter
  const filteredCuti = cutiNormalized.filter(c => {
    if (c.tahun !== targetTahun) return false
    if (statusApproval !== 'all' && c.status.toLowerCase() !== statusApproval.toLowerCase()) return false
    if (targetBulan !== 'all' && c.bulan !== targetBulan) return false
    if (jenisCuti !== 'all' && c.jenis.toLowerCase() !== jenisCuti.toLowerCase()) return false
    return true
  })

  // Hitung Matriks 12 Bulan per Pegawai
  const matriksPegawai = listPegawai.map(p => {
    const cNip = cleanNip(p.nip)
    const months = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    const rincianJenis = { Tahunan: 0, Sakit: 0, AlasanPenting: 0, Melahirkan: 0, Besar: 0, CLTN: 0 }

    const pegCuti = filteredCuti.filter(c => c.nip === cNip)

    pegCuti.forEach(c => {
      if (c.bulan >= 1 && c.bulan <= 12) {
        months[c.bulan - 1] += c.lama
      }
      const jLower = (c.jenis || '').toLowerCase()
      if (jLower.includes('tahunan')) rincianJenis.Tahunan += c.lama
      else if (jLower.includes('sakit')) rincianJenis.Sakit += c.lama
      else if (jLower.includes('penting')) rincianJenis.AlasanPenting += c.lama
      else if (jLower.includes('lahir')) rincianJenis.Melahirkan += c.lama
      else if (jLower.includes('besar')) rincianJenis.Besar += c.lama
      else if (jLower.includes('tanggung') || jLower.includes('cltn')) rincianJenis.CLTN += c.lama
    })

    const totalHari = months.reduce((a, b) => a + b, 0)

    return {
      nip: cNip,
      nama: p.nama_pegawai,
      jabatan: p.jabatan || '-',
      golongan: p.golongan || '-',
      jenisKepegawaian: p.jenis_kepegawaian || 'PNS',
      status: p.status || 'Aktif',
      months,
      totalHari,
      totalPengajuan: pegCuti.length,
      rincianJenis
    }
  })

  // Distribusi 12 Bulan
  const distribusiBulan = NAMA_BULAN_INDONESIA.map((nama, idx) => {
    const blnIdx = idx + 1
    const items = filteredCuti.filter(c => c.bulan === blnIdx)
    const totalHariBln = items.reduce((a, c) => a + c.lama, 0)
    return {
      bulanIndex: blnIdx,
      nama,
      totalHari: totalHariBln,
      totalPengajuan: items.length
    }
  })

  // Distribusi Jenis Cuti
  const jenisList = ['Tahunan', 'Sakit', 'Alasan Penting', 'Melahirkan', 'Besar', 'Diluar Tanggungan']
  const distribusiJenis = jenisList.map(j => {
    const jLower = j.toLowerCase()
    const items = filteredCuti.filter(c => c.jenis.toLowerCase().includes(jLower.replace('diluar tanggungan', 'tanggungan')))
    return {
      jenis: j,
      totalHari: items.reduce((a, c) => a + c.lama, 0),
      totalPengajuan: items.length
    }
  })

  const totalHariSemua = filteredCuti.reduce((a, c) => a + c.lama, 0)
  const pegawaiCutiSet = new Set(filteredCuti.map(c => c.nip))

  // Cari bulan terpadat
  let bulanTerbanyak = '-'
  let maxHariBulan = 0
  distribusiBulan.forEach(b => {
    if (b.totalHari > maxHariBulan) {
      maxHariBulan = b.totalHari
      bulanTerbanyak = `${b.nama} (${b.totalHari} hari)`
    }
  })

  return {
    success: true,
    tahun: targetTahun,
    bulan: targetBulan,
    totalPegawai: listPegawai.length,
    totalPegawaiCuti: pegawaiCutiSet.size,
    totalPengajuan: filteredCuti.length,
    totalHari: totalHariSemua,
    rataRataHari: pegawaiCutiSet.size > 0 ? (totalHariSemua / pegawaiCutiSet.size).toFixed(1) : '0',
    bulanTerbanyak,
    distribusiBulan,
    distribusiJenis,
    matriksPegawai,
    daftarDetail: filteredCuti
  }
}

/**
 * Mengambil rekapitulasi sisa cuti seluruh pegawai per akhir Desember tahun berjalan
 * Sesuai Peraturan BKN No. 24/2017 & Surat Edaran Mahkamah Agung RI
 */
export async function getRekapitulasiSisaCutiDesember({ tahun = 2026 } = {}) {
  const targetTahun = parseInt(tahun, 10) || new Date().getFullYear()

  let listPegawai = []
  let listMasterCuti = []
  let listMasaKerja = []

  if (isSupabaseConfigured()) {
    try {
      const { data: pegData } = await supabase.from('pegawai').select('*').order('nama_pegawai', { ascending: true })
      if (pegData) listPegawai = pegData

      const { data: cutiData } = await supabase.from('master_cuti').select('*')
      if (cutiData) listMasterCuti = cutiData

      const { data: mkData } = await supabase.from('masa_kerja').select('*')
      if (mkData) listMasaKerja = mkData
    } catch (e) {
      console.error('Error Supabase Rekap Sisa Cuti:', e)
    }
  }

  // Fallback Local Storage
  if (listPegawai.length === 0) listPegawai = getLocal('pegawai', INITIAL_PEGAWAI)
  if (listMasterCuti.length === 0) listMasterCuti = getLocal('master_cuti', INITIAL_MASTER_CUTI)
  if (listMasaKerja.length === 0) listMasaKerja = getLocal('masa_kerja', INITIAL_MASA_KERJA)

  const mapMasterCuti = {}
  listMasterCuti.forEach(c => {
    mapMasterCuti[cleanNip(c.nip)] = c
  })

  const mapMasaKerja = {}
  listMasaKerja.forEach(m => {
    mapMasaKerja[cleanNip(m.nip)] = m
  })

  const rekapData = listPegawai.map((p, idx) => {
    const cNip = cleanNip(p.nip)
    const mc = mapMasterCuti[cNip] || {}
    const mk = mapMasaKerja[cNip] || {}
    const isPPPK = (p.jenis_kepegawaian || '').toUpperCase() === 'PPPK'

    // Hak Awal
    const hakN = Number(mc.n ?? 12)
    const hakN1 = isPPPK ? 0 : Number(mc.n_1 ?? 0)
    const hakN2 = isPPPK ? 0 : Number(mc.n_2 ?? 0)
    const totalHakAwal = hakN2 + hakN1 + hakN

    // Diambil
    const diambilN = Number(mc.diambil_n ?? 0)
    const diambilN1 = isPPPK ? 0 : Number(mc.diambil_n_1 ?? 0)
    const diambilN2 = isPPPK ? 0 : Number(mc.diambil_n_2 ?? 0)
    const totalTahunanDiambil = diambilN2 + diambilN1 + diambilN

    // Sisa per 31 Desember
    const sisaN2 = Math.max(0, hakN2 - diambilN2) // HANGUS per 31 Des
    const sisaN1 = Math.max(0, hakN1 - diambilN1) // Dibawa ke N-2 thn depan (maks 6 hari sesuai BKN)
    const sisaN = Math.max(0, hakN - diambilN)    // Dibawa ke N-1 thn depan (100% untuk PNS)

    // Ketentuan PP No. 49 Tahun 2018 (PPPK) & BKN No. 24 Tahun 2017 (PNS):
    // Cuti tahunan PPPK tidak dapat diakumulasikan ke tahun berikutnya (hangus per 31 Des)
    const bawaKeN2Depan = isPPPK ? 0 : Math.min(6, sisaN1)
    const hangusN1 = isPPPK ? 0 : Math.max(0, sisaN1 - 6)
    const bawaKeN1Depan = isPPPK ? 0 : sisaN

    const cutiHangus = isPPPK ? sisaN : (sisaN2 + hangusN1)
    const totalSisaDesember = sisaN2 + sisaN1 + sisaN
    const sisaBisaDibawa = bawaKeN1Depan + bawaKeN2Depan

    // Proyeksi Hak Cuti Tahun Baru (tahun + 1)
    const hakBaruN = 12
    const totalHakProyeksi = hakBaruN + bawaKeN1Depan + bawaKeN2Depan

    // Sisa Cuti Non Tahunan (PPPK hanya Cuti Sakit & Cuti Melahirkan)
    const kuotaSakit = Number(mc.kuota_sakit ?? 14)
    const diambilSakit = Number(mc.diambil_sakit ?? 0)
    const sisaSakit = Math.max(0, kuotaSakit - diambilSakit)

    const kuotaPenting = isPPPK ? 0 : Number(mc.kuota_penting ?? 30)
    const diambilPenting = isPPPK ? 0 : Number(mc.diambil_penting ?? 0)
    const sisaPenting = Math.max(0, kuotaPenting - diambilPenting)

    const kuotaBesar = isPPPK ? 0 : Number(mc.kuota_besar ?? 90)
    const diambilBesar = isPPPK ? 0 : Number(mc.diambil_besar ?? 0)
    const sisaBesar = Math.max(0, kuotaBesar - diambilBesar)

    const kuotaMelahirkan = Number(mc.kuota_melahirkan ?? 90)
    const diambilMelahirkan = Number(mc.diambil_melahirkan ?? 0)
    const sisaMelahirkan = Math.max(0, kuotaMelahirkan - diambilMelahirkan)

    const kuotaCLTN = isPPPK ? 0 : Number(mc.kuota_cltn ?? 1096)
    const diambilCLTN = isPPPK ? 0 : Number(mc.diambil_cltn ?? 0)
    const sisaCLTN = Math.max(0, kuotaCLTN - diambilCLTN)

    // Status & Catatan Kepegawaian
    let statusKategori = 'aman'
    let catatan = ''

    if (isPPPK) {
      if (sisaN > 0) {
        statusKategori = 'hangus'
        catatan = `⚠️ PPPK: Sisa ${sisaN} hari cuti tahunan hangus (tidak dapat diakumulasikan, PP 49/2018)`
      } else {
        statusKategori = 'habis'
        catatan = '✅ PPPK: Kuota cuti tahunan telah dimanfaatkan secara penuh'
      }
    } else if (cutiHangus > 0) {
      statusKategori = 'hangus'
      catatan = `⚠️ ${cutiHangus} hari hak cuti lampau hangus per 31 Des`
    } else if (totalTahunanDiambil === 0) {
      statusKategori = 'nol_cuti'
      catatan = 'ℹ️ Belum mengambil cuti tahunan sama sekali'
    } else if (totalSisaDesember === 0) {
      statusKategori = 'habis'
      catatan = '✅ Kuota cuti tahunan telah habis terpakai'
    } else {
      statusKategori = 'aman'
      catatan = `✅ Sisa ${sisaBisaDibawa} hari dialihkan ke tahun ${targetTahun + 1}`
    }

    return {
      no: idx + 1,
      nip: cNip,
      nama: p.nama_pegawai,
      jabatan: p.jabatan || '-',
      golongan: p.golongan || '-',
      unitKerja: p.unit_kerja || 'Pengadilan Agama Lumajang',
      jenisKepegawaian: p.jenis_kepegawaian || 'PNS',
      statusPegawai: p.status || 'Aktif',
      masaKerjaTahun: mk.masa_kerja_tahun || 0,
      masaKerjaBulan: mk.masa_kerja_bulan || 0,
      // Hak Awal
      hakN2,
      hakN1,
      hakN,
      totalHakAwal,
      // Diambil
      diambilN2,
      diambilN1,
      diambilN,
      totalTahunanDiambil,
      // Sisa 31 Des
      sisaN2,
      sisaN1,
      sisaN,
      totalSisaDesember,
      cutiHangus,
      sisaBisaDibawa,
      // Proyeksi
      proyeksiTahunDepan: {
        tahun: targetTahun + 1,
        hakBaruN,
        carryN1: bawaKeN1Depan,
        carryN2: bawaKeN2Depan,
        totalHakProyeksi
      },
      // Cuti Lainnya
      sisaSakit,
      sisaPenting,
      sisaBesar,
      sisaMelahirkan,
      sisaCLTN,
      // Status
      statusKategori,
      catatan
    }
  })

  const totalHakSemua = rekapData.reduce((a, b) => a + b.totalHakAwal, 0)
  const totalDiambilSemua = rekapData.reduce((a, b) => a + b.totalTahunanDiambil, 0)
  const totalSisaSemua = rekapData.reduce((a, b) => a + b.totalSisaDesember, 0)
  const totalHangusSemua = rekapData.reduce((a, b) => a + b.cutiHangus, 0)
  const totalDibawaSemua = rekapData.reduce((a, b) => a + b.sisaBisaDibawa, 0)
  const totalProyeksiSemua = rekapData.reduce((a, b) => a + b.proyeksiTahunDepan.totalHakProyeksi, 0)
  const pegawaiDenganCutiHangus = rekapData.filter(d => d.cutiHangus > 0)
  const pegawaiNolCuti = rekapData.filter(d => d.totalTahunanDiambil === 0)

  return {
    success: true,
    tahun: targetTahun,
    tanggalAcuan: `31 Desember ${targetTahun}`,
    totalPegawai: rekapData.length,
    totalHakSemua,
    totalDiambilSemua,
    totalSisaSemua,
    totalHangusSemua,
    totalDibawaSemua,
    totalProyeksiSemua,
    pegawaiDenganCutiHangusCount: pegawaiDenganCutiHangus.length,
    pegawaiNolCutiCount: pegawaiNolCuti.length,
    data: rekapData
  }
}

// ============================================================================
// SINKRONISASI DATABASE DARI GOOGLE SPREADSHEETS KE SUPABASE
// ============================================================================
const SPREADSHEET_ID = '1kHU6IrXLAsd1nrfObgtaubBy2lrioM4hChhS1GOFlHc'

function parseCSV(text) {
  const lines = text.trim().split(/\r?\n/)
  const result = []
  for (const line of lines) {
    const row = []
    let insideQuote = false
    let entry = ''
    for (let i = 0; i < line.length; i++) {
      const char = line[i]
      if (char === '"') {
        if (insideQuote && line[i + 1] === '"') {
          entry += '"'
          i++
        } else {
          insideQuote = !insideQuote
        }
      } else if (char === ',' && !insideQuote) {
        row.push(entry)
        entry = ''
      } else {
        entry += char
      }
    }
    row.push(entry)
    result.push(row)
  }
  return result
}

export async function syncMasterCutiFromSpreadsheet() {
  const url = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?tqx=out:csv&sheet=Master_Cuti`
  try {
    const res = await fetch(url)
    if (!res.ok) throw new Error('Gagal menghubungi Google Spreadsheet sheet Master_Cuti.')
    const csvText = await res.text()
    if (!csvText || csvText.includes('<!DOCTYPE html>')) {
      throw new Error('Sheet Master_Cuti tidak ditemukan di Spreadsheet.')
    }

    const rows = parseCSV(csvText)
    if (rows.length < 2) return { success: true, count: 0, message: 'Sheet Master_Cuti kosong.' }

    const parseNum = (v, def = 0) => {
      if (v === undefined || v === null || String(v).trim() === '') return def
      const n = parseInt(String(v).trim(), 10)
      return isNaN(n) ? def : n
    }

    const mapped = []
    for (let i = 1; i < rows.length; i++) {
      const r = rows[i]
      const nip = cleanNip(r[0])
      if (!nip || nip.length < 5) continue

      // Cek apakah pegawai PPPK (NIP digit ke 13-14 adalah 21)
      const isPPPK = nip.length >= 14 && nip.substring(12, 14) === '21'

      mapped.push({
        nip: nip,
        nama_pegawai: r[1] || '',
        n: parseNum(r[2], 12),
        n_1: isPPPK ? 0 : parseNum(r[3], 0),
        n_2: isPPPK ? 0 : parseNum(r[4], 0),
        kuota_besar: isPPPK ? 0 : parseNum(r[5], 90),
        kuota_sakit: parseNum(r[6], 14),
        kuota_melahirkan: parseNum(r[7], 90),
        kuota_penting: isPPPK ? 0 : parseNum(r[8], 30),
        kuota_cltn: isPPPK ? 0 : parseNum(r[9], 1096),
        diambil_n: parseNum(r[10], 0),
        diambil_n_1: isPPPK ? 0 : parseNum(r[11], 0),
        diambil_n_2: isPPPK ? 0 : parseNum(r[12], 0),
        diambil_besar: isPPPK ? 0 : parseNum(r[13], 0),
        diambil_sakit: parseNum(r[14], 0),
        diambil_melahirkan: parseNum(r[15], 0),
        diambil_penting: isPPPK ? 0 : parseNum(r[16], 0),
        diambil_cltn: isPPPK ? 0 : parseNum(r[17], 0),
        updated_at: new Date().toISOString()
      })
    }

    if (isSupabaseConfigured()) {
      const { error } = await supabase.from('master_cuti').upsert(mapped, { onConflict: 'nip' })
      if (error) throw error
    }

    // Selalu perbarui cache local storage
    const existing = getLocal('master_cuti', [])
    const mapExisting = new Map(existing.map(e => [cleanNip(e.nip), e]))
    mapped.forEach(m => mapExisting.set(cleanNip(m.nip), m))
    setLocal('master_cuti', Array.from(mapExisting.values()))

    return {
      success: true,
      count: mapped.length,
      message: `${mapped.length} data kuota cuti berhasil disinkronkan.`
    }
  } catch (err) {
    console.error('syncMasterCuti error:', err)
    return { success: false, message: `Gagal sinkron Master_Cuti: ${err.message}` }
  }
}

export async function syncPengajuanFromSpreadsheet() {
  const url = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?tqx=out:csv&sheet=Pengajuan_Cuti`

  try {
    const res = await fetch(url)
    if (!res.ok) {
      return { success: false, message: 'Gagal menghubungi Google Spreadsheet.' }
    }
    const csvText = await res.text()
    if (!csvText || csvText.includes('<!DOCTYPE html>')) {
      return { success: false, message: 'Sheet Pengajuan_Cuti tidak ditemukan di Spreadsheet.' }
    }

    const lines = csvText.trim().split(/\r?\n/)
    if (lines.length < 2) {
      return { success: true, count: 0, message: 'Tidak ada baris data dalam sheet Pengajuan_Cuti.' }
    }

    const rows = parseCSV(csvText)
    const headers = rows[0].map(h => h.trim())
    const cleanDate = (str) => {
      if (!str) return null
      const s = str.trim()
      if (s === '' || s.toLowerCase() === 'null') return null
      if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s
      const m = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/)
      if (m) {
        return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`
      }
      return null
    }

    const mapped = []
    for (let i = 1; i < rows.length; i++) {
      const r = rows[i]
      const raw = {}
      headers.forEach((h, idx) => { raw[h] = r[idx] !== undefined ? r[idx].trim() : '' })
      const idCuti = raw['ID_Cuti'] || raw['id_cuti']
      if (!idCuti) continue

      mapped.push({
        id_cuti: idCuti,
        tanggal_pengajuan: cleanDate(raw['Tanggal_Pengajuan']) || new Date().toISOString().split('T')[0],
        nip: (raw['NIP'] || '').replace(/\D/g, ''),
        mulai: cleanDate(raw['Mulai']),
        sampai: cleanDate(raw['Sampai']),
        lama_cuti: parseInt(raw['Lama_Cuti'] || '1', 10) || 1,
        jenis_cuti: raw['Jenis_Cuti'] || 'Tahunan',
        alasan: raw['Alasan'] || '-',
        alamat_cuti: raw['Alamat_Cuti'] || '-',
        formulir: raw['Formulir'] || 'PNS',
        lampiran_file: raw['Lampiran_File'] || '',
        status_approval: raw['Status_Approval'] || 'Disetujui',
        tgl_approval: cleanDate(raw['Tgl_Approval']),
        catatan_approval: raw['Catatan_Approval'] || '',
        no_hp: raw['No_HP'] || '',
        nama_atasan: raw['Nama_Atasan'] || '',
        nip_atasan: (raw['NIP_Atasan'] || '').replace(/\D/g, ''),
        tanggal_disetujui_atasan: cleanDate(raw['Tanggal_Disetujui_Atasan']),
        nama_pemberi_cuti: raw['Nama_Pemberi_Cuti'] || '',
        nip_pemberi_cuti: (raw['NIP_Pemberi_Cuti'] || '').replace(/\D/g, ''),
        tanggal_disetujui_pemberi_cuti: cleanDate(raw['Tanggal_Disetujui_Pemberi_Cuti']),
        no_surat: raw['No_Surat'] || ''
      })
    }

    if (isSupabaseConfigured()) {
      let successCount = 0
      for (const item of mapped) {
        const { error } = await supabase
          .from('pengajuan_cuti')
          .upsert(item, { onConflict: 'id_cuti' })
        if (!error) successCount++
      }
      return {
        success: true,
        count: successCount,
        message: `${successCount} data pengajuan cuti berhasil disinkronkan ke Supabase Cloud!`
      }
    } else {
      const existing = getLocal('pengajuan_cuti', [])
      const mapExisting = new Map(existing.map(e => [e.id_cuti, e]))
      mapped.forEach(m => mapExisting.set(m.id_cuti, m))
      setLocal('pengajuan_cuti', Array.from(mapExisting.values()))
      return {
        success: true,
        count: mapped.length,
        message: `${mapped.length} data pengajuan cuti berhasil disinkronkan ke Local Database.`
      }
    }
  } catch (err) {
    return { success: false, message: `Gagal sinkronisasi data pengajuan: ${err.message}` }
  }
}

export async function syncDatabaseFromSpreadsheet() {
  const masterRes = await syncMasterCutiFromSpreadsheet()
  const pengajuanRes = await syncPengajuanFromSpreadsheet()

  const msgs = []
  if (masterRes.success) msgs.push(`✅ ${masterRes.count} Kuota Cuti diperbarui`)
  else msgs.push(`⚠️ Kuota Cuti: ${masterRes.message}`)

  if (pengajuanRes.success) msgs.push(`✅ ${pengajuanRes.count} Pengajuan Cuti diperbarui`)
  else msgs.push(`⚠️ Pengajuan Cuti: ${pengajuanRes.message}`)

  return {
    success: masterRes.success || pengajuanRes.success,
    message: msgs.join('\n')
  }
}

// ============================================================================
// MODUL KENAIKAN GAJI BERKALA (KGB) PNS
// Dasar Hukum: PP No. 7 Tahun 1977 jo. PP No. 5 Tahun 2024
// Rumus: Kenaikan KGB setiap 2 tahun sekali dari tanggal KGB sebelumnya
// Format Database: Standar Indonesia DD-MM-YYYY
// ============================================================================

/**
 * Menghitung tanggal KGB berikutnya: tepat 2 tahun setelah tanggal KGB terakhir.
 * Menangani tahun kabisat (29 Feb -> 28 Feb pada tahun non-kabisat).
 * @param {string|Date} tglKgbTerakhir format 'DD-MM-YYYY' atau 'YYYY-MM-DD'
 * @returns {string|null} format 'DD-MM-YYYY'
 */
export function hitungKGBBerikutnya(tglKgbTerakhir) {
  if (!tglKgbTerakhir) return null
  const str = String(tglKgbTerakhir).trim()

  // 1. Format Indonesia DD-MM-YYYY (Contoh: 01-03-2026 -> 01-03-2028)
  const dmyMatch = str.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/)
  if (dmyMatch) {
    let day = parseInt(dmyMatch[1], 10)
    const month = parseInt(dmyMatch[2], 10)
    const year = parseInt(dmyMatch[3], 10)
    const nextYear = year + 2

    // Antisipasi lompatan tahun kabisat (29 Feb -> 28 Feb jika tahun berikutnya bukan tahun kabisat)
    if (day === 29 && month === 2) {
      const isLeap = (nextYear % 4 === 0 && nextYear % 100 !== 0) || (nextYear % 400 === 0)
      if (!isLeap) day = 28
    }

    const dd = String(day).padStart(2, '0')
    const mm = String(month).padStart(2, '0')
    return `${dd}-${mm}-${nextYear}`
  }

  // 2. Format ISO YYYY-MM-DD (Contoh: 2026-03-01 -> 01-03-2028)
  const ymdMatch = str.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/)
  if (ymdMatch) {
    const year = parseInt(ymdMatch[1], 10)
    const month = parseInt(ymdMatch[2], 10)
    let day = parseInt(ymdMatch[3], 10)
    const nextYear = year + 2

    if (day === 29 && month === 2) {
      const isLeap = (nextYear % 4 === 0 && nextYear % 100 !== 0) || (nextYear % 400 === 0)
      if (!isLeap) day = 28
    }

    const dd = String(day).padStart(2, '0')
    const mm = String(month).padStart(2, '0')
    return `${dd}-${mm}-${nextYear}`
  }

  // 3. Fallback jika objek Date
  const d = parseDate(tglKgbTerakhir)
  if (!d) return null

  const targetYear = d.getFullYear() + 2
  const month = d.getMonth()
  let day = d.getDate()
  if (day === 29 && month === 1) {
    const isLeap = (targetYear % 4 === 0 && targetYear % 100 !== 0) || (targetYear % 400 === 0)
    if (!isLeap) day = 28
  }

  const dd = String(day).padStart(2, '0')
  const mm = String(month + 1).padStart(2, '0')
  return `${dd}-${mm}-${targetYear}`
}

/**
 * Menghitung status jatuh tempo KGB berdasarkan tanggal KGB berikutnya.
 * @param {string} tglKgbBerikutnya format 'DD-MM-YYYY' atau 'YYYY-MM-DD'
 * @returns {object} status, label, sisaHari, sisaBulan, color, badgeClass
 */
export function hitungStatusKGB(tglKgbBerikutnya) {
  const target = parseDate(tglKgbBerikutnya)
  if (!target) {
    return {
      status: 'unknown',
      label: 'Belum Ada Data',
      sisaHari: 0,
      sisaBulan: 0,
      color: 'gray',
      badgeClass: 'bg-gray-100 text-gray-700 border-gray-200'
    }
  }

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  target.setHours(0, 0, 0, 0)

  const diffTime = target.getTime() - today.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  const diffMonths = Math.round(diffDays / 30)

  if (diffDays <= 0) {
    return {
      status: 'jatuh_tempo',
      label: 'Waktunya KGB (Jatuh Tempo)',
      sisaHari: diffDays,
      sisaBulan: diffMonths,
      color: 'red',
      badgeClass: 'bg-red-100 text-red-700 border-red-200'
    }
  } else if (diffDays <= 90) {
    return {
      status: 'segera',
      label: `Segera (${diffDays} hari lagi)`,
      sisaHari: diffDays,
      sisaBulan: diffMonths,
      color: 'amber',
      badgeClass: 'bg-amber-100 text-amber-700 border-amber-200'
    }
  } else {
    return {
      status: 'belum_waktunya',
      label: `Belum Waktunya (${diffDays} hari lagi)`,
      sisaHari: diffDays,
      sisaBulan: diffMonths,
      color: 'emerald',
      badgeClass: 'bg-emerald-100 text-emerald-700 border-emerald-200'
    }
  }
}

/**
 * Mengambil seluruh daftar KGB pegawai PNS.
 * Fallback otomatis ke localStorage jika tabel Supabase belum dibuat.
 */
export async function getDaftarKGB() {
  let list = []
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('master_kgb')
        .select('*')
        .order('nip', { ascending: true })

      if (!error && data && data.length > 0) {
        list = data
      } else {
        list = getLocal('master_kgb', INITIAL_MASTER_KGB)
      }
    } catch (e) {
      list = getLocal('master_kgb', INITIAL_MASTER_KGB)
    }
  } else {
    list = getLocal('master_kgb', INITIAL_MASTER_KGB)
  }

  return list.map(item => {
    const tglTerakhir = formatStrDate(item.tgl_kgb_terakhir)
    const nextDate = hitungKGBBerikutnya(tglTerakhir) || (item.tgl_kgb_berikutnya ? formatStrDate(item.tgl_kgb_berikutnya) : '-')
    const status = hitungStatusKGB(nextDate)
    return {
      ...item,
      tgl_kgb_terakhir: tglTerakhir,
      tgl_kgb_berikutnya: nextDate,
      status_kgb: status
    }
  })
}

/**
 * Mengambil data KGB satu pegawai berdasarkan NIP.
 * @param {string} nip
 */
export async function getKGBPegawai(nip) {
  if (!nip) return null
  const clean = cleanNip(nip)
  const all = await getDaftarKGB()
  return all.find(item => cleanNip(item.nip) === clean) || null
}

/**
 * Menyimpan / memperbarui data KGB pegawai.
 * @param {object} data
 */
export async function saveDataKGB(data) {
  const tglTerakhirIndo = formatStrDate(data.tgl_kgb_terakhir)
  const tglBerikutnyaIndo = data.tgl_kgb_berikutnya
    ? formatStrDate(data.tgl_kgb_berikutnya)
    : hitungKGBBerikutnya(tglTerakhirIndo)

  const item = {
    nip: cleanNip(data.nip),
    nama_pegawai: data.nama_pegawai || '',
    jabatan: data.jabatan || '',
    golongan: data.golongan || '-',
    tgl_kgb_terakhir: tglTerakhirIndo,
    tgl_kgb_berikutnya: tglBerikutnyaIndo,
    no_sk_terakhir: data.no_sk_terakhir || '-',
    keterangan: data.keterangan || 'KGB PNS berkala 2 tahun sekali',
    updated_at: new Date().toISOString()
  }

  let savedToSupabase = false
  if (isSupabaseConfigured()) {
    try {
      let res = await supabase.from('master_kgb').upsert(item, { onConflict: 'nip' })
      if (res.error && res.error.message && res.error.message.includes('tgl_kgb_berikutnya')) {
        // Jika kolom tgl_kgb_berikutnya belum ada di Supabase, fallback simpan tanpa kolom tsb
        const fallbackItem = { ...item }
        delete fallbackItem.tgl_kgb_berikutnya
        const res2 = await supabase.from('master_kgb').upsert(fallbackItem, { onConflict: 'nip' })
        if (!res2.error) savedToSupabase = true
      } else if (!res.error) {
        savedToSupabase = true
      }
    } catch (e) {
      console.warn('Supabase master_kgb save exception:', e)
    }
  }

  const list = getLocal('master_kgb', INITIAL_MASTER_KGB)
  const idx = list.findIndex(r => cleanNip(r.nip) === item.nip)
  if (idx >= 0) {
    list[idx] = { ...list[idx], ...item }
  } else {
    list.push(item)
  }
  setLocal('master_kgb', list)

  return {
    success: true,
    message: savedToSupabase
      ? 'Data KGB berhasil disimpan ke Supabase Cloud (format DD-MM-YYYY)!'
      : 'Data KGB berhasil disimpan ke database lokal!'
  }
}



