import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react'
import Swal from 'sweetalert2'
import {
  CalendarDays,
  Printer,
  Download,
  Filter,
  Search,
  RefreshCw,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Info,
  CalendarCheck,
  BarChart3,
  Flame,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight
} from 'lucide-react'
import {
  getRekapitulasiCutiBulananDanTahunan,
  getRekapitulasiSisaCutiDesember,
  getOptionsPersetujuan,
  getDaftarPetugasCuti
} from '../services/api'
import { getNamaKotaInstansi } from '../lib/utils'
import CourtLogo from './CourtLogo'

/**
 * Pembungkus tabel dengan scrollbar kiri-kanan tersinkron di atas & bawah serta tombol geser cepat.
 */
function ScrollableTableWrapper({ children, hint = 'Geser kiri / kanan untuk melihat seluruh kolom tabel' }) {
  const mainScrollRef = useRef(null)
  const topScrollRef = useRef(null)
  const [contentWidth, setContentWidth] = useState(0)
  const [scrollState, setScrollState] = useState({ left: false, right: false })
  const ignoreTopUntilRef = useRef(0)
  const ignoreMainWriteUntilRef = useRef(0)

  const syncMetrics = useCallback(() => {
    const el = mainScrollRef.current
    if (!el) return
    setContentWidth(el.scrollWidth)
    setScrollState({
      left: el.scrollLeft > 4,
      right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4
    })
  }, [])

  useEffect(() => {
    const el = mainScrollRef.current
    if (!el) return
    syncMetrics()
    const ro = new ResizeObserver(syncMetrics)
    ro.observe(el)
    if (el.firstElementChild) ro.observe(el.firstElementChild)
    window.addEventListener('resize', syncMetrics)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', syncMetrics)
    }
  }, [syncMetrics, children])

  const handleMainScroll = () => {
    const el = mainScrollRef.current
    if (!el) return
    setScrollState({
      left: el.scrollLeft > 4,
      right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4
    })
    if (Date.now() < ignoreMainWriteUntilRef.current) return
    if (topScrollRef.current && Math.abs(topScrollRef.current.scrollLeft - el.scrollLeft) >= 1) {
      ignoreTopUntilRef.current = Date.now() + 120
      topScrollRef.current.scrollLeft = el.scrollLeft
    }
  }

  const handleTopScroll = () => {
    const topEl = topScrollRef.current
    const mainEl = mainScrollRef.current
    if (!topEl || !mainEl) return
    if (Date.now() < ignoreTopUntilRef.current) return
    if (Math.abs(mainEl.scrollLeft - topEl.scrollLeft) >= 1) {
      ignoreMainWriteUntilRef.current = Date.now() + 120
      mainEl.scrollLeft = topEl.scrollLeft
    }
  }

  const scrollByStep = (delta) => {
    const el = mainScrollRef.current
    if (!el) return
    el.scrollBy({ left: delta, behavior: 'smooth' })
  }

  const scrollToEdge = (toEnd) => {
    const el = mainScrollRef.current
    if (!el) return
    el.scrollTo({ left: toEnd ? el.scrollWidth : 0, behavior: 'smooth' })
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Bilah Kontrol Scroll Kiri-Kanan + Scrollbar Atas Tersinkron */}
      <div className="no-print bg-gray-50/90 border-b border-gray-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-bold text-gray-600 flex items-center gap-1.5">
          <ChevronLeft className="w-3.5 h-3.5 text-[#B55A30]" />
          <span>{hint}</span>
          <ChevronRight className="w-3.5 h-3.5 text-[#B55A30]" />
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => scrollToEdge(false)}
            disabled={!scrollState.left}
            className="p-1.5 rounded-lg bg-white border border-gray-300 text-gray-700 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition"
            title="Geser ke paling kiri"
          >
            <ChevronsLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => scrollByStep(-320)}
            disabled={!scrollState.left}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-gray-300 text-gray-700 hover:bg-gray-100 text-[11px] font-bold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Kiri</span>
          </button>
          <button
            type="button"
            onClick={() => scrollByStep(320)}
            disabled={!scrollState.right}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-gray-300 text-gray-700 hover:bg-gray-100 text-[11px] font-bold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition"
          >
            <span>Kanan</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => scrollToEdge(true)}
            disabled={!scrollState.right}
            className="p-1.5 rounded-lg bg-white border border-gray-300 text-gray-700 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition"
            title="Geser ke paling kanan"
          >
            <ChevronsRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Scrollbar Horizontal Atas (Selalu terlihat tanpa harus scroll ke bawah tabel) */}
      <div
        ref={topScrollRef}
        onScroll={handleTopScroll}
        className="no-print overflow-x-auto custom-scrollbar-wide bg-gray-100/70 border-b border-gray-200"
      >
        <div style={{ width: `${Math.max(contentWidth, 100)}px`, height: '1px' }} />
      </div>

      {/* Area Tabel Utama dengan Scrollbar Horizontal Bawah */}
      <div
        ref={mainScrollRef}
        onScroll={handleMainScroll}
        className="overflow-x-auto custom-scrollbar-wide"
      >
        {children}
      </div>
    </div>
  )
}

