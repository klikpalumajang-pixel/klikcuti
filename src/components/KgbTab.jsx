import React, { useState, useEffect, useMemo } from 'react'
import { createPortal } from 'react-dom'
import {
  TrendingUp,
  Calendar,
  Clock,
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
  Search,
  Filter,
  Edit3,
  Printer,
  User,
  Award,
  ShieldCheck,
  FileText,
  RefreshCw,
  X,
  ChevronRight,
  Info,
  CalendarDays,
  Sparkles
} from 'lucide-react'
import Swal from 'sweetalert2'
import { getDaftarKGB, saveDataKGB, hitungKGBBerikutnya, hitungStatusKGB } from '../services/api'
import { formatStrDate, toInputDate } from '../lib/utils'

export default function KgbTab({ user, onNavigate }) {
  const isAdmin = user?.role === 'admin'
  const [dataKgb, setDataKgb] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('all') // 'all', 'jatuh_tempo', 'segera', 'belum_waktunya'
  const [selectedPegawai, setSelectedPegawai] = useState(null)
  
  // State Modal Edit
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editForm, setEditForm] = useState({
    nip: '',
    nama_pegawai: '',
    jabatan: '',
    golongan: '',
    tgl_kgb_terakhir: '',
    no_sk_terakhir: '',
    keterangan: ''
  })
  const [saving, setSaving] = useState(false)

  // Muat data KGB
  const loadData = async () => {
    setLoading(true)
    try {
      const list = await getDaftarKGB()
      setDataKgb(list)

      // Jika bukan admin, cari data pegawai login
      if (!isAdmin && user?.username) {
        const cleanUserNip = (user.username || '').replace(/\D/g, '')
        const myData = list.find((item) => (item.nip || '').replace(/\D/g, '') === cleanUserNip)
        setSelectedPegawai(myData || null)
      } else if (isAdmin && list.length > 0 && !selectedPegawai) {
        // Default preview pegawai pertama untuk admin jika ingin melihat kartu
        setSelectedPegawai(list[0])
      }
    } catch (err) {
      console.error('Error load KGB:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [user])

  // Identifikasi apakah user login adalah PPPK
  const isPPPK = useMemo(() => {
    if (isAdmin) return false
    if (user?.jenis_kepegawaian?.toUpperCase() === 'PPPK') return true
    if (selectedPegawai?.golongan && ['IX', 'V'].includes(selectedPegawai.golongan)) return true
    if (user?.role === 'pegawai') {
      const cleanUserNip = (user.username || '').replace(/\D/g, '')
      if (cleanUserNip.includes('202521')) return true
    }
    return false
  }, [user, isAdmin, selectedPegawai])

  // Data terfilter untuk Admin
  const filteredData = useMemo(() => {
    return dataKgb.filter((item) => {
      const matchesSearch =
        item.nama_pegawai?.toLowerCase().includes(search.toLowerCase()) ||
        item.nip?.includes(search) ||
        item.jabatan?.toLowerCase().includes(search.toLowerCase()) ||
        item.golongan?.toLowerCase().includes(search.toLowerCase())

      if (!matchesSearch) return false

      if (filterStatus === 'all') return true
      return item.status_kgb?.status === filterStatus
    })
  }, [dataKgb, search, filterStatus])

  // Statistik KPI untuk Admin
  const kpiStats = useMemo(() => {
    const totalPegawai = dataKgb.length
    const totalPNS = dataKgb.filter((i) => !['IX', 'V'].includes(i.golongan)).length
    const totalPPPK = dataKgb.filter((i) => ['IX', 'V'].includes(i.golongan)).length
    const jatuhTempo = dataKgb.filter((i) => i.status_kgb?.status === 'jatuh_tempo').length
    const segera = dataKgb.filter((i) => i.status_kgb?.status === 'segera').length
    const belumWaktunya = dataKgb.filter((i) => i.status_kgb?.status === 'belum_waktunya').length

    return { totalPegawai, totalPNS, totalPPPK, totalPNSCount: totalPNS, jatuhTempo, segera, belumWaktunya }
  }, [dataKgb])

  // Handler Buka Modal Edit
  const handleOpenEdit = (item) => {
    setEditForm({
      nip: item.nip,
      nama_pegawai: item.nama_pegawai,
      jabatan: item.jabatan,
      golongan: item.golongan || '-',
      tgl_kgb_terakhir: item.tgl_kgb_terakhir || '',
      no_sk_terakhir: item.no_sk_terakhir || '',
      keterangan: item.keterangan || 'KGB PNS 2 Tahun Sekali'
    })
    setIsEditModalOpen(true)
  }

  // Handler Simpan Data Edit
  const handleSaveEdit = async (e) => {
    e.preventDefault()
    if (!editForm.tgl_kgb_terakhir) {
      Swal.fire('Perhatian', 'Tanggal KGB terakhir wajib diisi!', 'warning')
      return
    }

    setSaving(true)
    try {
      const res = await saveDataKGB(editForm)
      if (res.success) {
        setIsEditModalOpen(false)
        Swal.fire({
          title: 'Berhasil!',
          text: res.message,
          icon: 'success',
          timer: 1800,
          showConfirmButton: false
        })
        await loadData()
      } else {
        Swal.fire('Gagal!', res.message || 'Terjadi kesalahan', 'error')
      }
    } catch (err) {
      Swal.fire('Error', err.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  // Handler Cetak / Print Rekap KGB
  const handlePrintSchedule = () => {
    window.print()
  }

  // Perhitungan persentase progres 2 tahun (24 bulan)
  const hitungProgress2Tahun = (tglTerakhir, tglBerikutnya) => {
    if (!tglTerakhir || !tglBerikutnya) return 0
    const start = new Date(tglTerakhir).getTime()
    const end = new Date(tglBerikutnya).getTime()
    const now = new Date().getTime()

    if (now >= end) return 100
    if (now <= start) return 0
    const total = end - start
    const current = now - start
    return Math.min(100, Math.max(0, Math.round((current / total) * 100)))
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-fade-in pb-12">
      {/* 1. Header Banner KGB */}
      <div className="bg-gradient-to-r from-[#1A3B2B] via-[#244f3b] to-[#1A3B2B] text-white p-5 sm:p-6 md:p-8 rounded-3xl shadow-xl relative overflow-hidden border border-green-800/60">
        <div className="absolute right-0 top-0 -mt-6 -mr-6 w-48 h-48 bg-white/5 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute left-1/3 bottom-0 -mb-10 w-40 h-40 bg-orange-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-orange-200 text-xs font-bold backdrop-blur-xs border border-white/15">
              <TrendingUp className="w-3.5 h-3.5 text-orange-400" />
              <span>Kenaikan Gaji Berkala (KGB)</span>
              <span className="bg-amber-400 text-stone-900 text-[10px] font-black px-1.5 py-0.2 rounded-full uppercase">
                PNS & PPPK
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-black tracking-tight text-white">
              Monitoring Kenaikan Gaji Berkala
            </h1>
            <p className="text-xs sm:text-sm text-green-100 max-w-2xl leading-relaxed">
              Berdasarkan <strong>PP No. 7 Tahun 1977 jo. PP No. 5 Tahun 2024 (PNS)</strong> dan{' '}
              <strong>PermenPAN-RB No. 7 Tahun 2023 (PPPK)</strong>: Kenaikan Gaji Berkala (KGB)
              diberikan kepada Pegawai ASN setiap <strong>2 (dua) tahun sekali</strong> dari tanggal KGB
              sebelumnya secara berkala dan terprogram.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto">
            <button
              type="button"
              onClick={loadData}
              disabled={loading}
              className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition flex items-center gap-2 border border-white/15 cursor-pointer active:scale-95"
              title="Segarkan Data"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Segarkan</span>
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={handlePrintSchedule}
                className="px-4 py-2.5 rounded-xl bg-[#B55A30] hover:bg-[#cf6a3b] text-white text-xs font-bold transition flex items-center gap-2 shadow-lg cursor-pointer active:scale-95"
              >
                <Printer className="w-4 h-4" />
                <span>Cetak Rekap KGB</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2. JIKA PEGAWAI BELUM TERDAFTAR DI DATABASE KGB */}
      {!isAdmin && !selectedPegawai && (
        <div className="bg-amber-50 border-2 border-amber-300 rounded-3xl p-6 sm:p-8 shadow-md space-y-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-md">
              <Award className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-200 text-amber-900 text-[11px] font-black uppercase tracking-wider">
                Informasi Kenaikan Gaji Berkala
              </div>
              <h2 className="text-lg sm:text-xl font-black text-amber-950">
                Data KGB Belum Terdaftar di Sistem
              </h2>
              <p className="text-xs sm:text-sm text-amber-900 leading-relaxed text-justify">
                Data Kenaikan Gaji Berkala (KGB) Anda belum tercatat pada basis data sistem atau sedang dalam tahap sinkronisasi data kepegawaian. Silakan berkoordinasi dengan Pengelola Kepegawaian (Sub Bagian Kepegawaian, Organisasi, dan Tata Laksana) Pengadilan Agama Lumajang.
              </p>
            </div>
          </div>

          <div className="bg-white/80 rounded-2xl p-4 border border-amber-200 text-xs text-amber-800 flex items-center justify-between flex-wrap gap-2">
            <span>Periksa kuota hak cuti dan biodata profil kepegawaian Anda:</span>
            <button
              type="button"
              onClick={() => onNavigate('kuota')}
              className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-xl font-bold transition shadow-xs cursor-pointer text-xs"
            >
              Lihat Kuota Cuti & Profil
            </button>
          </div>
        </div>
      )}

      {/* 3. TAMPILAN PEGAWAI (Personal KGB Card untuk PNS & PPPK) */}
      {!isAdmin && selectedPegawai && (
        <div className="bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden space-y-6 p-6 sm:p-8">
          {/* Header Kartu */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-5">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
                Kartu Status Kenaikan Gaji Berkala ({isPPPK ? 'PPPK' : 'PNS'})
              </span>
              <div className="flex items-center gap-2 mt-1">
                <h2 className="text-xl sm:text-2xl font-black text-gray-800">
                  {selectedPegawai.nama_pegawai}
                </h2>
                <span
                  className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase border ${
                    isPPPK
                      ? 'bg-amber-100 text-amber-900 border-amber-300'
                      : 'bg-blue-100 text-blue-900 border-blue-300'
                  }`}
                >
                  {isPPPK ? 'PPPK' : 'PNS'}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-gray-500 font-mono mt-0.5">
                NIP. {selectedPegawai.nip} &bull; {selectedPegawai.jabatan} (Gol. {selectedPegawai.golongan || '-'})
              </p>
            </div>

            {/* Badge Status */}
            <div>
              <span
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-black uppercase tracking-wider border shadow-xs ${
                  selectedPegawai.status_kgb?.status === 'jatuh_tempo'
                    ? 'bg-red-50 text-red-700 border-red-300 animate-pulse'
                    : selectedPegawai.status_kgb?.status === 'segera'
                    ? 'bg-amber-50 text-amber-800 border-amber-300'
                    : 'bg-emerald-50 text-emerald-800 border-emerald-300'
                }`}
              >
                {selectedPegawai.status_kgb?.status === 'jatuh_tempo' ? (
                  <AlertCircle className="w-4 h-4 text-red-600" />
                ) : selectedPegawai.status_kgb?.status === 'segera' ? (
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                )}
                {selectedPegawai.status_kgb?.label}
              </span>
            </div>
          </div>

          {/* Banner Peringatan Status */}
          {selectedPegawai.status_kgb?.status === 'jatuh_tempo' && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-start gap-3 text-red-800 text-xs sm:text-sm">
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <strong className="font-bold">Waktunya Kenaikan Gaji Berkala (Jatuh Tempo)!</strong>
                <p className="text-red-700 mt-0.5">
                  Periode 2 tahun Anda telah tercapai. Silakan berkoordinasi dengan Sub Bagian Kepegawaian, Organisasi
                  dan Tata Laksana untuk pemrosesan usulan Surat Keputusan (SK) Kenaikan Gaji Berkala Anda.
                </p>
              </div>
            </div>
          )}

          {selectedPegawai.status_kgb?.status === 'segera' && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 text-amber-800 text-xs sm:text-sm">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong className="font-bold">Masa Persiapan Usulan KGB (Segera Diproses)</strong>
                <p className="text-amber-700 mt-0.5">
                  KGB Anda akan jatuh tempo dalam waktu kurang dari 3 bulan ({selectedPegawai.status_kgb?.sisaHari} hari lagi).
                  Bagian kepegawaian sedang atau akan segera menyiapkan kelengkapan berkas usulan KGB Anda.
                </p>
              </div>
            </div>
          )}

          {selectedPegawai.status_kgb?.status === 'belum_waktunya' && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-start gap-3 text-emerald-800 text-xs sm:text-sm">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <strong className="font-bold">Masa Kerja KGB Berjalan Normal</strong>
                <p className="text-emerald-700 mt-0.5">
                  KGB Anda berikutnya dijadwalkan pada {formatStrDate(selectedPegawai.tgl_kgb_berikutnya)} (sekitar{' '}
                  {selectedPegawai.status_kgb?.sisaHari} hari lagi).
                </p>
              </div>
            </div>
          )}

          {/* Visual Timeline 2 Tahun */}
          <div className="bg-gray-50 rounded-2xl p-5 border border-gray-200 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-gray-700">
              <span className="flex items-center gap-1.5 text-gray-600">
                <Calendar className="w-4 h-4 text-emerald-700" />
                KGB Terakhir: {formatStrDate(selectedPegawai.tgl_kgb_terakhir)}
              </span>
              <span className="flex items-center gap-1.5 text-[#B55A30]">
                <Clock className="w-4 h-4" />
                KGB Berikutnya (+2 Thn): {formatStrDate(selectedPegawai.tgl_kgb_berikutnya)}
              </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-gray-200 h-3 rounded-full overflow-hidden p-0.5 shadow-inner">
              <div
                className={`h-full rounded-full transition-all duration-1000 ${
                  selectedPegawai.status_kgb?.status === 'jatuh_tempo'
                    ? 'bg-red-500'
                    : selectedPegawai.status_kgb?.status === 'segera'
                    ? 'bg-amber-500'
                    : 'bg-emerald-600'
                }`}
                style={{
                  width: `${hitungProgress2Tahun(
                    selectedPegawai.tgl_kgb_terakhir,
                    selectedPegawai.tgl_kgb_berikutnya
                  )}%`
                }}
              />
            </div>

            <div className="flex justify-between items-center text-[11px] text-gray-500 font-medium">
              <span>Siklus 2 Tahun (24 Bulan)</span>
              <span>
                Progres Siklus:{' '}
                <strong className="font-bold text-gray-800">
                  {hitungProgress2Tahun(
                    selectedPegawai.tgl_kgb_terakhir,
                    selectedPegawai.tgl_kgb_berikutnya
                  )}
                  %
                </strong>
              </span>
            </div>
          </div>

          {/* 4 Kotak Detail KGB */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                TMT KGB Terakhir
              </span>
              <div className="text-base sm:text-lg font-black text-gray-800 mt-1">
                {formatStrDate(selectedPegawai.tgl_kgb_terakhir)}
              </div>
              <div className="text-[11px] text-gray-500 mt-1">KGB yang telah diterima</div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-orange-200 shadow-xs bg-orange-50/20">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#B55A30]">
                Jatuh Tempo Berikutnya (+2 Thn)
              </span>
              <div className="text-base sm:text-lg font-black text-[#B55A30] mt-1">
                {formatStrDate(selectedPegawai.tgl_kgb_berikutnya)}
              </div>
              <div className="text-[11px] text-gray-500 mt-1">Tepat 2 tahun dari KGB terakhir</div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                Sisa Waktu
              </span>
              <div className="text-base sm:text-lg font-black text-gray-800 mt-1">
                {selectedPegawai.status_kgb?.sisaHari <= 0 ? (
                  <span className="text-red-600 font-black">Sudah Jatuh Tempo</span>
                ) : (
                  <span>{selectedPegawai.status_kgb?.sisaHari} Hari</span>
                )}
              </div>
              <div className="text-[11px] text-gray-500 mt-1">
                {selectedPegawai.status_kgb?.sisaHari <= 0
                  ? `Terlewat ${Math.abs(selectedPegawai.status_kgb?.sisaHari)} hari`
                  : `Sekitar ${selectedPegawai.status_kgb?.sisaBulan} bulan ke depan`}
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                Nomor SK Terakhir
              </span>
              <div className="text-xs sm:text-sm font-black text-gray-800 mt-1 font-mono break-words">
                {selectedPegawai.no_sk_terakhir || '-'}
              </div>
              <div className="text-[11px] text-gray-500 mt-1">{selectedPegawai.keterangan || 'KGB PNS'}</div>
            </div>
          </div>
        </div>
      )}

      {/* 4. TAMPILAN PANEL ADMIN: KPI, TABEL MONITORING & PENGELOLAAN */}
      {isAdmin && (
        <div className="space-y-6">
          {/* A. 4 Kartu KPI Statistik KGB */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-xs border border-gray-200 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block">
                  Total Pegawai
                </span>
                <span className="text-2xl sm:text-3xl font-black text-gray-800 mt-1 block">
                  {kpiStats.totalPegawai}
                </span>
                <span className="text-[10px] text-gray-400 font-medium">
                  {kpiStats.totalPNS} PNS &bull; {kpiStats.totalPPPK} PPPK
                </span>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-800 flex items-center justify-center">
                <Award className="w-5 h-5" />
              </div>
            </div>

            <div
              onClick={() => setFilterStatus('jatuh_tempo')}
              className={`bg-white p-4 sm:p-5 rounded-2xl shadow-xs border cursor-pointer transition hover:border-red-400 flex items-center justify-between ${
                filterStatus === 'jatuh_tempo' ? 'ring-2 ring-red-500 bg-red-50/20' : 'border-gray-200'
              }`}
            >
              <div>
                <span className="text-[11px] font-bold text-red-600 uppercase tracking-wider block">
                  Jatuh Tempo
                </span>
                <span className="text-2xl sm:text-3xl font-black text-red-600 mt-1 block">
                  {kpiStats.jatuhTempo}
                </span>
                <span className="text-[10px] text-red-400 font-medium">Waktunya dibuatkan SK</span>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-red-100 text-red-700 flex items-center justify-center">
                <AlertCircle className="w-5 h-5" />
              </div>
            </div>

            <div
              onClick={() => setFilterStatus('segera')}
              className={`bg-white p-4 sm:p-5 rounded-2xl shadow-xs border cursor-pointer transition hover:border-amber-400 flex items-center justify-between ${
                filterStatus === 'segera' ? 'ring-2 ring-amber-500 bg-amber-50/20' : 'border-gray-200'
              }`}
            >
              <div>
                <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wider block">
                  Segera (&lt; 3 Bln)
                </span>
                <span className="text-2xl sm:text-3xl font-black text-amber-700 mt-1 block">
                  {kpiStats.segera}
                </span>
                <span className="text-[10px] text-amber-500 font-medium">Persiapan usulan KGB</span>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
            </div>

            <div
              onClick={() => setFilterStatus('belum_waktunya')}
              className={`bg-white p-4 sm:p-5 rounded-2xl shadow-xs border cursor-pointer transition hover:border-emerald-400 flex items-center justify-between ${
                filterStatus === 'belum_waktunya' ? 'ring-2 ring-emerald-500 bg-emerald-50/20' : 'border-gray-200'
              }`}
            >
              <div>
                <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider block">
                  Belum Waktunya
                </span>
                <span className="text-2xl sm:text-3xl font-black text-emerald-700 mt-1 block">
                  {kpiStats.belumWaktunya}
                </span>
                <span className="text-[10px] text-emerald-500 font-medium">Masa kerja normal</span>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* B. Filter & Pencarian */}
          <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-xs border border-gray-200 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              {/* Filter Tabs */}
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setFilterStatus('all')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    filterStatus === 'all'
                      ? 'bg-[#1A3B2B] text-white shadow-xs'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  Semua Pegawai ({kpiStats.totalPegawai})
                </button>
                <button
                  type="button"
                  onClick={() => setFilterStatus('jatuh_tempo')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                    filterStatus === 'jatuh_tempo'
                      ? 'bg-red-600 text-white shadow-xs'
                      : 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200'
                  }`}
                >
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>Jatuh Tempo ({kpiStats.jatuhTempo})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFilterStatus('segera')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                    filterStatus === 'segera'
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200'
                  }`}
                >
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Segera ({kpiStats.segera})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFilterStatus('belum_waktunya')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                    filterStatus === 'belum_waktunya'
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Belum Waktunya ({kpiStats.belumWaktunya})</span>
                </button>
              </div>

              {/* Input Pencarian */}
              <div className="relative w-full md:w-72">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Cari NIP, Nama, Jabatan..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-gray-300 focus:outline-hidden focus:ring-2 focus:ring-[#1A3B2B] focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* C. Tabel Utama Monitoring KGB PNS */}
          <div className="bg-white rounded-2xl shadow-xs border border-gray-200 overflow-hidden">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-[#B55A30]" />
                <h3 className="font-extrabold text-sm text-gray-800">
                  Daftar Kenaikan Gaji Berkala PNS & PPPK ({filteredData.length} Pegawai)
                </h3>
              </div>
              <span className="text-[11px] text-gray-500">
                Formula: Tgl KGB Berikutnya = Tgl KGB Terakhir + 2 Tahun
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-gray-50/80 border-b border-gray-200 text-gray-600 font-extrabold uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-3 text-center w-10">No</th>
                    <th className="py-3 px-3">Pegawai (NIP & Nama)</th>
                    <th className="py-3 px-3">Jabatan & Gol.</th>
                    <th className="py-3 px-3">Tgl KGB Terakhir</th>
                    <th className="py-3 px-3 text-[#B55A30]">Tgl KGB Berikutnya (+2 Thn)</th>
                    <th className="py-3 px-3 text-center">Sisa Waktu</th>
                    <th className="py-3 px-3 text-center">Status</th>
                    <th className="py-3 px-3 text-center w-20">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-700">
                  {loading ? (
                    <tr>
                      <td colSpan="8" className="py-12 text-center text-gray-400">
                        <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-gray-400" />
                        <span>Memuat data KGB...</span>
                      </td>
                    </tr>
                  ) : filteredData.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="py-10 text-center text-gray-500">
                        Tidak ada data yang sesuai kriteria pencarian.
                      </td>
                    </tr>
                  ) : (
                    filteredData.map((item, idx) => (
                      <tr key={item.nip} className="hover:bg-green-50/40 transition">
                        <td className="py-3 px-3 text-center font-bold text-gray-400">{idx + 1}</td>
                        <td className="py-3 px-3">
                          <div className="font-extrabold text-gray-800">{item.nama_pegawai}</div>
                          <div className="font-mono text-[11px] text-gray-500">{item.nip}</div>
                        </td>
                        <td className="py-3 px-3">
                          <div className="font-medium text-gray-700">{item.jabatan}</div>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="inline-block bg-gray-100 text-gray-700 px-1.5 py-0.2 rounded font-bold text-[10px]">
                              Gol. {item.golongan || '-'}
                            </span>
                            <span
                              className={`inline-block px-1.5 py-0.2 rounded font-black text-[9px] uppercase border ${
                                ['IX', 'V'].includes(item.golongan)
                                  ? 'bg-amber-100 text-amber-800 border-amber-300'
                                  : 'bg-blue-100 text-blue-800 border-blue-300'
                              }`}
                            >
                              {['IX', 'V'].includes(item.golongan) ? 'PPPK' : 'PNS'}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-3 font-medium text-gray-800">
                          {formatStrDate(item.tgl_kgb_terakhir)}
                        </td>
                        <td className="py-3 px-3 font-bold text-[#B55A30]">
                          {formatStrDate(item.tgl_kgb_berikutnya)}
                        </td>
                        <td className="py-3 px-3 text-center">
                          {item.status_kgb?.sisaHari <= 0 ? (
                            <span className="text-red-600 font-black text-[11px]">Jatuh Tempo</span>
                          ) : (
                            <span className="font-semibold text-gray-700 text-[11px]">
                              {item.status_kgb?.sisaHari} hari
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span
                            className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${
                              item.status_kgb?.status === 'jatuh_tempo'
                                ? 'bg-red-100 text-red-800 border-red-300'
                                : item.status_kgb?.status === 'segera'
                                ? 'bg-amber-100 text-amber-900 border-amber-300'
                                : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                            }`}
                          >
                            {item.status_kgb?.status === 'jatuh_tempo'
                              ? 'Waktunya KGB'
                              : item.status_kgb?.status === 'segera'
                              ? 'Segera'
                              : 'Belum Waktunya'}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center">
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(item)}
                            className="p-1.5 bg-orange-50 hover:bg-orange-100 text-[#B55A30] rounded-lg transition active:scale-95 cursor-pointer"
                            title="Edit Data KGB"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 5. MODAL EDIT DATA KGB (UNTUK ADMIN) */}
      {isEditModalOpen && createPortal(
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-[9999] flex items-center justify-center p-4 animate-fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsEditModalOpen(false)
          }}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 border border-gray-100 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center border-b pb-3">
              <div className="flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-[#B55A30]" />
                <h3 className="text-base font-black text-gray-800">Edit Data KGB Pegawai</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Nama Pegawai</label>
                <input
                  type="text"
                  value={editForm.nama_pegawai}
                  readOnly
                  className="w-full p-2.5 rounded-xl border border-gray-200 bg-gray-100 text-gray-600 font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">NIP</label>
                  <input
                    type="text"
                    value={editForm.nip}
                    readOnly
                    className="w-full p-2.5 rounded-xl border border-gray-200 bg-gray-100 font-mono text-gray-600"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Golongan</label>
                  <input
                    type="text"
                    value={editForm.golongan}
                    readOnly
                    className="w-full p-2.5 rounded-xl border border-gray-200 bg-gray-100 text-gray-600"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Jabatan</label>
                <input
                  type="text"
                  value={editForm.jabatan}
                  readOnly
                  className="w-full p-2.5 rounded-xl border border-gray-200 bg-gray-100 text-gray-600"
                />
              </div>

              <div className="bg-orange-50/50 p-3.5 rounded-2xl border border-orange-200 space-y-2">
                <label className="font-extrabold text-[#B55A30] block">
                  Tanggal KGB Terakhir (Format Indonesia: DD-MM-YYYY) *
                </label>
                <input
                  type="date"
                  value={toInputDate(editForm.tgl_kgb_terakhir)}
                  onChange={(e) => setEditForm({ ...editForm, tgl_kgb_terakhir: formatStrDate(e.target.value) })}
                  required
                  className="w-full p-2.5 rounded-xl border border-orange-300 bg-white font-bold text-gray-800 focus:ring-2 focus:ring-[#B55A30]"
                />
                <div className="flex items-center justify-between text-[11px] text-gray-600">
                  <span>Terpilih: <strong className="font-mono text-gray-800">{formatStrDate(editForm.tgl_kgb_terakhir)}</strong></span>
                  <span>
                    KGB Berikutnya (+2 Thn):{' '}
                    <strong className="text-[#B55A30] font-mono">
                      {formatStrDate(hitungKGBBerikutnya(editForm.tgl_kgb_terakhir))}
                    </strong>
                  </span>
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Nomor SK KGB Terakhir</label>
                <input
                  type="text"
                  placeholder="Contoh: W13-A8/289/KP.04.1/X/2024"
                  value={editForm.no_sk_terakhir}
                  onChange={(e) => setEditForm({ ...editForm, no_sk_terakhir: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 font-mono text-gray-800"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Catatan / Keterangan</label>
                <textarea
                  rows="2"
                  value={editForm.keterangan}
                  onChange={(e) => setEditForm({ ...editForm, keterangan: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 text-gray-800"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-50 font-bold transition cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl bg-[#1A3B2B] hover:bg-[#2D5A46] text-white font-bold transition shadow-md flex items-center gap-2 cursor-pointer active:scale-95 disabled:opacity-50"
                >
                  {saving && <RefreshCw className="w-4 h-4 animate-spin" />}
                  <span>Simpan Perubahan</span>
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* 6. TEMPLATE CETAK (KHUSUS MODE PRINT) */}
      <div className="hidden print:block print:w-full bg-white p-6 text-black">
        <div className="text-center border-b-2 border-black pb-4 mb-4">
          <h2 className="text-lg font-black uppercase">PENGADILAN AGAMA LUMAJANG</h2>
          <h3 className="text-base font-bold">REKAPITULASI JADWAL KENAIKAN GAJI BERKALA (KGB) PNS</h3>
          <p className="text-xs">Dasar Hukum: PP No. 7 Tahun 1977 jo. PP No. 5 Tahun 2024 (Kenaikan per 2 Tahun Sekali)</p>
        </div>

        <table className="w-full text-xs border border-collapse border-black">
          <thead>
            <tr className="bg-gray-100 border-b border-black text-center font-bold">
              <th className="border border-black p-2">No</th>
              <th className="border border-black p-2">NIP</th>
              <th className="border border-black p-2">Nama Pegawai</th>
              <th className="border border-black p-2">Jabatan & Gol.</th>
              <th className="border border-black p-2">Tgl KGB Terakhir</th>
              <th className="border border-black p-2">Tgl KGB Berikutnya (+2 Thn)</th>
              <th className="border border-black p-2">Status</th>
              <th className="border border-black p-2">No. SK Terakhir</th>
            </tr>
          </thead>
          <tbody>
            {dataKgb.map((p, idx) => (
              <tr key={p.nip} className="border-b border-black">
                <td className="border border-black p-2 text-center">{idx + 1}</td>
                <td className="border border-black p-2 font-mono">{p.nip}</td>
                <td className="border border-black p-2 font-bold">{p.nama_pegawai}</td>
                <td className="border border-black p-2">{p.jabatan} ({p.golongan || '-'})</td>
                <td className="border border-black p-2 text-center">{formatStrDate(p.tgl_kgb_terakhir)}</td>
                <td className="border border-black p-2 text-center font-bold">{formatStrDate(p.tgl_kgb_berikutnya)}</td>
                <td className="border border-black p-2 text-center">{p.status_kgb?.label}</td>
                <td className="border border-black p-2 text-xs font-mono">{p.no_sk_terakhir || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-8 flex justify-end">
          <div className="text-center text-xs">
            <p>Lumajang, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
            <p className="mt-1 font-bold">Pengelola Kepegawaian,</p>
            <div className="h-16" />
            <p className="font-bold underline">Pengadilan Agama Lumajang</p>
          </div>
        </div>
      </div>
    </div>
  )
}
