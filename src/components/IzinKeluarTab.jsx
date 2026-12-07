import React, { useState, useEffect, useMemo } from 'react'
import { createPortal } from 'react-dom'
import {
  DoorOpen,
  Scale,
  Briefcase,
  User,
  Clock,
  Calendar,
  MapPin,
  Printer,
  History,
  FilePlus2,
  Trash2,
  RefreshCw,
  CheckCircle2,
  MessageCircle,
  Search,
  Database,
  Copy,
  Check
} from 'lucide-react'
import confetti from 'canvas-confetti'
import Swal from 'sweetalert2'
import {
  getFormDataPengajuan,
  getDaftarPegawai,
  getOptionsPersetujuan,
  getIzinKeluarList,
  submitIzinKeluar,
  deleteIzinKeluar,
  IZIN_KELUAR_SCHEMA_SQL
} from '../services/api'
import { cleanNip, toInputDate } from '../lib/utils'
import CetakIzinKeluar from './CetakIzinKeluar'

const JENIS_KEPERLUAN_OPTIONS = [
  'Kepentingan Pribadi',
  'Keperluan Keluarga Mendesak',
  'Kesehatan / Berobat',
  'Urusan Perbankan / Administrasi',
  'Dinas / Tugas Luar Kantor',
  'Lainnya'
]

function hitungDurasiLabel(jamMulai, jamSelesai) {
  if (!jamMulai || !jamSelesai) return ''
  const [h1, m1] = String(jamMulai).split(':').map(Number)
  const [h2, m2] = String(jamSelesai).split(':').map(Number)
  if ([h1, m1, h2, m2].some(isNaN)) return ''
  const diff = h2 * 60 + m2 - (h1 * 60 + m1)
  if (diff <= 0) return 'Jam kembali harus lebih akhir dari jam keluar'
  const j = Math.floor(diff / 60)
  const m = diff % 60
  if (j > 0 && m > 0) return `${j} jam ${m} menit`
  if (j > 0) return `${j} jam`
  return `${m} menit`
}