export default function AdminRekapitulasi({ appSettings }) {
  const namaInstansi = appSettings?.namaInstansi || 'Pengadilan Agama'
  const kopBaris1 = appSettings?.kopBaris1 ?? 'Mahkamah Agung Republik Indonesia'
  const kopBaris2 = appSettings?.kopBaris2 ?? 'Direktorat Jenderal Badan Peradilan Agama'
  const namaPta = appSettings?.namaPta || 'Pengadilan Tinggi Agama'
  const alamatInstansi = appSettings?.alamatInstansi || 'Alamat Satuan Kerja Pengadilan Agama'
  const kontakInstansi = appSettings?.kontakInstansi || ''
  const kotaInstansi = getNamaKotaInstansi(namaInstansi)
  // Tab Aktif: 'bulanan' atau 'sisa_desember'
  const [activeSubTab, setActiveSubTab] = useState('bulanan')
  const [tahun, setTahun] = useState(appSettings?.tahunKuota || '2026')
  const [bulan, setBulan] = useState('all')
  const [jenisCuti, setJenisCuti] = useState('all')
  const [statusApproval, setStatusApproval] = useState('Disetujui')
  const [searchQuery, setSearchQuery] = useState('')
  const [viewModeBulanan, setViewModeBulanan] = useState('matriks') // 'matriks' atau 'detail'
  const [filterKategoriSisa, setFilterKategoriSisa] = useState('all') // 'all', 'hangus', 'nol_cuti', 'habis'

  // Data State
  const [loading, setLoading] = useState(true)
  const [dataBulanan, setDataBulanan] = useState(null)
  const [dataSisaDesember, setDataSisaDesember] = useState(null)
  const [penandatangan, setPenandatangan] = useState({
    sekretaris: { nama: '.........................', nip: '-' },
    kasubbag: { nama: '.........................', nip: '-' },
    analis: { nama: '.........................', nip: '-' }
  })

  // Tanggal cetak tetap di render
  const tanggalHariIniFormatted = useMemo(() => {
    try {
      return new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      })
    } catch {
      return '27 Oktober 2026'
    }
  }, [])

  // Fetch Data
  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      if (activeSubTab === 'bulanan') {
        const res = await getRekapitulasiCutiBulananDanTahunan({
          tahun,
          bulan,
          jenisCuti,
          statusApproval
        })
        setDataBulanan(res)
      } else {
        const res = await getRekapitulasiSisaCutiDesember({ tahun })
        setDataSisaDesember(res)
      }
    } catch (err) {
      console.error(err)
      Swal.fire('Kesalahan', 'Gagal memuat data rekapitulasi: ' + err.message, 'error')
    } finally {
      setLoading(false)
    }
  }, [activeSubTab, tahun, bulan, jenisCuti, statusApproval])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  // Muat penandatangan dinamis dari master pejabat & petugas cuti
  useEffect(() => {
    let mounted = true
    const loadSignatories = async () => {
      try {
        const [opts, petugas] = await Promise.all([
          getOptionsPersetujuan(),
          getDaftarPetugasCuti()
        ])
        if (!mounted) return

        const pejabatList = [...(opts?.pejabat || []), ...(opts?.atasanPNS || [])]
        const sekRaw = pejabatList.find((p) => (p.nama || '').toLowerCase().includes('sekretaris'))
        const sekNama = sekRaw?.nama ? sekRaw.nama.replace(/\s*\([^)]*\)\s*/g, '').trim() : '.........................'

        const petugasArr = Array.isArray(petugas) ? petugas : []
        const kasubRaw =
          petugasArr.find((p) => (p.jabatan || '').toLowerCase().includes('kepala sub bagian') || (p.jabatan || '').toLowerCase().includes('kasubbag')) ||
          petugasArr[0]
        const analisRaw =
          petugasArr.find((p) => (p.jabatan || '').toLowerCase().includes('analis')) ||
          petugasArr[1] ||
          petugasArr[0]

        setPenandatangan({
          sekretaris: { nama: sekNama, nip: sekRaw?.nip || '-' },
          kasubbag: { nama: kasubRaw?.nama_pegawai || '.........................', nip: kasubRaw?.nip || '-' },
          analis: { nama: analisRaw?.nama_pegawai || '.........................', nip: analisRaw?.nip || '-' }
        })
      } catch (err) {
        console.warn('loadSignatories:', err)
      }
    }
    loadSignatories()
    return () => { mounted = false }
  }, [])

  // Filter Matriks Pegawai berdasarkan Search Query
  const filteredMatriks = useMemo(() => {
    if (!dataBulanan?.matriksPegawai) return []
    const q = searchQuery.toLowerCase().trim()
    if (!q) return dataBulanan.matriksPegawai
    return dataBulanan.matriksPegawai.filter(
      (p) =>
        p.nama.toLowerCase().includes(q) ||
        p.nip.toLowerCase().includes(q) ||
        p.jabatan.toLowerCase().includes(q)
    )
  }, [dataBulanan, searchQuery])

  // Filter Rincian Detail berdasarkan Search Query
  const filteredDetail = useMemo(() => {
    if (!dataBulanan?.daftarDetail) return []
    const q = searchQuery.toLowerCase().trim()
    if (!q) return dataBulanan.daftarDetail
    return dataBulanan.daftarDetail.filter(
      (c) =>
        c.nama.toLowerCase().includes(q) ||
        c.nip.toLowerCase().includes(q) ||
        c.jenis.toLowerCase().includes(q) ||
        c.noSurat.toLowerCase().includes(q)
    )
  }, [dataBulanan, searchQuery])

  // Filter Data Sisa Cuti Desember
  const filteredSisaDesember = useMemo(() => {
    if (!dataSisaDesember?.data) return []
    let list = dataSisaDesember.data
    if (filterKategoriSisa !== 'all') {
      list = list.filter((d) => d.statusKategori === filterKategoriSisa)
    }
    const q = searchQuery.toLowerCase().trim()
    if (q) {
      list = list.filter(
        (d) =>
          d.nama.toLowerCase().includes(q) ||
          d.nip.toLowerCase().includes(q) ||
          d.jabatan.toLowerCase().includes(q)
      )
    }
    return list
  }, [dataSisaDesember, filterKategoriSisa, searchQuery])

  // Handle Export CSV
  const handleExportCSV = () => {
    if (activeSubTab === 'bulanan') {
      exportBulananCSV()
    } else {
      exportSisaDesemberCSV()
    }
  }

  const exportBulananCSV = () => {
    if (!dataBulanan?.matriksPegawai) return
    const headers = [
      'No',
      'NIP',
      'Nama Pegawai',
      'Jabatan',
      'Golongan',
      'Januari',
      'Februari',
      'Maret',
      'April',
      'Mei',
      'Juni',
      'Juli',
      'Agustus',
      'September',
      'Oktober',
      'November',
      'Desember',
      'Total Hari Cuti',
      'Jml Pengajuan'
    ]

    const rows = filteredMatriks.map((m, idx) => [
      idx + 1,
      `'${m.nip}`,
      `"${m.nama}"`,
      `"${m.jabatan}"`,
      `"${m.golongan}"`,
      ...m.months,
      m.totalHari,
      m.totalPengajuan
    ])

    const csvContent =
      '\uFEFF' +
      [`REKAPITULASI CUTI PEGAWAI PER BULAN & TAHUN ${tahun}`, namaInstansi, '']
        .concat([headers.join(',')])
        .concat(rows.map((r) => r.join(',')))
        .join('\r\n')

    downloadFile(csvContent, `Rekap_Cuti_Bulanan_Tahunan_${tahun}.csv`, 'text/csv;charset=utf-8;')
  }

  const exportSisaDesemberCSV = () => {
    if (!dataSisaDesember?.data) return
    const headers = [
      'No',
      'NIP',
      'Nama Pegawai',
      'Jabatan',
      'Golongan',
      'Jenis Kepegawaian',
      'Hak N-2',
      'Hak N-1',
      'Hak N',
      'Total Hak Awal',
      'Diambil N-2',
      'Diambil N-1',
      'Diambil N',
      'Total Diambil',
      'Sisa N-2 (Hangus)',
      'Sisa N-1 (Bawa)',
      'Sisa N (Bawa)',
      'Total Sisa Akhir Des',
      `Hak Baru ${Number(tahun) + 1}`,
      `Bawa N-1 ke ${Number(tahun) + 1}`,
      `Bawa N-2 ke ${Number(tahun) + 1}`,
      `Est. Total Hak ${Number(tahun) + 1}`,
      'Sisa Sakit',
      'Sisa Penting',
      'Sisa Besar',
      'Sisa Melahirkan',
      'Status & Keterangan'
    ]

    const rows = filteredSisaDesember.map((d, idx) => [
      idx + 1,
      `'${d.nip}`,
      `"${d.nama}"`,
      `"${d.jabatan}"`,
      `"${d.golongan}"`,
      d.jenisKepegawaian,
      d.hakN2,
      d.hakN1,
      d.hakN,
      d.totalHakAwal,
      d.diambilN2,
      d.diambilN1,
      d.diambilN,
      d.totalTahunanDiambil,
      d.sisaN2,
      d.sisaN1,
      d.sisaN,
      d.totalSisaDesember,
      d.proyeksiTahunDepan.hakBaruN,
      d.proyeksiTahunDepan.carryN1,
      d.proyeksiTahunDepan.carryN2,
      d.proyeksiTahunDepan.totalHakProyeksi,
      d.sisaSakit,
      d.sisaPenting,
      d.sisaBesar,
      d.sisaMelahirkan,
      `"${d.catatan}"`
    ])

    const csvContent =
      '\uFEFF' +
      [
        `REKAPITULASI SISA CUTI AKHIR DESEMBER TAHUN ${tahun}`,
        `${namaInstansi} — Ketentuan Peraturan BKN No. 24/2017 & PP No. 7 Tahun 2022 Pasal 7 Ayat (2)`,
        ''
      ]
        .concat([headers.join(',')])
        .concat(rows.map((r) => r.join(',')))
        .join('\r\n')

    downloadFile(
      csvContent,
      `Rekap_Sisa_Cuti_Akhir_Desember_${tahun}.csv`,
      'text/csv;charset=utf-8;'
    )
  }

  const downloadFile = (content, fileName, mimeType) => {
    const blob = new Blob([content], { type: mimeType })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = fileName
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    Swal.fire({
      title: 'Unduh Berhasil!',
      text: `File ${fileName} telah tersimpan di komputer Anda.`,
      icon: 'success',
      timer: 2000,
      showConfirmButton: false
    })
  }

  // Handle Print Laporan Resmi
  const handlePrint = () => {
    window.print()
  }

  const namaBulanList = [
    { id: 'all', label: 'Semua Bulan (1 Tahun Penuh)' },
    { id: '1', label: '01 - Januari' },
    { id: '2', label: '02 - Februari' },
    { id: '3', label: '03 - Maret' },
    { id: '4', label: '04 - April' },
    { id: '5', label: '05 - Mei' },
    { id: '6', label: '06 - Juni' },
    { id: '7', label: '07 - Juli' },
    { id: '8', label: '08 - Agustus' },
    { id: '9', label: '09 - September' },
    { id: '10', label: '10 - Oktober' },
    { id: '11', label: '11 - November' },
    { id: '12', label: '12 - Desember' }
  ]

  return (
    <div className="space-y-6 animate-fade-in max-w-7xl mx-auto pb-10">
      {/* 1. HEADER SECTION (No-Print) */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-sm border border-gray-200/80 flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-[#1A3B2B] to-[#2D5A46] text-white flex items-center justify-center shadow-md shrink-0">
            <BarChart3 className="w-6 h-6 sm:w-7 sm:h-7 text-amber-300" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-50 text-[#1A3B2B] border border-emerald-200">
                Laporan & Statistik
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-orange-50 text-[#B55A30] border border-orange-200">
                Panel Admin
              </span>
            </div>
            <h1 className="text-lg sm:text-xl md:text-2xl font-black text-gray-800 tracking-tight mt-1">
              Rekapitulasi Cuti Aparatur
            </h1>
            <p className="text-xs text-gray-500 font-medium">
              {namaInstansi} — Pemantauan Bulanan, Tahunan, dan Sisa Cuti Akhir Desember
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={fetchData}
            disabled={loading}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 active:scale-95 transition cursor-pointer"
            title="Muat Ulang Data"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Segarkan</span>
          </button>

          <button
            type="button"
            onClick={handleExportCSV}
            disabled={loading}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 active:scale-95 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Ekspor CSV</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            disabled={loading}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#1A3B2B] hover:bg-[#2D5A46] shadow-sm active:scale-95 transition cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-amber-300" />
            <span>Cetak Laporan</span>
          </button>
        </div>
      </div>

      {/* 2. TAB NAVIGATOR UTAMA (No-Print) */}
      <div className="flex flex-col sm:flex-row gap-2 bg-gray-200/70 p-1.5 rounded-2xl no-print">
        <button
          type="button"
          onClick={() => setActiveSubTab('bulanan')}
          className={`flex-1 flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
            activeSubTab === 'bulanan'
              ? 'bg-[#1A3B2B] text-white shadow-md'
              : 'text-gray-600 hover:text-gray-900 hover:bg-white/60'
          }`}
        >
          <CalendarDays className="w-4 h-4 text-orange-300" />
          <span>1. Rekap Cuti Bulanan & Tahunan</span>
          {dataBulanan?.totalPengajuan > 0 && (
            <span className="ml-1 px-2 py-0.2 rounded-full text-[10px] font-black bg-white/20 text-white">
              {dataBulanan.totalPengajuan} Pengajuan
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('sisa_desember')}
          className={`flex-1 flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
            activeSubTab === 'sisa_desember'
              ? 'bg-[#1A3B2B] text-white shadow-md'
              : 'text-gray-600 hover:text-gray-900 hover:bg-white/60'
          }`}
        >
          <CalendarCheck className="w-4 h-4 text-emerald-300" />
          <span>2. Rekap Sisa Cuti Akhir Desember</span>
          <span className="ml-1 px-2 py-0.2 rounded-full text-[10px] font-black bg-[#B55A30] text-white">
            BKN No. 24/2017
          </span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* KONTEN TAB 1: REKAP BULANAN & TAHUNAN */}
      {/* ========================================================================= */}
      {activeSubTab === 'bulanan' && (
        <div className="space-y-6">
          {/* Filter Bar (No-Print) */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-xs border border-gray-200/80 space-y-3 no-print">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-gray-500">
              <Filter className="w-3.5 h-3.5 text-[#B55A30]" />
              <span>Filter Periode & Kriteria Rekap</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
              {/* Tahun */}
              <div>
                <label className="block text-[11px] font-bold text-gray-600 mb-1">
                  Tahun Rekapitulasi
                </label>
                <select
                  value={tahun}
                  onChange={(e) => setTahun(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-300 text-gray-800 text-xs font-bold rounded-xl px-3 py-2 focus:ring-2 focus:ring-[#1A3B2B] outline-none"
                >
                  <option value="2024">Tahun 2024</option>
                  <option value="2025">Tahun 2025</option>
                  <option value="2026">Tahun 2026 (Tahun Berjalan)</option>
                  <option value="2027">Tahun 2027</option>
                  <option value="2028">Tahun 2028</option>
                </select>
              </div>

              {/* Bulan */}
              <div>
                <label className="block text-[11px] font-bold text-gray-600 mb-1">
                  Bulan Rekapitulasi
                </label>
                <select
                  value={bulan}
                  onChange={(e) => setBulan(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-300 text-gray-800 text-xs font-bold rounded-xl px-3 py-2 focus:ring-2 focus:ring-[#1A3B2B] outline-none"
                >
                  {namaBulanList.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Jenis Cuti */}
              <div>
                <label className="block text-[11px] font-bold text-gray-600 mb-1">
                  Jenis Cuti
                </label>
                <select
                  value={jenisCuti}
                  onChange={(e) => setJenisCuti(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-300 text-gray-800 text-xs font-bold rounded-xl px-3 py-2 focus:ring-2 focus:ring-[#1A3B2B] outline-none"
                >
                  <option value="all">Semua Jenis Cuti</option>
                  <option value="Tahunan">Cuti Tahunan</option>
                  <option value="Sakit">Cuti Sakit</option>
                  <option value="Alasan Penting">Cuti Alasan Penting</option>
                  <option value="Melahirkan">Cuti Melahirkan</option>
                  <option value="Besar">Cuti Besar</option>
                  <option value="Diluar Tanggungan">Cuti Di Luar Tanggungan Negara</option>
                </select>
              </div>

              {/* Status Approval */}
              <div>
                <label className="block text-[11px] font-bold text-gray-600 mb-1">
                  Status Pengajuan
                </label>
                <select
                  value={statusApproval}
                  onChange={(e) => setStatusApproval(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-300 text-gray-800 text-xs font-bold rounded-xl px-3 py-2 focus:ring-2 focus:ring-[#1A3B2B] outline-none"
                >
                  <option value="Disetujui">Disetujui (Cuti Sah)</option>
                  <option value="all">Semua Status</option>
                  <option value="Menunggu">Menunggu Verifikasi</option>
                  <option value="Ditolak">Ditolak</option>
                </select>
              </div>

              {/* Pencarian */}
              <div>
                <label className="block text-[11px] font-bold text-gray-600 mb-1">
                  Cari Nama / NIP Pegawai
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Ketik NIP atau Nama..."
                    className="w-full bg-gray-50 border border-gray-300 text-gray-800 text-xs font-medium rounded-xl pl-8 pr-3 py-2 focus:ring-2 focus:ring-[#1A3B2B] outline-none"
                  />
                  <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
                </div>
              </div>
            </div>
          </div>

          {/* Stat Cards (No-Print) */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 no-print">
            <div className="bg-gradient-to-br from-white to-gray-50 p-4 rounded-2xl border border-gray-200/80 shadow-xs">
              <div className="flex items-center justify-between text-gray-400 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                  Total Hari Cuti
                </span>
                <CalendarDays className="w-4 h-4 text-[#B55A30]" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-gray-800">
                {dataBulanan?.totalHari || 0}
                <span className="text-xs font-semibold text-gray-500 ml-1">hari kerja</span>
              </div>
              <p className="text-[10px] text-gray-500 mt-1">Periode tahun {tahun}</p>
            </div>

            <div className="bg-gradient-to-br from-white to-gray-50 p-4 rounded-2xl border border-gray-200/80 shadow-xs">
              <div className="flex items-center justify-between text-gray-400 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                  Pengajuan Disetujui
                </span>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-emerald-800">
                {dataBulanan?.totalPengajuan || 0}
                <span className="text-xs font-semibold text-gray-500 ml-1">dokumen</span>
              </div>
              <p className="text-[10px] text-gray-500 mt-1">
                Dari {dataBulanan?.totalPegawaiCuti || 0} orang aparatur
              </p>
            </div>

            <div className="bg-gradient-to-br from-white to-gray-50 p-4 rounded-2xl border border-gray-200/80 shadow-xs">
              <div className="flex items-center justify-between text-gray-400 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                  Rata-rata Cuti
                </span>
                <TrendingUp className="w-4 h-4 text-blue-600" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-gray-800">
                {dataBulanan?.rataRataHari || '0'}
                <span className="text-xs font-semibold text-gray-500 ml-1">hari / pegawai</span>
              </div>
              <p className="text-[10px] text-gray-500 mt-1">Tingkat penggunaan cuti</p>
            </div>

            <div className="bg-gradient-to-br from-white to-gray-50 p-4 rounded-2xl border border-gray-200/80 shadow-xs">
              <div className="flex items-center justify-between text-gray-400 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                  Bulan Terpadat
                </span>
                <Flame className="w-4 h-4 text-orange-500" />
              </div>
              <div className="text-sm sm:text-base font-black text-[#B55A30] truncate">
                {dataBulanan?.bulanTerbanyak || '-'}
              </div>
              <p className="text-[10px] text-gray-500 mt-1">Puncak pengajuan cuti aparatur</p>
            </div>
          </div>

          {/* Visual Mini Chart: Tren Distribusi 12 Bulan (No-Print) */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-xs border border-gray-200/80 no-print space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-xs font-extrabold text-gray-700 uppercase tracking-wider flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#1A3B2B]" />
                <span>Distribusi Hari Cuti per Bulan (Tahun {tahun})</span>
              </div>
              <span className="text-[11px] text-gray-500 font-medium">
                Klik kolom bulan untuk memfilter data
              </span>
            </div>

            <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5 sm:gap-2 pt-2">
              {dataBulanan?.distribusiBulan?.map((b) => {
                const maxVal = Math.max(...dataBulanan.distribusiBulan.map((x) => x.totalHari), 1)
                const pct = Math.round((b.totalHari / maxVal) * 100)
                const isSelected = bulan === b.bulanIndex.toString()
                return (
                  <button
                    key={b.bulanIndex}
                    type="button"
                    onClick={() =>
                      setBulan(bulan === b.bulanIndex.toString() ? 'all' : b.bulanIndex.toString())
                    }
                    className={`flex flex-col items-center justify-end p-1.5 rounded-xl transition cursor-pointer group ${
                      isSelected
                        ? 'bg-emerald-100 ring-2 ring-[#1A3B2B]'
                        : 'bg-gray-50 hover:bg-gray-100'
                    }`}
                  >
                    <span className="text-[10px] font-black text-gray-700 mb-1">
                      {b.totalHari > 0 ? `${b.totalHari}h` : '-'}
                    </span>
                    <div className="w-full h-16 bg-gray-200/70 rounded-md overflow-hidden flex items-end">
                      <div
                        style={{ height: `${Math.max(pct, b.totalHari > 0 ? 15 : 0)}%` }}
                        className={`w-full rounded-md transition-all duration-300 ${
                          b.totalHari > 0
                            ? 'bg-gradient-to-t from-[#1A3B2B] to-[#407a5e] group-hover:to-[#B55A30]'
                            : 'bg-transparent'
                        }`}
                      />
                    </div>
                    <span
                      className={`text-[9px] font-bold mt-1.5 truncate max-w-full ${
                        isSelected ? 'text-[#1A3B2B]' : 'text-gray-500'
                      }`}
                    >
                      {b.nama.substring(0, 3)}
                    </span>
                  </button>
                )
              })}
            </div>

            {/* Rincian per Jenis Cuti Chips */}
            <div className="pt-2 border-t border-gray-100 flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-bold text-gray-500">Rincian Jenis Cuti:</span>
              {dataBulanan?.distribusiJenis?.map((j) => (
                <span
                  key={j.jenis}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-gray-100 text-gray-700 border border-gray-200/80"
                >
                  <span>{j.jenis}:</span>
                  <span className="text-[#B55A30] font-black">{j.totalHari} hari</span>
                  <span className="text-gray-400 font-normal text-[10px]">({j.totalPengajuan}x)</span>
                </span>
              ))}
            </div>
          </div>

          {/* Toggle View Mode: Matriks vs Detail (No-Print) */}
          <div className="flex items-center justify-between no-print">
            <div className="flex items-center gap-1 bg-gray-200 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setViewModeBulanan('matriks')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  viewModeBulanan === 'matriks'
                    ? 'bg-white text-gray-800 shadow-xs'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                📊 Matriks Bulanan (Jan - Des)
              </button>
              <button
                type="button"
                onClick={() => setViewModeBulanan('detail')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  viewModeBulanan === 'detail'
                    ? 'bg-white text-gray-800 shadow-xs'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                📋 Rincian Transaksi Pengajuan ({filteredDetail.length})
              </button>
            </div>

            <div className="text-xs text-gray-500 font-semibold">
              Menampilkan {viewModeBulanan === 'matriks' ? filteredMatriks.length : filteredDetail.length} baris
            </div>
          </div>

          {/* ========================================================================= */}
          {/* TABEL 1A: MATRIKS BULANAN PEGAWAI */}
          {/* ========================================================================= */}
          {viewModeBulanan === 'matriks' && (
            <ScrollableTableWrapper>
              <table className="w-full min-w-[1060px] text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#1A3B2B] text-white font-extrabold uppercase tracking-wider text-[11px]">
                      <th className="py-3 px-2 text-center w-10">No</th>
                      <th className="py-3 px-3">NIP & Nama Pegawai</th>
                      <th className="py-3 px-3">Jabatan & Gol</th>
                      <th className="py-3 px-1 text-center w-8">Jan</th>
                      <th className="py-3 px-1 text-center w-8">Feb</th>
                      <th className="py-3 px-1 text-center w-8">Mar</th>
                      <th className="py-3 px-1 text-center w-8">Apr</th>
                      <th className="py-3 px-1 text-center w-8">Mei</th>
                      <th className="py-3 px-1 text-center w-8">Jun</th>
                      <th className="py-3 px-1 text-center w-8">Jul</th>
                      <th className="py-3 px-1 text-center w-8">Ags</th>
                      <th className="py-3 px-1 text-center w-8">Sep</th>
                      <th className="py-3 px-1 text-center w-8">Okt</th>
                      <th className="py-3 px-1 text-center w-8">Nov</th>
                      <th className="py-3 px-1 text-center w-8">Des</th>
                      <th className="py-3 px-3 text-center bg-[#B55A30] text-white">Total Hari</th>
                      <th className="py-3 px-2 text-center">Pengajuan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredMatriks.length === 0 ? (
                      <tr>
                        <td colSpan="17" className="py-8 text-center text-gray-400 font-medium">
                          Tidak ada data pegawai yang sesuai dengan filter pencarian.
                        </td>
                      </tr>
                    ) : (
                      filteredMatriks.map((m, idx) => (
                        <tr
                          key={m.nip}
                          className="hover:bg-emerald-50/40 transition-colors duration-150"
                        >
                          <td className="py-2.5 px-2 text-center font-bold text-gray-500">
                            {idx + 1}
                          </td>
                          <td className="py-2.5 px-3">
                            <div className="font-extrabold text-gray-800">{m.nama}</div>
                            <div className="text-[10px] text-gray-500 font-mono">NIP. {m.nip}</div>
                          </td>
                          <td className="py-2.5 px-3">
                            <div className="text-gray-700 font-medium truncate max-w-xs">
                              {m.jabatan}
                            </div>
                            <div className="text-[10px] text-gray-500 font-semibold">
                              Gol: {m.golongan} • {m.jenisKepegawaian}
                            </div>
                          </td>
                          {m.months.map((val, bIdx) => (
                            <td
                              key={bIdx}
                              className={`py-2 px-1 text-center font-bold ${
                                val > 0
                                  ? 'bg-amber-50 text-amber-800 font-extrabold'
                                  : 'text-gray-300'
                              }`}
                            >
                              {val > 0 ? val : '-'}
                            </td>
                          ))}
                          <td className="py-2.5 px-3 text-center font-black text-sm bg-orange-50/70 text-[#B55A30]">
                            {m.totalHari}
                          </td>
                          <td className="py-2.5 px-2 text-center font-bold text-gray-600">
                            {m.totalPengajuan}x
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                  {filteredMatriks.length > 0 && (
                    <tfoot>
                      <tr className="bg-gray-100 font-black text-gray-800 border-t-2 border-gray-300">
                        <td colSpan="3" className="py-3 px-3 text-right uppercase tracking-wider">
                          Total Hari Cuti per Bulan:
                        </td>
                        {dataBulanan?.distribusiBulan?.map((b) => (
                          <td
                            key={b.bulanIndex}
                            className={`py-3 px-1 text-center font-black ${
                              b.totalHari > 0 ? 'text-[#1A3B2B]' : 'text-gray-400'
                            }`}
                          >
                            {b.totalHari > 0 ? b.totalHari : '-'}
                          </td>
                        ))}
                        <td className="py-3 px-3 text-center font-black text-base bg-[#B55A30] text-white">
                          {dataBulanan?.totalHari || 0}
                        </td>
                        <td className="py-3 px-2 text-center font-black text-gray-800">
                          {dataBulanan?.totalPengajuan || 0}x
                        </td>
                      </tr>
                    </tfoot>
                  )}
                </table>
            </ScrollableTableWrapper>
          )}

          {/* ========================================================================= */}
          {/* TABEL 1B: DAFTAR DETAIL PERMOHONAN */}
          {/* ========================================================================= */}
          {viewModeBulanan === 'detail' && (
            <ScrollableTableWrapper>
              <table className="w-full min-w-[960px] text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#1A3B2B] text-white font-extrabold uppercase tracking-wider text-[11px]">
                      <th className="py-3 px-3 text-center w-10">No</th>
                      <th className="py-3 px-3">No. Surat / ID Cuti</th>
                      <th className="py-3 px-3">Tanggal Pengajuan</th>
                      <th className="py-3 px-3">Pemohon Cuti</th>
                      <th className="py-3 px-3">Jenis Cuti</th>
                      <th className="py-3 px-3">Periode Cuti</th>
                      <th className="py-3 px-3 text-center">Durasi</th>
                      <th className="py-3 px-3">Alasan Cuti</th>
                      <th className="py-3 px-3 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredDetail.length === 0 ? (
                      <tr>
                        <td colSpan="9" className="py-8 text-center text-gray-400 font-medium">
                          Tidak ada transaksi cuti yang ditemukan pada periode ini.
                        </td>
                      </tr>
                    ) : (
                      filteredDetail.map((c, idx) => (
                        <tr key={c.id} className="hover:bg-gray-50/80 transition-colors">
                          <td className="py-3 px-3 text-center font-bold text-gray-500">
                            {idx + 1}
                          </td>
                          <td className="py-3 px-3">
                            <span className="font-mono font-bold text-[#1A3B2B] block">
                              {c.noSurat !== '-' ? c.noSurat : c.id}
                            </span>
                            <span className="text-[10px] text-gray-400 font-mono">ID: {c.id}</span>
                          </td>
                          <td className="py-3 px-3 font-medium text-gray-700">
                            {c.tanggalPengajuan}
                          </td>
                          <td className="py-3 px-3">
                            <div className="font-bold text-gray-800">{c.nama}</div>
                            <div className="text-[10px] text-gray-500 font-mono">NIP. {c.nip}</div>
                          </td>
                          <td className="py-3 px-3">
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-50 text-[#1A3B2B] border border-emerald-200">
                              {c.jenis}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-gray-700 font-medium">
                            {c.mulai} s.d {c.sampai}
                          </td>
                          <td className="py-3 px-3 text-center font-black text-sm text-[#B55A30]">
                            {c.lama} <span className="text-[10px] font-normal text-gray-500">hari</span>
                          </td>
                          <td className="py-3 px-3 text-gray-600 max-w-xs truncate" title={c.alasan}>
                            {c.alasan}
                          </td>
                          <td className="py-3 px-3 text-center">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-green-100 text-green-800">
                              <CheckCircle2 className="w-3 h-3" />
                              {c.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
            </ScrollableTableWrapper>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* KONTEN TAB 2: REKAPITULASI SISA CUTI AKHIR DESEMBER TAHUN BERJALAN */}
      {/* ========================================================================= */}
      {activeSubTab === 'sisa_desember' && (
        <div className="space-y-6">
          {/* Banner Regulasi BKN No. 24/2017 (No-Print) */}
          <div className="bg-gradient-to-r from-emerald-900 via-[#1A3B2B] to-[#2D5A46] rounded-3xl p-5 sm:p-6 text-white shadow-md no-print space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-white/20 text-white border border-white/20">
                Regulasi Resmi Kepegawaian
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#B55A30] text-white">
                Perka BKN No. 24 Tahun 2017 (PNS)
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500 text-stone-950">
                PP No. 7 Tahun 2022 Pasal 7 Ayat (2) (PPPK)
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-black tracking-tight">
              Rekapitulasi Posisi Sisa Cuti Akhir Desember Tahun {tahun}
            </h2>
            <p className="text-xs text-gray-200 leading-relaxed max-w-4xl">
              <strong>Ketentuan PNS (Peraturan BKN No. 24/2017 &amp; SE MA RI):</strong> Hak cuti tahun berjalan (
              <strong>N</strong> = 12 hari), pemotongan berurutan dari <strong>N-2 &rarr; N-1 &rarr; N</strong>. Pada
              akhir Desember: sisa <strong>N-2 HANGUS</strong>, sisa <strong>N-1</strong> ke <strong>N-2</strong>{' '}
              (maks 6 hari), dan sisa <strong>N</strong> diakui sebagai <strong>N-1</strong> tahun berikutnya{' '}
              <strong>maksimal 6 hari</strong>.
              <br className="hidden sm:block" />{' '}
              <strong>Ketentuan PPPK (PP No. 7 Tahun 2022 Pasal 7 Ayat 2):</strong> Sisa cuti tahunan tahun berjalan (
              <strong>N</strong>) dapat diakumulasi menjadi sisa cuti tahunan tahun berikutnya (<strong>N-1</strong>){' '}
              <strong>paling banyak 6 hari</strong> (contoh: sisa tahun {tahun} sebanyak 8 hari &rarr;{' '}
              <strong>N-1 tahun {Number(tahun) + 1} adalah 6 hari</strong>; jika sisa tinggal 4 hari &rarr;{' '}
              <strong>N-1 tahun {Number(tahun) + 1} adalah 4 hari</strong>), sedangkan <strong>N-2</strong> tidak
              berlaku bagi PPPK.
              <br className="hidden sm:block" />{' '}
              <strong>Cuti Melahirkan &amp; Cuti Besar (PNS &amp; PPPK):</strong> Berjumlah{' '}
              <strong>90 hari kalender</strong> — hari libur <strong>Sabtu, Minggu, dan Hari Libur Nasional</strong>{' '}
              yang ditetapkan pemerintah tetap terhitung (bukan hari kerja).
            </p>
          </div>

          {/* Filter Bar (No-Print) */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-xs border border-gray-200/80 space-y-3 no-print">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-gray-600 mb-1">
                  Pilih Tahun Berjalan
                </label>
                <select
                  value={tahun}
                  onChange={(e) => setTahun(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-300 text-gray-800 text-xs font-bold rounded-xl px-3 py-2 focus:ring-2 focus:ring-[#1A3B2B] outline-none"
                >
                  <option value="2025">Tahun 2025</option>
                  <option value="2026">Tahun 2026 (Tahun Berjalan)</option>
                  <option value="2027">Tahun 2027</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-600 mb-1">
                  Filter Kondisi Kuota
                </label>
                <select
                  value={filterKategoriSisa}
                  onChange={(e) => setFilterKategoriSisa(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-300 text-gray-800 text-xs font-bold rounded-xl px-3 py-2 focus:ring-2 focus:ring-[#1A3B2B] outline-none"
                >
                  <option value="all">Semua Status Aparatur</option>
                  <option value="hangus">⚠️ Ada Cuti Hangus (N-2 / &gt;6 Hari)</option>
                  <option value="nol_cuti">ℹ️ Pegawai yang Belum Mengambil Cuti</option>
                  <option value="habis">✅ Pegawai yang Cuti Tahunannya Habis</option>
                  <option value="aman">✅ Kuota Aman &amp; Terbawa Penuh</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-600 mb-1">
                  Cari Nama / NIP
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Ketik NIP atau Nama..."
                    className="w-full bg-gray-50 border border-gray-300 text-gray-800 text-xs font-medium rounded-xl pl-8 pr-3 py-2 focus:ring-2 focus:ring-[#1A3B2B] outline-none"
                  />
                  <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
                </div>
              </div>
            </div>
          </div>

          {/* Stat Cards (No-Print) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 no-print">
            <div className="bg-white p-4 rounded-2xl border border-gray-200/80 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">
                Total Aparatur
              </span>
              <div className="text-2xl font-black text-gray-800 mt-1">
                {dataSisaDesember?.totalPegawai || 0}
                <span className="text-xs font-semibold text-gray-400 ml-1">orang</span>
              </div>
              <p className="text-[10px] text-gray-400 mt-0.5">Pegawai aktif terdata</p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-gray-200/80 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">
                Cuti Tahunan Terpakai
              </span>
              <div className="text-2xl font-black text-blue-700 mt-1">
                {dataSisaDesember?.totalDiambilSemua || 0}
                <span className="text-xs font-semibold text-gray-400 ml-1">hari</span>
              </div>
              <p className="text-[10px] text-gray-400 mt-0.5">
                Dari {dataSisaDesember?.totalHakSemua || 0} hak awal
              </p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-gray-200/80 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">
                Total Sisa Akhir Des
              </span>
              <div className="text-2xl font-black text-emerald-700 mt-1">
                {dataSisaDesember?.totalSisaSemua || 0}
                <span className="text-xs font-semibold text-gray-400 ml-1">hari</span>
              </div>
              <p className="text-[10px] text-gray-400 mt-0.5">Posisi sisa per 31 Des</p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-red-200 bg-red-50/30 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-red-600 block">
                Cuti Hangus (N-2 / &gt;6 Hr)
              </span>
              <div className="text-2xl font-black text-red-600 mt-1">
                {dataSisaDesember?.totalHangusSemua || 0}
                <span className="text-xs font-semibold text-red-400 ml-1">hari</span>
              </div>
              <p className="text-[10px] text-red-500 mt-0.5">
                {dataSisaDesember?.pegawaiDenganCutiHangusCount || 0} pegawai terimbas
              </p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-orange-200 bg-orange-50/30 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#B55A30] block">
                Proyeksi Tahun {Number(tahun) + 1}
              </span>
              <div className="text-2xl font-black text-[#B55A30] mt-1">
                {dataSisaDesember?.totalProyeksiSemua || 0}
                <span className="text-xs font-semibold text-orange-400 ml-1">hari</span>
              </div>
              <p className="text-[10px] text-orange-600 mt-0.5">Total kuota tahun depan</p>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* TABEL KOMPREHENSIF SISA CUTI AKHIR DESEMBER */}
          {/* ========================================================================= */}
          <ScrollableTableWrapper hint="Gunakan tombol Kiri/Kanan atau geser scrollbar di atas/bawah tabel untuk melihat seluruh kolom & Keterangan">
            <table className="w-full min-w-[1440px] text-left border-collapse text-xs">
                <thead>
                  {/* Tier 1 Header */}
                  <tr className="bg-[#1A3B2B] text-white font-black uppercase tracking-wider text-[11px] text-center divide-x divide-green-800">
                    <th rowSpan="2" className="py-3 px-2 w-10">
                      No
                    </th>
                    <th rowSpan="2" className="py-3 px-3 text-left">
                      Identitas Aparatur
                    </th>
                    <th rowSpan="2" className="py-3 px-2">
                      Gol / Jenis
                    </th>
                    <th colSpan="4" className="py-2 px-2 bg-[#2D5A46]">
                      Hak Cuti Awal ({tahun})
                    </th>
                    <th colSpan="4" className="py-2 px-2 bg-[#234737]">
                      Cuti Diambil ({tahun})
                    </th>
                    <th colSpan="4" className="py-2 px-2 bg-[#1A3B2B] border-x-2 border-white/40">
                      Sisa per 31 Desember {tahun}
                    </th>
                    <th colSpan="4" className="py-2 px-2 bg-[#8c4625]">
                      Proyeksi Kuota Tahun {Number(tahun) + 1}
                    </th>
                    <th colSpan="4" className="py-2 px-2 bg-[#244234]">
                      Sisa Cuti Lainnya
                    </th>
                    <th rowSpan="2" className="py-3 px-3 text-left min-w-[200px]">
                      Keterangan & Rekomendasi
                    </th>
                  </tr>
                  {/* Tier 2 Header */}
                  <tr className="bg-[#132c20] text-gray-200 font-extrabold uppercase text-[10px] text-center divide-x divide-green-900">
                    {/* Hak Awal */}
                    <th className="py-2 px-1 w-9 text-gray-300">N-2</th>
                    <th className="py-2 px-1 w-9 text-gray-300">N-1</th>
                    <th className="py-2 px-1 w-9 text-gray-300">N</th>
                    <th className="py-2 px-1.5 w-11 font-black text-white bg-[#366851]">Total</th>
                    {/* Diambil */}
                    <th className="py-2 px-1 w-9 text-gray-300">N-2</th>
                    <th className="py-2 px-1 w-9 text-gray-300">N-1</th>
                    <th className="py-2 px-1 w-9 text-gray-300">N</th>
                    <th className="py-2 px-1.5 w-11 font-black text-white bg-[#2e5743]">Total</th>
                    {/* Sisa 31 Des */}
                    <th className="py-2 px-1 w-10 text-red-300 bg-red-900/40">N-2 Hangus</th>
                    <th className="py-2 px-1 w-10 text-emerald-200">N-1 Bawa</th>
                    <th className="py-2 px-1 w-10 text-emerald-200">N Bawa</th>
                    <th className="py-2 px-1.5 w-11 font-black text-white bg-emerald-800">Sisa Des</th>
                    {/* Proyeksi Depan */}
                    <th className="py-2 px-1 w-10 text-orange-200">Hak N (12)</th>
                    <th className="py-2 px-1 w-12 text-orange-200" title="Maksimal 6 hari dari sisa N tahun berjalan">Ke N-1 (Maks 6)</th>
                    <th className="py-2 px-1 w-12 text-orange-200" title="Maksimal 6 hari dari sisa N-1">Ke N-2 (Maks 6)</th>
                    <th className="py-2 px-1.5 w-12 font-black text-white bg-[#B55A30]">Est. Total</th>
                    {/* Cuti Lainnya */}
                    <th className="py-2 px-1 w-9 text-gray-300" title="Hari Kerja">Sakit</th>
                    <th className="py-2 px-1 w-9 text-gray-300" title="Hari Kerja">Penting</th>
                    <th className="py-2 px-1 w-9 text-gray-300" title="90 Hari Kalender (termasuk Sabtu, Minggu & Libur Nasional)">Besar</th>
                    <th className="py-2 px-1 w-9 text-gray-300" title="90 Hari Kalender untuk PNS & PPPK (termasuk Sabtu, Minggu & Libur Nasional)">Hamil</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredSisaDesember.length === 0 ? (
                    <tr>
                      <td colSpan="23" className="py-8 text-center text-gray-400 font-medium">
                        Tidak ada data aparatur yang cocok dengan filter.
                      </td>
                    </tr>
                  ) : (
                    filteredSisaDesember.map((d, idx) => (
                      <tr
                        key={d.nip}
                        className={`hover:bg-gray-50/90 transition-colors ${
                          d.cutiHangus > 0 ? 'bg-red-50/20' : ''
                        }`}
                      >
                        <td className="py-2.5 px-2 text-center font-bold text-gray-500">
                          {idx + 1}
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="font-extrabold text-gray-800">{d.nama}</div>
                          <div className="text-[10px] text-gray-500 font-mono">NIP. {d.nip}</div>
                          <div className="text-[10px] text-gray-600 truncate max-w-xs">
                            {d.jabatan}
                          </div>
                        </td>
                        <td className="py-2.5 px-2 text-center">
                          <span className="font-bold text-gray-700 block">{d.golongan}</span>
                          <span className="text-[9px] text-gray-400 font-semibold uppercase">
                            {d.jenisKepegawaian}
                          </span>
                        </td>

                        {/* Hak Awal */}
                        <td className="py-2 px-1 text-center font-semibold text-gray-600">
                          {d.hakN2}
                        </td>
                        <td className="py-2 px-1 text-center font-semibold text-gray-600">
                          {d.hakN1}
                        </td>
                        <td className="py-2 px-1 text-center font-semibold text-gray-600">
                          {d.hakN}
                        </td>
                        <td className="py-2 px-1 text-center font-black bg-gray-100 text-gray-800">
                          {d.totalHakAwal}
                        </td>

                        {/* Diambil */}
                        <td className="py-2 px-1 text-center font-semibold text-gray-600">
                          {d.diambilN2}
                        </td>
                        <td className="py-2 px-1 text-center font-semibold text-gray-600">
                          {d.diambilN1}
                        </td>
                        <td className="py-2 px-1 text-center font-semibold text-gray-600">
                          {d.diambilN}
                        </td>
                        <td className="py-2 px-1 text-center font-black bg-blue-50 text-blue-800">
                          {d.totalTahunanDiambil}
                        </td>

                        {/* Sisa 31 Des */}
                        <td
                          className={`py-2 px-1 text-center font-black ${
                            d.sisaN2 > 0
                              ? 'bg-red-100 text-red-700 font-extrabold ring-1 ring-red-300'
                              : 'text-gray-300'
                          }`}
                        >
                          {d.sisaN2 > 0 ? d.sisaN2 : '-'}
                        </td>
                        <td className="py-2 px-1 text-center font-semibold text-gray-700">
                          {d.sisaN1}
                        </td>
                        <td className="py-2 px-1 text-center font-semibold text-gray-700">
                          {d.sisaN}
                        </td>
                        <td className="py-2 px-1 text-center font-black bg-emerald-50 text-emerald-800 text-sm">
                          {d.totalSisaDesember}
                        </td>

                        {/* Proyeksi Tahun Baru */}
                        <td className="py-2 px-1 text-center font-semibold text-gray-600">
                          {d.proyeksiTahunDepan.hakBaruN}
                        </td>
                        <td className="py-2 px-1 text-center font-semibold text-gray-600">
                          {d.proyeksiTahunDepan.carryN1}
                        </td>
                        <td
                          className="py-2 px-1 text-center font-semibold text-gray-600"
                          title={
                            (d.jenisKepegawaian || '').toUpperCase() === 'PPPK'
                              ? 'PPPK hanya mengakumulasi N-1 paling banyak 6 hari (N-2 tidak berlaku)'
                              : 'Maksimal 6 hari dari sisa N-1'
                          }
                        >
                          {d.proyeksiTahunDepan.carryN2}
                        </td>
                        <td className="py-2 px-1 text-center font-black bg-orange-50 text-[#B55A30] text-sm">
                          {d.proyeksiTahunDepan.totalHakProyeksi}
                        </td>

                        {/* Sisa Lainnya */}
                        <td className="py-2 px-1 text-center text-gray-600 font-medium">
                          {d.sisaSakit}
                        </td>
                        <td className="py-2 px-1 text-center text-gray-600 font-medium">
                          {d.sisaPenting}
                        </td>
                        <td className="py-2 px-1 text-center text-gray-600 font-medium">
                          {d.sisaBesar}
                        </td>
                        <td className="py-2 px-1 text-center text-gray-600 font-medium">
                          {d.sisaMelahirkan}
                        </td>

                        {/* Status Catatan */}
                        <td className="py-2.5 px-3 text-[11px] font-semibold">
                          {d.cutiHangus > 0 ? (
                            <span className="inline-flex items-center gap-1 text-red-700 bg-red-100/70 px-2 py-0.5 rounded-md">
                              <AlertTriangle className="w-3 h-3 text-red-600 shrink-0" />
                              {d.catatan}
                            </span>
                          ) : d.totalTahunanDiambil === 0 ? (
                            <span className="inline-flex items-center gap-1 text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md">
                              <Info className="w-3 h-3 text-amber-600 shrink-0" />
                              {d.catatan}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                              {d.catatan}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
                {filteredSisaDesember.length > 0 && (
                  <tfoot>
                    <tr className="bg-gray-100 font-black text-gray-800 border-t-2 border-gray-300 text-center">
                      <td colSpan="3" className="py-3 px-3 text-right uppercase tracking-wider">
                        TOTAL KESELURUHAN APARATUR:
                      </td>
                      <td className="py-3 px-1 text-gray-700">
                        {dataSisaDesember?.data.reduce((a, b) => a + b.hakN2, 0)}
                      </td>
                      <td className="py-3 px-1 text-gray-700">
                        {dataSisaDesember?.data.reduce((a, b) => a + b.hakN1, 0)}
                      </td>
                      <td className="py-3 px-1 text-gray-700">
                        {dataSisaDesember?.data.reduce((a, b) => a + b.hakN, 0)}
                      </td>
                      <td className="py-3 px-1 font-black bg-gray-200">
                        {dataSisaDesember?.totalHakSemua}
                      </td>

                      <td className="py-3 px-1 text-gray-700">
                        {dataSisaDesember?.data.reduce((a, b) => a + b.diambilN2, 0)}
                      </td>
                      <td className="py-3 px-1 text-gray-700">
                        {dataSisaDesember?.data.reduce((a, b) => a + b.diambilN1, 0)}
                      </td>
                      <td className="py-3 px-1 text-gray-700">
                        {dataSisaDesember?.data.reduce((a, b) => a + b.diambilN, 0)}
                      </td>
                      <td className="py-3 px-1 font-black bg-blue-100 text-blue-900">
                        {dataSisaDesember?.totalDiambilSemua}
                      </td>

                      <td className="py-3 px-1 font-black bg-red-100 text-red-700">
                        {dataSisaDesember?.totalHangusSemua}
                      </td>
                      <td className="py-3 px-1 text-gray-700">
                        {dataSisaDesember?.data.reduce((a, b) => a + b.sisaN1, 0)}
                      </td>
                      <td className="py-3 px-1 text-gray-700">
                        {dataSisaDesember?.data.reduce((a, b) => a + b.sisaN, 0)}
                      </td>
                      <td className="py-3 px-1 font-black bg-emerald-100 text-emerald-900 text-sm">
                        {dataSisaDesember?.totalSisaSemua}
                      </td>

                      <td colSpan="3" className="py-3 px-1 text-gray-600 font-bold">
                        Bawa ke Tahun Depan: {dataSisaDesember?.totalDibawaSemua}
                      </td>
                      <td className="py-3 px-1 font-black bg-[#B55A30] text-white text-sm">
                        {dataSisaDesember?.totalProyeksiSemua}
                      </td>

                      <td colSpan="4" className="py-3 px-1 text-gray-500 font-normal">
                        -
                      </td>
                      <td className="py-3 px-3 text-left font-bold text-gray-600">
                        {dataSisaDesember?.totalPegawai} Aparatur Terdata
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
          </ScrollableTableWrapper>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. TAMPILAN RESMI CETAK (PRINT-ONLY LAYOUT KOP SATUAN KERJA DINAMIS)     */}
      {/* ========================================================================= */}
      <div className="hidden print-only text-black">
        {/* KOP RESMI SATUAN KERJA */}
        <div className="flex items-center gap-4 pb-3 border-b-2 border-black mb-4">
          <CourtLogo
            logoInstansi={appSettings?.logoInstansi}
            namaInstansi={namaInstansi}
            size={56}
            className="w-16 h-16 object-contain shrink-0"
          />
          <div className="text-center flex-1">
            {kopBaris1 && (
              <h3 className="text-xs font-bold uppercase tracking-wider">
                {kopBaris1}
              </h3>
            )}
            {kopBaris2 && (
              <h3 className="text-xs font-bold uppercase tracking-wider">
                {kopBaris2}
              </h3>
            )}
            <h3 className="text-xs font-bold uppercase tracking-wider">
              {namaPta}
            </h3>
            <h2 className="text-base font-black uppercase tracking-wide">
              {namaInstansi}
            </h2>
            <p className="text-[9px] text-gray-600">
              {alamatInstansi}
            </p>
            {kontakInstansi && (
              <p className="text-[9px] text-gray-600">
                {kontakInstansi}
              </p>
            )}
          </div>
        </div>

        {/* JUDUL DOKUMEN CETAK */}
        <div className="text-center mb-4">
          <h1 className="text-sm font-black uppercase tracking-wide underline">
            {activeSubTab === 'bulanan'
              ? `REKAPITULASI CUTI PEGAWAI PER BULAN & TAHUN ${tahun}`
              : `REKAPITULASI SISA CUTI AKHIR DESEMBER TAHUN ${tahun}`}
          </h1>
          <p className="text-[10px] italic mt-0.5">
            {activeSubTab === 'bulanan'
              ? `Periode Tahun Anggaran ${tahun} — Kanal Layanan Informasi Kepegawaian untuk Cuti (KlikCuti)`
              : `Posisi Hak Cuti, Sisa Akhir Tahun & Proyeksi Tahun ${Number(tahun) + 1} Berdasarkan Peraturan BKN No. 24/2017 & PP No. 7 Tahun 2022 Pasal 7 Ayat (2)`}
          </p>
        </div>

        {/* TABEL CETAK TAB 1 */}
        {activeSubTab === 'bulanan' && (
          <table className="w-full text-left border border-black text-[9px] mb-6">
            <thead>
              <tr className="bg-gray-200 border-b border-black font-bold text-center">
                <th className="border border-black py-1.5 px-1 w-6">No</th>
                <th className="border border-black py-1.5 px-2 text-left">NIP & Nama Pegawai</th>
                <th className="border border-black py-1.5 px-2 text-left">Jabatan</th>
                <th className="border border-black py-1.5 px-1">Jan</th>
                <th className="border border-black py-1.5 px-1">Feb</th>
                <th className="border border-black py-1.5 px-1">Mar</th>
                <th className="border border-black py-1.5 px-1">Apr</th>
                <th className="border border-black py-1.5 px-1">Mei</th>
                <th className="border border-black py-1.5 px-1">Jun</th>
                <th className="border border-black py-1.5 px-1">Jul</th>
                <th className="border border-black py-1.5 px-1">Ags</th>
                <th className="border border-black py-1.5 px-1">Sep</th>
                <th className="border border-black py-1.5 px-1">Okt</th>
                <th className="border border-black py-1.5 px-1">Nov</th>
                <th className="border border-black py-1.5 px-1">Des</th>
                <th className="border border-black py-1.5 px-1 font-black">Total</th>
              </tr>
            </thead>
            <tbody>
              {filteredMatriks.map((m, idx) => (
                <tr key={m.nip} className="border-b border-black">
                  <td className="border border-black py-1 px-1 text-center">{idx + 1}</td>
                  <td className="border border-black py-1 px-2">
                    <span className="font-bold block">{m.nama}</span>
                    <span className="text-[8px] font-mono">NIP. {m.nip}</span>
                  </td>
                  <td className="border border-black py-1 px-2">{m.jabatan}</td>
                  {m.months.map((val, bIdx) => (
                    <td key={bIdx} className="border border-black py-1 px-1 text-center font-bold">
                      {val > 0 ? val : '-'}
                    </td>
                  ))}
                  <td className="border border-black py-1 px-1 text-center font-black bg-gray-100">
                    {m.totalHari}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-black font-black bg-gray-200 text-center">
                <td colSpan="3" className="border border-black py-1.5 px-2 text-right">
                  TOTAL HARI CUTI:
                </td>
                {dataBulanan?.distribusiBulan?.map((b) => (
                  <td key={b.bulanIndex} className="border border-black py-1.5 px-1">
                    {b.totalHari > 0 ? b.totalHari : '-'}
                  </td>
                ))}
                <td className="border border-black py-1.5 px-1 font-black">
                  {dataBulanan?.totalHari || 0}
                </td>
              </tr>
            </tfoot>
          </table>
        )}

        {/* TABEL CETAK TAB 2 (SISA CUTI DESEMBER) */}
        {activeSubTab === 'sisa_desember' && (
          <table className="w-full text-left border border-black text-[8px] mb-6">
            <thead>
              <tr className="bg-gray-200 border-b border-black font-bold text-center">
                <th rowSpan="2" className="border border-black py-1 px-1 w-5">
                  No
                </th>
                <th rowSpan="2" className="border border-black py-1 px-2 text-left">
                  Nama Pegawai & NIP
                </th>
                <th rowSpan="2" className="border border-black py-1 px-1">
                  Gol
                </th>
                <th colSpan="3" className="border border-black py-1 px-1">
                  Hak Cuti ({tahun})
                </th>
                <th colSpan="3" className="border border-black py-1 px-1">
                  Diambil ({tahun})
                </th>
                <th colSpan="4" className="border border-black py-1 px-1 bg-gray-300">
                  Sisa per 31 Des {tahun}
                </th>
                <th colSpan="4" className="border border-black py-1 px-1">
                  Proyeksi Tahun {Number(tahun) + 1}
                </th>
                <th rowSpan="2" className="border border-black py-1 px-2 text-left">
                  Keterangan
                </th>
              </tr>
              <tr className="bg-gray-100 border-b border-black font-bold text-center text-[7.5px]">
                <th className="border border-black py-1 px-1">N-2</th>
                <th className="border border-black py-1 px-1">N-1</th>
                <th className="border border-black py-1 px-1">N</th>

                <th className="border border-black py-1 px-1">N-2</th>
                <th className="border border-black py-1 px-1">N-1</th>
                <th className="border border-black py-1 px-1">N</th>

                <th className="border border-black py-1 px-1 text-red-700">N-2 (Hangus)</th>
                <th className="border border-black py-1 px-1">N-1</th>
                <th className="border border-black py-1 px-1">N</th>
                <th className="border border-black py-1 px-1 font-black bg-gray-200">Total</th>

                <th className="border border-black py-1 px-1">Hak Baru</th>
                <th className="border border-black py-1 px-1">Dari N</th>
                <th className="border border-black py-1 px-1">Dari N-1</th>
                <th className="border border-black py-1 px-1 font-black bg-gray-200">Total</th>
              </tr>
            </thead>
            <tbody>
              {filteredSisaDesember.map((d, idx) => (
                <tr key={d.nip} className="border-b border-black">
                  <td className="border border-black py-1 px-1 text-center">{idx + 1}</td>
                  <td className="border border-black py-1 px-2">
                    <span className="font-bold block">{d.nama}</span>
                    <span className="text-[7px] font-mono">NIP. {d.nip}</span>
                  </td>
                  <td className="border border-black py-1 px-1 text-center">{d.golongan}</td>

                  <td className="border border-black py-1 px-1 text-center">{d.hakN2}</td>
                  <td className="border border-black py-1 px-1 text-center">{d.hakN1}</td>
                  <td className="border border-black py-1 px-1 text-center">{d.hakN}</td>

                  <td className="border border-black py-1 px-1 text-center">{d.diambilN2}</td>
                  <td className="border border-black py-1 px-1 text-center">{d.diambilN1}</td>
                  <td className="border border-black py-1 px-1 text-center">{d.diambilN}</td>

                  <td className="border border-black py-1 px-1 text-center font-bold text-red-700">
                    {d.sisaN2 > 0 ? d.sisaN2 : '-'}
                  </td>
                  <td className="border border-black py-1 px-1 text-center">{d.sisaN1}</td>
                  <td className="border border-black py-1 px-1 text-center">{d.sisaN}</td>
                  <td className="border border-black py-1 px-1 text-center font-black bg-gray-100">
                    {d.totalSisaDesember}
                  </td>

                  <td className="border border-black py-1 px-1 text-center">
                    {d.proyeksiTahunDepan.hakBaruN}
                  </td>
                  <td className="border border-black py-1 px-1 text-center">
                    {d.proyeksiTahunDepan.carryN1}
                  </td>
                  <td className="border border-black py-1 px-1 text-center">
                    {d.proyeksiTahunDepan.carryN2}
                  </td>
                  <td className="border border-black py-1 px-1 text-center font-black bg-gray-100">
                    {d.proyeksiTahunDepan.totalHakProyeksi}
                  </td>

                  <td className="border border-black py-1 px-2 text-[7.5px]">{d.catatan}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* TANDA TANGAN PENGESAHAN */}
        <div className="grid grid-cols-3 gap-6 pt-4 text-center text-[10px]">
          <div>
            <p>Mengetahui,</p>
            <p className="font-bold">Sekretaris {namaInstansi}</p>
            <div className="h-16" />
            <p className="font-bold underline">{penandatangan.sekretaris.nama}</p>
            <p>NIP. {penandatangan.sekretaris.nip}</p>
          </div>

          <div>
            <p>&nbsp;</p>
            <p className="font-bold">Kasubbag Kepegawaian & Ortala</p>
            <div className="h-16" />
            <p className="font-bold underline">{penandatangan.kasubbag.nama}</p>
            <p>NIP. {penandatangan.kasubbag.nip}</p>
          </div>

          <div>
            <p>{kotaInstansi}, {activeSubTab === 'sisa_desember' ? `31 Desember ${tahun}` : tanggalHariIniFormatted}</p>
            <p className="font-bold">Pengelola Cuti / Analis SDM Aparatur</p>
            <div className="h-16" />
            <p className="font-bold underline">{penandatangan.analis.nama}</p>
            <p>NIP. {penandatangan.analis.nip}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