export default function IzinKeluarTab({ kategori = 'Hakim', user, onNavigate, appSettings }) {
  const activeKategori = kategori === 'ASN' ? 'ASN' : 'Hakim'
  const isHakimTab = activeKategori === 'Hakim'
  const isAdmin = user?.role === 'admin'
  const namaInstansi = appSettings?.namaInstansi || 'Pengadilan Agama'
  const today = toInputDate(new Date())

  // View State ('form' | 'riwayat') & Print Mode
  const [subView, setSubView] = useState('form')
  const [printItem, setPrintItem] = useState(null)

  // Data Riwayat
  const [riwayatList, setRiwayatList] = useState([])
  const [loadingRiwayat, setLoadingRiwayat] = useState(true)
  const [searchRiwayat, setSearchRiwayat] = useState('')
  const [needsTableSetup, setNeedsTableSetup] = useState(false)
  const [copiedSql, setCopiedSql] = useState(false)

  // Data Master Pegawai & Pejabat Pemberi Izin
  const [daftarPegawai, setDaftarPegawai] = useState([])
  const [listPejabatPemberi, setListPejabatPemberi] = useState([])
  const [listAtasanPNS, setListAtasanPNS] = useState([])
  const [listAtasanPPPK, setListAtasanPPPK] = useState([])

  // Form State
  const [nip, setNip] = useState(isAdmin ? '' : user?.username || '')
  const [nama, setNama] = useState('')
  const [jabatan, setJabatan] = useState('')
  const [golongan, setGolongan] = useState('')
  const [unit, setUnit] = useState(namaInstansi)
  const [jenisKepegawaian, setJenisKepegawaian] = useState('PNS')
  const [hp, setHp] = useState('')

  const [tanggalIzin, setTanggalIzin] = useState(today)
  const [jamKeluar, setJamKeluar] = useState('10:00')
  const [jamKembali, setJamKembali] = useState('12:00')
  const [jenisKeperluan, setJenisKeperluan] = useState('Kepentingan Pribadi')
  const [tujuanLokasi, setTujuanLokasi] = useState('')
  const [keperluan, setKeperluan] = useState('')

  const [manualPejabat, setManualPejabat] = useState(false)
  const [namaPejabat, setNamaPejabat] = useState('')
  const [nipPejabat, setNipPejabat] = useState('')
  const [jabatanPejabat, setJabatanPejabat] = useState(
    isHakimTab ? 'Ketua Pengadilan Agama' : 'Atasan Langsung'
  )

  const [isLoadingPegawai, setIsLoadingPegawai] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [suksesModal, setSuksesModal] = useState(null)

  // Load Options & Daftar Pegawai
  useEffect(() => {
    let mounted = true
    const loadMaster = async () => {
      const [opts, pegList] = await Promise.all([
        getOptionsPersetujuan(),
        isAdmin ? getDaftarPegawai() : Promise.resolve([])
      ])
      if (!mounted) return
      setListPejabatPemberi(opts?.pejabat || [])
      setListAtasanPNS(opts?.atasanPNS || [])
      setListAtasanPPPK(opts?.atasanPPPK || [])
      setDaftarPegawai(pegList || [])
    }
    loadMaster()
    return () => {
      mounted = false
    }
  }, [isAdmin])

  // Load Riwayat Izin Keluar sesuai kategori
  const loadRiwayat = async () => {
    setLoadingRiwayat(true)
    const res = await getIzinKeluarList(activeKategori)
    setRiwayatList(res?.items || [])
    setNeedsTableSetup(Boolean(res?.needsTableSetup))
    setLoadingRiwayat(false)
  }

  useEffect(() => {
    setPrintItem(null)
    loadRiwayat()
  }, [activeKategori, user?.username])

  // Update default jabatan pejabat saat ganti kategori (Hakim vs ASN)
  useEffect(() => {
    if (!namaPejabat) {
      setJabatanPejabat(isHakimTab ? 'Ketua Pengadilan Agama' : 'Atasan Langsung')
    }
  }, [isHakimTab])

  // Fetch data pemohon dari NIP
  const fetchPegawai = async (targetNip, targetDate) => {
    const cleanN = cleanNip(targetNip)
    if (!cleanN) return
    setIsLoadingPegawai(true)
    const data = await getFormDataPengajuan(cleanN, targetDate || today)
    setIsLoadingPegawai(false)

    if (data) {
      setNip(data.nip)
      setNama(data.nama)
      setJabatan(data.jabatan)
      setGolongan(data.golongan)
      setUnit(data.unit || namaInstansi)
      setJenisKepegawaian(data.jenis_kepegawaian || 'PNS')
      if (data.hp) setHp(data.hp)
    } else {
      setNama('NIP Tidak Ditemukan')
      setJabatan('-')
      setGolongan('-')
    }
  }

  useEffect(() => {
    if (!isAdmin && user?.username) {
      fetchPegawai(user.username, tanggalIzin)
    }
  }, [user?.username, isAdmin])

  // Daftar opsi Pejabat Pemberi Izin gabungan sesuai kategori
  const opsiPejabatGabungan = useMemo(() => {
    const map = new Map()
    const pegMap = new Map((daftarPegawai || []).map((p) => [cleanNip(p.nip), p]))

    const addOpt = (item, defaultRoleLabel) => {
      if (!item?.nama) return
      const key = cleanNip(item.nip) || item.nama.toLowerCase()
      if (map.has(key)) return
      const foundPeg = pegMap.get(cleanNip(item.nip))
      map.set(key, {
        nama: item.nama,
        nip: cleanNip(item.nip || ''),
        jabatan: foundPeg?.jabatan || defaultRoleLabel
      })
    }

    if (isHakimTab) {
      ;(listPejabatPemberi || []).forEach((p) => addOpt(p, 'Ketua / Pimpinan Pengadilan Agama'))
      ;(listAtasanPNS || []).forEach((p) => addOpt(p, 'Pimpinan / Atasan'))
    } else {
      const primaryAtasan = jenisKepegawaian === 'PPPK' ? listAtasanPPPK : listAtasanPNS
      ;(primaryAtasan || []).forEach((p) => addOpt(p, 'Atasan Langsung'))
      ;(listAtasanPNS || []).forEach((p) => addOpt(p, 'Atasan Langsung PNS'))
      ;(listAtasanPPPK || []).forEach((p) => addOpt(p, 'Atasan Langsung PPPK'))
      ;(listPejabatPemberi || []).forEach((p) => addOpt(p, 'Pejabat Pemberi Izin'))
    }
    return Array.from(map.values())
  }, [isHakimTab, jenisKepegawaian, listPejabatPemberi, listAtasanPNS, listAtasanPPPK, daftarPegawai])

  // Urutkan daftar pegawai untuk Admin: Hakim di atas saat tab Hakim, Non-Hakim di atas saat tab ASN
  const sortedPegawaiForAdmin = useMemo(() => {
    if (!isAdmin) return []
    return [...(daftarPegawai || [])].sort((a, b) => {
      const aHakim = String(a.jabatan || '').toLowerCase().includes('hakim')
      const bHakim = String(b.jabatan || '').toLowerCase().includes('hakim')
      if (isHakimTab) {
        if (aHakim !== bHakim) return aHakim ? -1 : 1
      } else {
        if (aHakim !== bHakim) return aHakim ? 1 : -1
      }
      return String(a.nama_pegawai || '').localeCompare(String(b.nama_pegawai || ''))
    })
  }, [daftarPegawai, isAdmin, isHakimTab])

  const handleSelectPejabat = (selectedNama) => {
    setNamaPejabat(selectedNama)
    const found = opsiPejabatGabungan.find((o) => o.nama === selectedNama)
    if (found) {
      setNipPejabat(found.nip || '')
      setJabatanPejabat(found.jabatan || (isHakimTab ? 'Ketua Pengadilan Agama' : 'Atasan Langsung'))
    }
  }

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(IZIN_KELUAR_SCHEMA_SQL)
      setCopiedSql(true)
      setTimeout(() => setCopiedSql(false), 2500)
    } catch {
      Swal.fire('Info SQL', 'Silakan salin skrip tabel izin_keluar dari file schema.sql.', 'info')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!nip || !nama || nama.includes('Tidak Ditemukan')) {
      return Swal.fire('Perhatian', 'Data pemohon (NIP dan Nama) belum valid.', 'warning')
    }
    if (!tanggalIzin) {
      return Swal.fire('Perhatian', 'Tanggal izin keluar wajib diisi.', 'warning')
    }
    if (!jamKeluar || !jamKembali || jamKembali <= jamKeluar) {
      return Swal.fire('Perhatian', 'Jam kembali harus lebih akhir daripada jam keluar.', 'warning')
    }
    if (!keperluan.trim()) {
      return Swal.fire('Perhatian', 'Uraian keperluan izin keluar wajib diisi.', 'warning')
    }
    if (!namaPejabat.trim()) {
      return Swal.fire('Perhatian', 'Harap pilih atau isi Pejabat Pemberi Izin.', 'warning')
    }

    setIsSubmitting(true)
    const res = await submitIzinKeluar({
      kategori: activeKategori,
      tanggalIzin,
      nip: isAdmin ? nip : user?.username,
      nama,
      jabatan,
      golongan,
      unit,
      jenisKepegawaian,
      jamKeluar,
      jamKembali,
      jenisKeperluan,
      tujuanLokasi,
      keperluan,
      hp,
      namaPejabat,
      nipPejabat,
      jabatanPejabat
    })
    setIsSubmitting(false)

    if (res.success && res.item) {
      try {
        confetti({ particleCount: 65, spread: 65, origin: { y: 0.6 } })
      } catch {}
      setNeedsTableSetup(Boolean(res.needsTableSetup))
      await loadRiwayat()
      setSuksesModal({
        item: res.item,
        pesanWa: res.pesanWa || ''
      })
      setTujuanLokasi('')
      setKeperluan('')
    } else {
      Swal.fire('Gagal Menyimpan', res.message || 'Terjadi kesalahan saat menyimpan izin keluar.', 'error')
    }
  }

  const handleDelete = (item) => {
    Swal.fire({
      title: 'Hapus Catatan Izin Keluar?',
      text: `${item.nama} (${item.tanggalDisplay}, ${item.jamKeluar} - ${item.jamKembali} WIB)`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Ya, Hapus',
      cancelButtonText: 'Batal',
      confirmButtonColor: '#dc2626'
    }).then(async (r) => {
      if (r.isConfirmed) {
        const res = await deleteIzinKeluar(item.id_izin)
        if (res.success) {
          await loadRiwayat()
          Swal.fire({ title: 'Terhapus', text: res.message, icon: 'success', timer: 1600, showConfirmButton: false })
        } else {
          Swal.fire('Gagal', res.message || 'Tidak dapat menghapus data.', 'error')
        }
      }
    })
  }

  const filteredRiwayat = useMemo(() => {
    const q = searchRiwayat.trim().toLowerCase()
    if (!q) return riwayatList
    return riwayatList.filter(
      (r) =>
        String(r.nama || '').toLowerCase().includes(q) ||
        String(r.nip || '').toLowerCase().includes(q) ||
        String(r.keperluan || '').toLowerCase().includes(q) ||
        String(r.tujuanLokasi || '').toLowerCase().includes(q)
    )
  }, [riwayatList, searchRiwayat])

  const durasiLabel = hitungDurasiLabel(jamKeluar, jamKembali)
  const isDurasiInvalid = Boolean(jamKeluar && jamKembali && jamKembali <= jamKeluar)

  // Jika sedang dalam mode Cetak Surat
  if (printItem) {
    return (
      <div className="max-w-5xl mx-auto animate-fade-in">
        <CetakIzinKeluar
          dataIzin={printItem}
          appSettings={appSettings}
          onBack={() => setPrintItem(null)}
        />
      </div>
    )
  }

  return (
    <div className="space-y-4 max-w-4xl mx-auto animate-fade-in">
      {/* Header Banner + Tab Switcher Hakim / ASN */}
      <div className="bg-gradient-to-r from-[#1A3B2B] via-[#224B38] to-[#1A3B2B] text-white rounded-3xl p-5 sm:p-6 shadow-lg border border-emerald-900/50 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#B55A30] text-white text-[10px] font-black tracking-wider uppercase shadow-xs">
              <DoorOpen className="w-3.5 h-3.5" />
              <span>Layanan Izin Keluar Kantor</span>
            </div>
            <h2 className="text-lg sm:text-xl font-black tracking-tight">
              {isHakimTab ? 'Izin Keluar Hakim' : 'Izin Keluar ASN (PNS & PPPK)'}
            </h2>
            <p className="text-xs text-emerald-100/90 leading-relaxed max-w-2xl">
              {isHakimTab
                ? 'Catat keperluan meninggalkan kantor sementara bagi Hakim dan langsung cetak Surat Izin Keluar resmi tanpa menunggu approval Admin.'
                : 'Catat keperluan meninggalkan kantor sementara bagi ASN (PNS/PPPK) dan langsung cetak Surat Izin Keluar resmi tanpa menunggu approval Admin.'}
            </p>
          </div>
        </div>

        {/* Sub-menu Switcher Hakim / ASN di dalam halaman */}
        <div className="grid grid-cols-2 gap-2 bg-[#0f291e]/70 p-1.5 rounded-2xl border border-white/10">
          <button
            type="button"
            onClick={() => onNavigate && onNavigate('izin-keluar-hakim')}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-extrabold transition cursor-pointer ${
              isHakimTab
                ? 'bg-[#B55A30] text-white shadow-md'
                : 'text-emerald-100 hover:bg-white/10'
            }`}
          >
            <Scale className="w-4 h-4" />
            <span>Izin Keluar Hakim</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate && onNavigate('izin-keluar-asn')}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-extrabold transition cursor-pointer ${
              !isHakimTab
                ? 'bg-[#B55A30] text-white shadow-md'
                : 'text-emerald-100 hover:bg-white/10'
            }`}
          >
            <Briefcase className="w-4 h-4" />
            <span>Izin Keluar ASN</span>
          </button>
        </div>
      </div>

      {/* Info Admin jika tabel izin_keluar belum dibuat di Supabase */}
      {isAdmin && needsTableSetup && (
        <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 text-xs text-amber-950 space-y-2 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-start gap-2">
              <Database className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-extrabold">Tabel Supabase `izin_keluar` Belum Dibuat</p>
                <p className="text-[11px] text-amber-900">
                  Data sementara tersimpan di perangkat lokal dan tetap bisa langsung dicetak. Agar tersinkron antar perangkat via Supabase Cloud, jalankan SQL tabel <code>izin_keluar</code> di Supabase SQL Editor.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopySql}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-[11px] font-bold shrink-0 cursor-pointer transition active:scale-95"
            >
              {copiedSql ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedSql ? 'SQL Disalin!' : 'Salin SQL Tabel'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Switcher Sub-View: Form vs Riwayat & Cetak */}
      <div className="flex items-center justify-between gap-2 bg-white p-1.5 rounded-2xl border border-gray-200 shadow-xs">
        <div className="flex items-center gap-1.5 flex-1">
          <button
            type="button"
            onClick={() => setSubView('form')}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
              subView === 'form'
                ? 'bg-[#1A3B2B] text-white shadow-sm'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <FilePlus2 className="w-4 h-4" />
            <span>Buat Izin Keluar {activeKategori}</span>
          </button>
          <button
            type="button"
            onClick={() => setSubView('riwayat')}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
              subView === 'riwayat'
                ? 'bg-[#1A3B2B] text-white shadow-sm'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <History className="w-4 h-4" />
            <span>Riwayat & Cetak</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${
                subView === 'riwayat' ? 'bg-[#B55A30] text-white' : 'bg-gray-200 text-gray-700'
              }`}
            >
              {riwayatList.length}
            </span>
          </button>
        </div>
      </div>

      {/* KONTEN 1: FORM PENGAJUAN IZIN KELUAR */}
      {subView === 'form' && (
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* BAGIAN A: IDENTITAS PEMOHON */}
          <div className="bg-white p-4 md:p-5 rounded-2xl shadow-xs border border-gray-100 space-y-3">
            <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
              <User className="w-4 h-4 text-[#B55A30]" />
              <h3 className="text-xs font-black text-[#B55A30] uppercase tracking-wider">
                A. Identitas {isHakimTab ? 'Hakim Pemohon' : 'ASN Pemohon'}
              </h3>
            </div>

            {isAdmin && sortedPegawaiForAdmin.length > 0 && (
              <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-3 text-xs space-y-1.5">
                <label className="block font-bold text-blue-950">
                  Pilih Cepat dari Master Data ({isHakimTab ? 'Prioritas Hakim' : 'Pegawai ASN'}):
                </label>
                <select
                  value={cleanNip(nip)}
                  onChange={(e) => {
                    const val = e.target.value
                    setNip(val)
                    if (val) fetchPegawai(val, tanggalIzin)
                  }}
                  className="w-full p-2.5 rounded-xl border border-blue-300 bg-white text-xs font-bold text-gray-800 focus:ring-2 focus:ring-blue-400"
                >
                  <option value="">-- Pilih Nama / NIP --</option>
                  {sortedPegawaiForAdmin.map((p) => (
                    <option key={p.nip} value={cleanNip(p.nip)}>
                      {p.nama_pegawai} — {p.jabatan || p.jenis_kepegawaian} ({p.nip})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  NIP {isAdmin ? '(Admin: Dapat ketik NIP)' : '(Otomatis sesuai akun login)'}
                </label>
                <input
                  type="text"
                  value={isAdmin ? nip : user?.username || ''}
                  onChange={(e) => isAdmin && setNip(e.target.value)}
                  onBlur={() => fetchPegawai(isAdmin ? nip : user?.username, tanggalIzin)}
                  readOnly={!isAdmin}
                  disabled={!isAdmin}
                  placeholder="Ketik 18 digit NIP..."
                  className={`w-full p-2.5 rounded-xl border text-xs font-mono font-bold ${
                    isAdmin
                      ? 'border-blue-300 bg-white focus:ring-2 focus:ring-blue-400'
                      : 'border-gray-200 bg-gray-100 text-gray-600 cursor-not-allowed'
                  }`}
                  required
                />
                {isLoadingPegawai && (
                  <span className="text-[10px] text-blue-600 animate-pulse mt-0.5 block">Memuat profil...</span>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">Nomor WhatsApp Aktif</label>
                <input
                  type="tel"
                  value={hp}
                  onChange={(e) => setHp(e.target.value)}
                  placeholder="Contoh: 08123456789"
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-white text-xs font-medium focus:ring-2 focus:ring-[#B55A30]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-500 mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  value={nama}
                  readOnly
                  className="w-full p-2.5 rounded-xl border border-gray-200 bg-gray-50 text-gray-800 font-extrabold text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-500 mb-1">Jabatan</label>
                <input
                  type="text"
                  value={jabatan}
                  onChange={(e) => isAdmin && setJabatan(e.target.value)}
                  readOnly={!isAdmin}
                  className={`w-full p-2.5 rounded-xl border text-xs ${
                    isAdmin ? 'border-gray-300 bg-white text-gray-800' : 'border-gray-200 bg-gray-50 text-gray-600'
                  }`}
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-500 mb-1">Pangkat / Golongan</label>
                <input
                  type="text"
                  value={golongan}
                  readOnly
                  className="w-full p-2.5 rounded-xl border border-gray-200 bg-gray-50 text-gray-600 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-500 mb-1">Unit Kerja</label>
                <input
                  type="text"
                  value={unit}
                  readOnly
                  className="w-full p-2.5 rounded-xl border border-gray-200 bg-gray-50 text-gray-600 text-xs"
                />
              </div>
            </div>
          </div>

          {/* BAGIAN B: WAKTU & KEPERLUAN IZIN KELUAR */}
          <div className="bg-white p-4 md:p-5 rounded-2xl shadow-xs border border-gray-100 space-y-3">
            <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
              <Clock className="w-4 h-4 text-[#B55A30]" />
              <h3 className="text-xs font-black text-[#B55A30] uppercase tracking-wider">
                B. Waktu & Keperluan Izin Keluar
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">Tanggal Izin Keluar *</label>
                <input
                  type="date"
                  value={tanggalIzin}
                  onChange={(e) => setTanggalIzin(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-white text-xs font-bold focus:ring-2 focus:ring-[#B55A30]"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">Jam Keluar *</label>
                <input
                  type="time"
                  value={jamKeluar}
                  onChange={(e) => setJamKeluar(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-white text-xs font-bold focus:ring-2 focus:ring-[#B55A30]"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">Perkiraan Jam Kembali *</label>
                <input
                  type="time"
                  value={jamKembali}
                  onChange={(e) => setJamKembali(e.target.value)}
                  className={`w-full p-2.5 rounded-xl border bg-white text-xs font-bold focus:ring-2 ${
                    isDurasiInvalid
                      ? 'border-red-400 focus:ring-red-400'
                      : 'border-gray-300 focus:ring-[#B55A30]'
                  }`}
                  required
                />
              </div>
            </div>

            {durasiLabel && (
              <div
                className={`px-3 py-2 rounded-xl text-[11px] font-bold flex items-center gap-2 border ${
                  isDurasiInvalid
                    ? 'bg-red-50 border-red-200 text-red-700'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                }`}
              >
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <span>{isDurasiInvalid ? durasiLabel : `Perkiraan durasi izin keluar: ${durasiLabel}`}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">Kategori Keperluan *</label>
                <select
                  value={jenisKeperluan}
                  onChange={(e) => setJenisKeperluan(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-white text-xs font-bold focus:ring-2 focus:ring-[#B55A30]"
                >
                  {JENIS_KEPERLUAN_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">Tujuan / Lokasi</label>
                <div className="relative">
                  <MapPin className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={tujuanLokasi}
                    onChange={(e) => setTujuanLokasi(e.target.value)}
                    placeholder="Misal: RSUD / Bank / Kantor Pajak / Sekolah"
                    className="w-full pl-8 pr-3 py-2.5 rounded-xl border border-gray-300 bg-white text-xs font-medium focus:ring-2 focus:ring-[#B55A30]"
                  />
                </div>
              </div>
            </div>

            <div className="text-xs">
              <label className="block text-[11px] font-bold text-gray-700 mb-1">Uraian Keperluan / Alasan *</label>
              <textarea
                rows={3}
                value={keperluan}
                onChange={(e) => setKeperluan(e.target.value)}
                placeholder={
                  isHakimTab
                    ? 'Jelaskan keperluan izin keluar kantor secara singkat dan jelas (tetap memperhatikan jadwal sidang)...'
                    : 'Jelaskan keperluan izin keluar kantor secara singkat dan jelas...'
                }
                className="w-full p-2.5 rounded-xl border border-gray-300 bg-white text-xs focus:ring-2 focus:ring-[#B55A30]"
                required
              />
            </div>
          </div>

          {/* BAGIAN C: PEJABAT PEMBERI IZIN */}
          <div className="bg-white p-4 md:p-5 rounded-2xl shadow-xs border border-gray-100 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#B55A30]" />
                <h3 className="text-xs font-black text-[#B55A30] uppercase tracking-wider">
                  C. Pejabat Pemberi Izin ({isHakimTab ? 'Ketua / Pimpinan PA' : 'Atasan Langsung / Pejabat'})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setManualPejabat((prev) => !prev)}
                className="text-[11px] font-bold text-[#1A3B2B] bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2.5 py-1 rounded-lg cursor-pointer transition"
              >
                {manualPejabat ? 'Pilih dari Daftar Master' : 'Input Pejabat Manual'}
              </button>
            </div>

            {!manualPejabat ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">
                    Pilih Pejabat Pemberi Izin *
                  </label>
                  <select
                    value={namaPejabat}
                    onChange={(e) => handleSelectPejabat(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-gray-300 bg-white text-xs font-bold focus:ring-2 focus:ring-[#B55A30]"
                    required
                  >
                    <option value="">-- Pilih Pejabat Pemberi Izin --</option>
                    {opsiPejabatGabungan.map((o) => (
                      <option key={`${o.nip}-${o.nama}`} value={o.nama}>
                        {o.nama} {o.nip ? `(${o.nip})` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-500 mb-1">NIP Pejabat</label>
                  <input
                    type="text"
                    value={nipPejabat}
                    onChange={(e) => setNipPejabat(e.target.value)}
                    placeholder="NIP Pejabat"
                    className="w-full p-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">Jabatan Pejabat di Surat</label>
                  <input
                    type="text"
                    value={jabatanPejabat}
                    onChange={(e) => setJabatanPejabat(e.target.value)}
                    placeholder={isHakimTab ? 'Ketua Pengadilan Agama' : 'Atasan Langsung'}
                    className="w-full p-2.5 rounded-xl border border-gray-300 bg-white text-xs font-medium focus:ring-2 focus:ring-[#B55A30]"
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">Nama Pejabat *</label>
                  <input
                    type="text"
                    value={namaPejabat}
                    onChange={(e) => setNamaPejabat(e.target.value)}
                    placeholder="Nama lengkap & gelar"
                    className="w-full p-2.5 rounded-xl border border-gray-300 bg-white text-xs font-bold"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">NIP Pejabat</label>
                  <input
                    type="text"
                    value={nipPejabat}
                    onChange={(e) => setNipPejabat(e.target.value)}
                    placeholder="18 digit NIP"
                    className="w-full p-2.5 rounded-xl border border-gray-300 bg-white text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">Jabatan Pejabat</label>
                  <input
                    type="text"
                    value={jabatanPejabat}
                    onChange={(e) => setJabatanPejabat(e.target.value)}
                    placeholder={isHakimTab ? 'Ketua Pengadilan Agama' : 'Sekretaris / Panitera'}
                    className="w-full p-2.5 rounded-xl border border-gray-300 bg-white text-xs"
                  />
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting || isDurasiInvalid}
            className="w-full bg-[#B55A30] hover:bg-[#9E4C27] disabled:bg-gray-400 text-white py-3.5 px-5 rounded-2xl font-black text-xs sm:text-sm shadow-lg flex items-center justify-center gap-2 transition active:scale-[0.99] cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Menyimpan Data...</span>
              </>
            ) : (
              <>
                <Printer className="w-4 h-4" />
                <span>Simpan & Siapkan Cetak Surat Izin Keluar {activeKategori}</span>
              </>
            )}
          </button>
        </form>
      )}

      {/* KONTEN 2: RIWAYAT & CETAK ULANG */}
      {subView === 'riwayat' && (
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-2 justify-between items-stretch sm:items-center">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchRiwayat}
                onChange={(e) => setSearchRiwayat(e.target.value)}
                placeholder={`Cari riwayat izin keluar ${activeKategori} (nama, NIP, keperluan, tujuan)...`}
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 bg-white text-xs focus:ring-2 focus:ring-[#B55A30]"
              />
            </div>
            <button
              type="button"
              onClick={loadRiwayat}
              className="flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-50 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingRiwayat ? 'animate-spin' : ''}`} />
              <span>Segarkan</span>
            </button>
          </div>

          {loadingRiwayat ? (
            <div className="bg-white p-8 rounded-2xl text-center text-xs text-gray-400 border border-gray-100">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#B55A30] mb-2" />
              Memuat riwayat izin keluar {activeKategori}...
            </div>
          ) : filteredRiwayat.length === 0 ? (
            <div className="bg-white p-10 rounded-2xl text-center border border-gray-100 space-y-3">
              <div className="w-12 h-12 bg-orange-50 text-[#B55A30] rounded-2xl flex items-center justify-center mx-auto">
                <DoorOpen className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-700">
                  Belum Ada Riwayat Izin Keluar {activeKategori}
                </h3>
                <p className="text-xs text-gray-400 mt-1">
                  Silakan buat pencatatan izin keluar baru untuk langsung mencetak suratnya.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSubView('form')}
                className="px-4 py-2 bg-[#B55A30] text-white rounded-xl text-xs font-bold shadow-md hover:bg-[#9E4C27] transition cursor-pointer"
              >
                Buat Izin Keluar Sekarang
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredRiwayat.map((row) => (
                <div
                  key={row.id_izin}
                  className="bg-white p-4 md:p-5 rounded-2xl shadow-xs border border-gray-100 space-y-3 hover:shadow-md transition"
                >
                  <div className="flex flex-wrap justify-between items-start gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                            row.kategori === 'Hakim'
                              ? 'bg-amber-100 text-amber-900 border border-amber-300'
                              : 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                          }`}
                        >
                          {row.kategori}
                        </span>
                        <span className="text-xs sm:text-sm font-black text-[#1A3B2B]">{row.nama}</span>
                      </div>
                      <p className="text-[11px] text-gray-500 mt-0.5">
                        NIP. <span className="font-mono">{row.nip}</span> • {row.jabatan}
                      </p>
                    </div>

                    <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-full text-[10px] font-black uppercase">
                      <CheckCircle2 className="w-3 h-3" />
                      Siap Cetak
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-gray-50 p-3 rounded-xl border border-gray-100 text-xs">
                    <div className="flex items-center gap-1.5 text-gray-700 font-semibold">
                      <Calendar className="w-4 h-4 text-[#B55A30] shrink-0" />
                      <span>{row.tanggalDisplay}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-gray-800 font-extrabold">
                      <Clock className="w-4 h-4 text-[#1A3B2B] shrink-0" />
                      <span>
                        {row.jamKeluar} - {row.jamKembali} WIB
                      </span>
                    </div>
                  </div>

                  <div className="text-xs text-gray-700 space-y-1">
                    <p>
                      <strong className="text-gray-900">{row.jenisKeperluan}</strong>
                      {row.tujuanLokasi && row.tujuanLokasi !== '-' ? ` — Tujuan: ${row.tujuanLokasi}` : ''}
                    </p>
                    <p className="text-gray-600">{row.keperluan}</p>
                    <p className="text-[11px] text-gray-500">
                      Pejabat Pemberi Izin: <strong className="text-gray-700">{row.namaPejabat}</strong> ({row.jabatanPejabat})
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-gray-100">
                    {(isAdmin || cleanNip(row.nip) === cleanNip(user?.username)) && (
                      <button
                        type="button"
                        onClick={() => handleDelete(row)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold border border-red-200 transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setPrintItem(row)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1A3B2B] hover:bg-[#2D5A46] text-white text-xs font-extrabold shadow-sm transition active:scale-95 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5 text-orange-200" />
                      <span>Cetak Surat (A4)</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODAL SUKSES: LANGSUNG CETAK ATAU KIRIM INFO WA */}
      {suksesModal &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fade-in"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSuksesModal(null)
            }}
          >
            <div
              className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-100 space-y-4 text-center"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-14 h-14 bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center mx-auto shadow-xs">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div>
                <h3 className="text-lg font-black text-[#1A3B2B]">Izin Keluar Berhasil Dicatat!</h3>
                <p className="text-xs text-gray-600 mt-1">
                  Surat Izin Keluar <strong>{suksesModal.item.kategori}</strong> atas nama{' '}
                  <strong>{suksesModal.item.nama}</strong> ({suksesModal.item.jamKeluar} - {suksesModal.item.jamKembali} WIB) sudah siap dicetak langsung.
                </p>
              </div>

              <div className="space-y-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    const target = suksesModal.item
                    setSuksesModal(null)
                    setPrintItem(target)
                  }}
                  className="w-full py-3 px-4 rounded-2xl bg-[#B55A30] hover:bg-[#9E4C27] text-white text-xs font-black shadow-md flex items-center justify-center gap-2 transition active:scale-95 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Cetak Surat Izin Keluar Sekarang (A4)</span>
                </button>

                {suksesModal.pesanWa && (
                  <a
                    href={`https://api.whatsapp.com/send?text=${encodeURIComponent(suksesModal.pesanWa)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-2.5 px-4 rounded-2xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold flex items-center justify-center gap-2 transition"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Kirim Pemberitahuan ke WhatsApp (Opsional)</span>
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setSuksesModal(null)
                    setSubView('riwayat')
                  }}
                  className="w-full py-2.5 px-4 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold transition cursor-pointer"
                >
                  Lihat Daftar Riwayat Izin Keluar
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  )
}
