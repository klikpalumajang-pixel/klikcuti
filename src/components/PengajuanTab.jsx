import React, { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import {
  FileEdit,
  User,
  Calendar,
  Clock,
  Send,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  MessageCircle,
  Building,
  Briefcase,
  RefreshCw,
  Eye
} from 'lucide-react'
import confetti from 'canvas-confetti'
import Swal from 'sweetalert2'
import {
  getFormDataPengajuan,
  hitungDetailHariCuti,
  getOptionsPersetujuan,
  submitPengajuanCuti,
  getInfoCuti,
  getKontakPejabatSDM
} from '../services/api'
import { cleanNip, toInputDate, formatStrDate, serializeLampiranFile } from '../lib/utils'
import LampiranPreviewModal from './LampiranPreviewModal'

export default function PengajuanTab({ user, onNavigate, appSettings }) {
  const isAdmin = user?.role === 'admin'
  const namaInstansi = appSettings?.namaInstansi || 'Pengadilan Agama'
  const today = toInputDate(new Date())

  // State Form
  const [nip, setNip] = useState(isAdmin ? '' : user?.username || '')
  const [tglPengajuan, setTglPengajuan] = useState(today)
  const [nama, setNama] = useState('')
  const [jabatan, setJabatan] = useState('')
  const [golongan, setGolongan] = useState('')
  const [unit, setUnit] = useState(namaInstansi)
  const [mk, setMk] = useState('0 Tahun 0 Bulan')
  const [hp, setHp] = useState('')

  const [jenisCuti, setJenisCuti] = useState('Tahunan')
  const [formulir, setFormulir] = useState('PNS')
  const [jenisKepegawaian, setJenisKepegawaian] = useState('')
  const isPPPK = formulir === 'PPPK' || jenisKepegawaian === 'PPPK' || (user?.jenis_kepegawaian || '').toUpperCase() === 'PPPK'
  const [mulai, setMulai] = useState('')
  const [sampai, setSampai] = useState('')
  const [lamaCuti, setLamaCuti] = useState(0)
  const [detailHariCuti, setDetailHariCuti] = useState({
    mode: 'kerja',
    hariKerja: 0,
    totalKalender: 0,
    akhirPekan: 0,
    liburNasional: []
  })
  const [alasan, setAlasan] = useState('')
  const [alamat, setAlamat] = useState('')

  const [lampiranName, setLampiranName] = useState('')
  const [lampiranBase64, setLampiranBase64] = useState('')
  const [lampiranMime, setLampiranMime] = useState('')
  const [previewUploadOpen, setPreviewUploadOpen] = useState(false)

  // State Dropdown Atasan & Pejabat
  const [listAtasanPNS, setListAtasanPNS] = useState([])
  const [listAtasanPPPK, setListAtasanPPPK] = useState([])
  const [listPejabat, setListPejabat] = useState([])
  const [daftarPenerimaNotif, setDaftarPenerimaNotif] = useState([])

  const [namaAtasan, setNamaAtasan] = useState('')
  const [nipAtasan, setNipAtasan] = useState('')
  const [namaPejabat, setNamaPejabat] = useState('')
  const [nipPejabat, setNipPejabat] = useState('')

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoadingPegawai, setIsLoadingPegawai] = useState(false)
  const [suksesDialog, setSuksesDialog] = useState(null)

  // 1. Muat opsi Atasan & Pejabat saat mount
  useEffect(() => {
    let isMounted = true
    const loadOptions = async () => {
      const opts = await getOptionsPersetujuan()
      if (isMounted) {
        setListAtasanPNS(opts.atasanPNS || [])
        setListAtasanPPPK(opts.atasanPPPK || [])
        setListPejabat(opts.pejabat || [])
      }
    }
    loadOptions()
    return () => { isMounted = false }
  }, [])

  // 1b. Sinkronkan daftar penerima notifikasi pengajuan cuti sesuai Pengaturan Notifikasi WA & formulir (PNS/PPPK)
  useEffect(() => {
    let isMounted = true
    getKontakPejabatSDM(formulir)
      .then((list) => {
        if (isMounted) setDaftarPenerimaNotif(list || [])
      })
      .catch(() => {
        if (isMounted) setDaftarPenerimaNotif([])
      })
    return () => { isMounted = false }
  }, [formulir])

  // 2. Fetch Data Pegawai saat NIP atau Tanggal Pengajuan berubah
  const fetchPegawai = async (targetNip, targetDate) => {
    const cleanN = cleanNip(targetNip)
    if (!cleanN) return
    setIsLoadingPegawai(true)
    const data = await getFormDataPengajuan(cleanN, targetDate)
    setIsLoadingPegawai(false)

    if (data) {
      setNama(data.nama)
      setJabatan(data.jabatan)
      setGolongan(data.golongan)
      setUnit(data.unit || namaInstansi)
      setMk(data.mk)
      if (data.hp) setHp(data.hp)
      const jk = (data.jenis_kepegawaian || '').toUpperCase()
      setJenisKepegawaian(jk)
      const isPPPKPegawai = jk === 'PPPK'
      setFormulir(isPPPKPegawai ? 'PPPK' : 'PNS')
      if (isPPPKPegawai && !['Tahunan', 'Sakit', 'Melahirkan'].includes(jenisCuti)) {
        setJenisCuti('Tahunan')
      }
    } else {
      setNama('NIP Tidak Ditemukan')
      setJabatan('-')
      setGolongan('-')
      setMk('0 Tahun 0 Bulan')
    }
  }

  useEffect(() => {
    if (nip) {
      fetchPegawai(nip, tglPengajuan)
    }
  }, [tglPengajuan])

  // Initial load untuk pegawai
  useEffect(() => {
    if (!isAdmin && user?.username) {
      fetchPegawai(user.username, tglPengajuan)
    }
  }, [user])

  // 3. Perhitungan Hari Kerja / Hari Kalender otomatis saat Mulai, Sampai, atau Jenis Cuti berubah
  useEffect(() => {
    let isMounted = true
    const hitung = async () => {
      if (mulai && sampai) {
        const detail = await hitungDetailHariCuti(mulai, sampai, jenisCuti)
        if (isMounted) {
          setLamaCuti(detail.jumlahDihitung)
          setDetailHariCuti({
            mode: detail.mode,
            hariKerja: detail.hariKerja,
            totalKalender: detail.totalKalender,
            akhirPekan: detail.akhirPekan,
            liburNasional: detail.liburNasional
          })
        }
      } else {
        if (isMounted) {
          setLamaCuti(0)
          setDetailHariCuti({ mode: 'kerja', hariKerja: 0, totalKalender: 0, akhirPekan: 0, liburNasional: [] })
        }
      }
    }
    hitung()
    return () => { isMounted = false }
  }, [mulai, sampai, jenisCuti])

  // Sinkronisasi jenis cuti jika status PPPK aktif (PPPK hanya berhak 3 jenis cuti: Tahunan, Sakit, Melahirkan)
  useEffect(() => {
    if (isPPPK && !['Tahunan', 'Sakit', 'Melahirkan'].includes(jenisCuti)) {
      setJenisCuti('Tahunan')
    }
  }, [isPPPK, jenisCuti])

  // 4. Update NIP Atasan saat Nama Atasan dipilih
  const currentAtasanList = formulir === 'PPPK' ? listAtasanPPPK : listAtasanPNS
  const handleSelectAtasan = (namaTerpilih) => {
    setNamaAtasan(namaTerpilih)
    const found = currentAtasanList.find((a) => a.nama === namaTerpilih)
    setNipAtasan(found ? found.nip : '')
  }

  // 5. Update NIP Pejabat saat Nama Pejabat dipilih
  const handleSelectPejabat = (namaTerpilih) => {
    setNamaPejabat(namaTerpilih)
    const found = listPejabat.find((p) => p.nama === namaTerpilih)
    setNipPejabat(found ? found.nip : '')
  }

  // 6. Handle File Upload (Maks 2MB & tipe aman PDF/Gambar)
  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (!file) return

    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png', 'image/webp']
    const ext = (file.name.split('.').pop() || '').toLowerCase()
    const allowedExts = ['pdf', 'jpg', 'jpeg', 'png', 'webp']
    if (!allowedTypes.includes(file.type) && !allowedExts.includes(ext)) {
      Swal.fire('Format Tidak Didukung', 'Lampiran hanya boleh berupa file PDF atau gambar (JPG, PNG, WEBP).', 'warning')
      e.target.value = ''
      return
    }

    if (file.size > 2 * 1024 * 1024) {
      Swal.fire('Ukuran Terlalu Besar', 'Maksimal ukuran lampiran adalah 2MB.', 'warning')
      e.target.value = ''
      return
    }

    const reader = new FileReader()
    reader.onload = (event) => {
      setLampiranBase64(event.target.result)
      setLampiranName(file.name)
      setLampiranMime(file.type)
    }
    reader.readAsDataURL(file)
  }

  // 7. Submit Pengajuan Cuti
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!nip || !nama || nama.includes('Tidak Ditemukan')) {
      return Swal.fire('Perhatian', 'NIP Pegawai belum valid.', 'warning')
    }
    if (!hp || hp.trim().length < 9) {
      return Swal.fire('Perhatian', 'Nomor WhatsApp aktif wajib diisi!', 'warning')
    }
    if (!mulai || !sampai || lamaCuti <= 0) {
      return Swal.fire(
        'Perhatian',
        detailHariCuti.mode === 'kalender'
          ? 'Lama cuti minimal 1 hari kalender (Periksa kembali tanggal mulai & selesai).'
          : 'Lama cuti minimal 1 hari kerja (Periksa kembali tanggal mulai & selesai).',
        'warning'
      )
    }
    if (!alasan.trim()) {
      return Swal.fire('Perhatian', 'Alasan cuti wajib diisi.', 'warning')
    }
    if (!alamat.trim()) {
      return Swal.fire('Perhatian', 'Alamat selama cuti wajib diisi.', 'warning')
    }
    if (!namaAtasan || !namaPejabat) {
      return Swal.fire('Perhatian', 'Harap pilih Atasan Langsung dan Pejabat Pemberi Cuti.', 'warning')
    }
    if (isPPPK && !['Tahunan', 'Sakit', 'Melahirkan'].includes(jenisCuti)) {
      return Swal.fire(
        'Jenis Cuti Dibatasi',
        'Pegawai PPPK hanya berhak mendapatkan 3 jenis cuti dalam 1 tahun: Cuti Tahunan, Cuti Sakit, dan Cuti Melahirkan (sesuai PP No. 49 Tahun 2018).',
        'warning'
      )
    }

    setIsSubmitting(true)
    const targetNip = isAdmin ? cleanNip(nip) : cleanNip(user?.username)
    const payload = {
      nip: targetNip,
      nama,
      jabatan,
      golongan,
      unit,
      tglPengajuan,
      jenis: jenisCuti,
      form: formulir,
      mulai,
      sampai,
      lama: lamaCuti,
      alasan,
      alamat,
      hp,
      namaAtasan,
      nipAtasan,
      namaPejabat,
      nipPejabat,
      fileName: lampiranName,
      fileBase64: lampiranBase64,
      fileMime: lampiranMime
    }

    const res = await submitPengajuanCuti(payload)
    setIsSubmitting(false)

    if (res.success) {
      try {
        confetti({ particleCount: 75, spread: 70, origin: { y: 0.6 } })
      } catch (e) {}

      // Jika Fonnte disconnect atau gagal, otomatis buka fallback WhatsApp Web/App langsung
      const isFonnteTerkirim = res.fonnteSuccess === true
      if (!isFonnteTerkirim) {
        if (res.penerimaWa && res.penerimaWa.length > 0 && res.pesanWa) {
          const targetUtama = res.penerimaWa[0]
          if (targetUtama && targetUtama.noHp) {
            const waUrl = `https://api.whatsapp.com/send?phone=${targetUtama.noHp}&text=${encodeURIComponent(res.pesanWa)}`
            window.open(waUrl, '_blank')
          }
        }
      }

      // Buka modal sukses WhatsApp
      setSuksesDialog({
        nama,
        jenis: jenisCuti,
        lama: lamaCuti,
        penerimaWa: res.penerimaWa || [],
        pesanWa: res.pesanWa || '',
        fonnteSuccess: isFonnteTerkirim,
        fonnteDetails: res.fonnteDetails || []
      })

      // Reset input form
      setMulai('')
      setSampai('')
      setLamaCuti(0)
      setAlasan('')
      setAlamat('')
      setLampiranName('')
      setLampiranBase64('')
    } else {
      Swal.fire('Gagal Mengajukan', res.message || 'Terjadi kesalahan.', 'error')
    }
  }

  return (
    <div className="space-y-4 max-w-3xl mx-auto animate-fade-in">
      {/* Header Judul */}
      <div className="flex items-center justify-between border-b border-gray-200 pb-3">
        <div>
          <h2 className="text-base md:text-lg font-black text-gray-800">Form Pengajuan Cuti</h2>
          <p className="text-xs text-gray-500">Isi data permohonan cuti secara lengkap dan akurat</p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('kuota')}
          className="px-3 py-1.5 rounded-xl bg-orange-50 border border-orange-200 text-xs font-bold text-[#B55A30] shadow-xs active:scale-95 transition cursor-pointer"
        >
          Cek Kuota Dulu →
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* BAGIAN A: IDENTITAS PEMOHON */}
        <div className="bg-white p-4 md:p-5 rounded-2xl shadow-xs border border-gray-100 space-y-3">
          <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
            <User className="w-4 h-4 text-[#B55A30]" />
            <h3 className="text-xs font-black text-[#B55A30] uppercase tracking-wider">
              A. Identitas Pegawai Pemohon
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {/* Input NIP */}
            <div>
              <label className="block text-[11px] font-bold text-gray-700 mb-1">
                NIP Pegawai{' '}
                {isAdmin ? (
                  <span className="text-blue-600 font-semibold">(Admin: Bebas pilih/input NIP pegawai)</span>
                ) : (
                  <span className="text-gray-400 font-normal">(Terkunci otomatis sesuai akun login Anda)</span>
                )}
              </label>
              <input
                type="text"
                value={isAdmin ? nip : user?.username}
                onChange={(e) => isAdmin && setNip(e.target.value)}
                onBlur={() => fetchPegawai(isAdmin ? nip : user?.username, tglPengajuan)}
                readOnly={!isAdmin}
                disabled={!isAdmin}
                placeholder="Ketik 18 digit NIP..."
                className={`w-full p-2.5 rounded-xl border text-xs font-mono font-bold transition ${
                  isAdmin
                    ? 'border-blue-300 bg-white focus:ring-2 focus:ring-blue-400'
                    : 'border-gray-200 bg-gray-100 text-gray-500 cursor-not-allowed'
                }`}
                required
              />
              {isLoadingPegawai && <span className="text-[10px] text-blue-600 animate-pulse mt-0.5 block">Memuat data pegawai...</span>}
            </div>

            {/* Tanggal Pengajuan */}
            <div>
              <label className="block text-[11px] font-bold text-gray-700 mb-1">Tanggal Pengajuan *</label>
              <input
                type="date"
                value={tglPengajuan}
                onChange={(e) => setTglPengajuan(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-gray-300 bg-white text-xs font-medium focus:ring-2 focus:ring-[#B55A30]"
                required
              />
            </div>

            {/* Nama Pegawai */}
            <div>
              <label className="block text-[11px] font-bold text-gray-500 mb-1">Nama Lengkap</label>
              <input
                type="text"
                value={nama}
                readOnly
                className="w-full p-2.5 rounded-xl border border-gray-200 bg-gray-50 text-gray-700 font-extrabold text-xs"
              />
            </div>

            {/* Jabatan */}
            <div>
              <label className="block text-[11px] font-bold text-gray-500 mb-1">Jabatan</label>
              <input
                type="text"
                value={jabatan}
                readOnly
                className="w-full p-2.5 rounded-xl border border-gray-200 bg-gray-50 text-gray-600 text-xs"
              />
            </div>

            {/* Golongan */}
            <div>
              <label className="block text-[11px] font-bold text-gray-500 mb-1">Golongan / Ruang</label>
              <input
                type="text"
                value={golongan}
                readOnly
                className="w-full p-2.5 rounded-xl border border-gray-200 bg-gray-50 text-gray-600 text-xs"
              />
            </div>

            {/* Masa Kerja Otomatis */}
            <div>
              <label className="block text-[11px] font-bold text-emerald-800 mb-1">Masa Kerja (Otomatis)</label>
              <input
                type="text"
                value={mk}
                readOnly
                className="w-full p-2.5 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-900 font-black text-xs"
              />
            </div>

            {/* Nomor WhatsApp */}
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-gray-700 mb-1">
                Nomor WhatsApp Aktif Pemohon * <span className="text-gray-400 font-normal">(Untuk konfirmasi status)</span>
              </label>
              <input
                type="tel"
                value={hp}
                onChange={(e) => setHp(e.target.value)}
                placeholder="Contoh: 08123456789"
                className="w-full p-2.5 rounded-xl border border-gray-300 bg-white text-xs font-semibold focus:ring-2 focus:ring-[#B55A30]"
                required
              />
            </div>
          </div>
        </div>

        {/* BAGIAN B: RINCIAN PELAKSANAAN CUTI */}
        <div className="bg-white p-4 md:p-5 rounded-2xl shadow-xs border border-gray-100 space-y-3">
          <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
            <Calendar className="w-4 h-4 text-[#B55A30]" />
            <h3 className="text-xs font-black text-[#B55A30] uppercase tracking-wider">
              B. Rincian Pelaksanaan Cuti
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {/* Pilihan Jenis Cuti */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-[11px] font-bold text-gray-700">Pilih Jenis Cuti *</label>
                {isPPPK && (
                  <span className="text-[10px] font-black bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full border border-amber-200">
                    PPPK: 3 Jenis Cuti
                  </span>
                )}
              </div>
              <select
                value={jenisCuti}
                onChange={(e) => setJenisCuti(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-gray-300 bg-white font-bold text-gray-800 text-xs focus:ring-2 focus:ring-[#B55A30]"
                required
              >
                {isPPPK ? (
                  <>
                    <option value="Tahunan">Cuti Tahunan</option>
                    <option value="Sakit">Cuti Sakit</option>
                    <option value="Melahirkan">Cuti Melahirkan</option>
                  </>
                ) : (
                  <>
                    <option value="Tahunan">Cuti Tahunan</option>
                    <option value="Sakit">Cuti Sakit</option>
                    <option value="Alasan Penting">Cuti Alasan Penting</option>
                    <option value="Besar">Cuti Besar / Haji</option>
                    <option value="Melahirkan">Cuti Melahirkan</option>
                    <option value="Diluar Tanggungan">Cuti Di Luar Tanggungan Negara</option>
                  </>
                )}
              </select>
              {isPPPK && (
                <p className="text-[10px] text-amber-800 mt-1 font-medium leading-tight">
                  ℹ️ Sesuai PP No. 49 Tahun 2018, Pegawai PPPK hanya berhak atas <strong>Cuti Tahunan</strong>, <strong>Cuti Sakit</strong>, dan <strong>Cuti Melahirkan</strong>.
                </p>
              )}
            </div>

            {/* Blangko Formulir */}
            <div>
              <label className="block text-[11px] font-bold text-gray-700 mb-1">Blangko Formulir *</label>
              <select
                value={formulir}
                onChange={(e) => {
                  const val = e.target.value
                  setFormulir(val)
                  setNamaAtasan('')
                  setNipAtasan('')
                  if (val === 'PPPK') {
                    setJenisKepegawaian('PPPK')
                    if (!['Tahunan', 'Sakit', 'Melahirkan'].includes(jenisCuti)) {
                      setJenisCuti('Tahunan')
                    }
                  } else {
                    setJenisKepegawaian('PNS')
                  }
                }}
                className="w-full p-2.5 rounded-xl border border-gray-300 bg-white font-medium text-xs focus:ring-2 focus:ring-[#B55A30]"
              >
                <option value="PNS">Formulir Cuti PNS</option>
                <option value="PPPK">Formulir Cuti PPPK</option>
              </select>
            </div>

            {/* Mulai Tanggal */}
            <div>
              <label className="block text-[11px] font-bold text-gray-700 mb-1">Mulai Tanggal *</label>
              <input
                type="date"
                value={mulai}
                onChange={(e) => setMulai(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-gray-300 bg-white text-xs font-medium focus:ring-2 focus:ring-[#B55A30]"
                required
              />
            </div>

            {/* Sampai Tanggal */}
            <div>
              <label className="block text-[11px] font-bold text-gray-700 mb-1">Sampai Tanggal *</label>
              <input
                type="date"
                value={sampai}
                onChange={(e) => setSampai(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-gray-300 bg-white text-xs font-medium focus:ring-2 focus:ring-[#B55A30]"
                required
              />
            </div>

            {/* Hasil Perhitungan Hari Cuti */}
            <div className="sm:col-span-2 bg-amber-50 border border-amber-200 p-3 rounded-2xl space-y-2">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <div className="flex-1 min-w-[220px]">
                  <span className="text-xs font-extrabold text-amber-950 block">
                    {detailHariCuti.mode === 'kalender'
                      ? 'Total Hari Kalender Dihitung:'
                      : 'Total Hari Kerja Dihitung:'}
                  </span>
                  <span className="text-[10px] text-amber-800 leading-relaxed block">
                    {detailHariCuti.mode === 'kalender'
                      ? `Cuti ${jenisCuti}${jenisCuti === 'Melahirkan' || jenisCuti === 'Besar' ? ' berjumlah 90 hari kalender (PNS & PPPK)' : ' terhitung hari kalender'} — hari libur Sabtu, Minggu & Hari Libur Nasional pemerintah tetap terhitung (bukan hari kerja).`
                      : `Cuti ${jenisCuti} terhitung hari kerja (Sabtu, Minggu & Hari Libur Nasional tidak dihitung).`}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {mulai && (jenisCuti === 'Melahirkan' || jenisCuti === 'Besar') && (
                    <button
                      type="button"
                      onClick={() => {
                        const [y, m, d] = mulai.split('-').map(Number)
                        if (!y || !m || !d) return
                        const dt = new Date(y, m - 1, d + 89)
                        setSampai(
                          `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`
                        )
                      }}
                      className="px-2.5 py-1.5 rounded-xl bg-[#1A3B2B] hover:bg-[#2D5A46] text-white text-[10px] font-bold shadow-xs transition cursor-pointer"
                      title="Otomatis mengisi tanggal selesai tepat 90 hari kalender sejak Tanggal Mulai"
                    >
                      Set 90 Hari Kalender
                    </button>
                  )}
                  <span className="text-2xl font-black text-amber-950 bg-white px-3 py-1 rounded-xl border border-amber-300 shadow-xs">
                    {lamaCuti}
                  </span>
                  <span className="text-xs font-bold text-amber-900">
                    {detailHariCuti.mode === 'kalender' ? 'Hari Kalender' : 'Hari Kerja'}
                  </span>
                </div>
              </div>

              {detailHariCuti.mode === 'kalender' && lamaCuti > 0 && (detailHariCuti.akhirPekan > 0 || detailHariCuti.liburNasional.length > 0) && (
                <div className="bg-white/80 border border-amber-200/80 rounded-xl px-2.5 py-2 text-[11px] text-amber-950">
                  <span className="font-extrabold">Termasuk dalam hitungan kalender: </span>
                  <span>
                    {detailHariCuti.akhirPekan} hari Sabtu/Minggu
                    {detailHariCuti.liburNasional.length > 0
                      ? ` & ${detailHariCuti.liburNasional.length} Hari Libur Nasional (${detailHariCuti.liburNasional
                          .map((l) => `${formatStrDate(l.tanggal)}`)
                          .join(', ')})`
                      : ''}
                    {' '}(bukan dihitung {detailHariCuti.hariKerja} hari kerja).
                  </span>
                </div>
              )}

              {detailHariCuti.mode !== 'kalender' && detailHariCuti.liburNasional.length > 0 && (
                <div className="bg-white/80 border border-amber-200/80 rounded-xl px-2.5 py-2 text-[11px] text-amber-950">
                  <span className="font-extrabold">
                    Hari Libur Nasional tidak dihitung ({detailHariCuti.liburNasional.length} hari):{' '}
                  </span>
                  <span className="text-amber-900">
                    {detailHariCuti.liburNasional
                      .map((l) => `${formatStrDate(l.tanggal)} (${l.keterangan})`)
                      .join(', ')}
                  </span>
                </div>
              )}

              {mulai && sampai && lamaCuti === 0 && (
                <div className="bg-red-50 border border-red-200 rounded-xl px-2.5 py-1.5 text-[11px] font-bold text-red-700">
                  {detailHariCuti.mode === 'kalender'
                    ? 'Rentang tanggal tidak valid (Tanggal selesai tidak boleh sebelum tanggal mulai).'
                    : 'Seluruh tanggal terpilih jatuh pada akhir pekan / Hari Libur Nasional atau rentang tanggal tidak valid.'}
                </div>
              )}
            </div>

            {/* Alasan Cuti */}
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-gray-700 mb-1">Alasan Cuti *</label>
              <textarea
                rows={2}
                value={alasan}
                onChange={(e) => setAlasan(e.target.value)}
                placeholder="Tuliskan alasan lengkap pengajuan cuti..."
                className="w-full p-2.5 rounded-xl border border-gray-300 bg-white text-xs focus:ring-2 focus:ring-[#B55A30]"
                required
              />
            </div>

            {/* Alamat Selama Cuti */}
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-gray-700 mb-1">Alamat Selama Cuti *</label>
              <textarea
                rows={2}
                value={alamat}
                onChange={(e) => setAlamat(e.target.value)}
                placeholder="Tuliskan alamat lengkap selama menjalankan cuti..."
                className="w-full p-2.5 rounded-xl border border-gray-300 bg-white text-xs focus:ring-2 focus:ring-[#B55A30]"
                required
              />
            </div>

            {/* Upload Lampiran */}
            <div className="sm:col-span-2 bg-blue-50/70 border border-blue-200/80 p-3.5 rounded-2xl">
              <div className="flex items-center gap-2 mb-1">
                <UploadCloud className="w-4 h-4 text-blue-700" />
                <label className="text-[11px] font-bold text-blue-900">
                  📎 Upload Bukti / Surat Dokter (Opsional - Maks 2MB)
                </label>
              </div>
              <input
                type="file"
                accept=".pdf,image/png,image/jpeg,image/jpg,image/webp"
                onChange={handleFileChange}
                className="w-full text-xs text-gray-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-blue-600 file:text-white hover:file:bg-blue-700 cursor-pointer"
              />
              {lampiranName && (
                <div className="flex flex-wrap items-center justify-between gap-2 mt-2 bg-white/80 border border-blue-200/80 rounded-xl px-3 py-1.5">
                  <p className="text-[11px] text-green-700 font-bold truncate">
                    ✓ File dipilih: {lampiranName}
                  </p>
                  {lampiranBase64 && (
                    <button
                      type="button"
                      onClick={() => setPreviewUploadOpen(true)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold transition cursor-pointer shrink-0"
                    >
                      <Eye className="w-3 h-3" />
                      <span>Preview Berkas</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* BAGIAN C: PERSETUJUAN PIMPINAN */}
        <div className="bg-white p-4 md:p-5 rounded-2xl shadow-xs border border-gray-100 space-y-3">
          <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
            <Briefcase className="w-4 h-4 text-[#B55A30]" />
            <h3 className="text-xs font-black text-[#B55A30] uppercase tracking-wider">
              C. Persetujuan Pimpinan
            </h3>
          </div>

          <div className="space-y-3 text-xs">
            {/* Atasan Langsung */}
            <div>
              <label className="block text-[11px] font-bold text-gray-700 mb-1">
                Pilih Atasan Langsung * ({formulir})
              </label>
              <select
                value={namaAtasan}
                onChange={(e) => handleSelectAtasan(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-gray-300 bg-white font-medium text-xs focus:ring-2 focus:ring-[#B55A30]"
                required
              >
                <option value="">-- Pilih Atasan Langsung --</option>
                {currentAtasanList.map((a, idx) => (
                  <option key={idx} value={a.nama}>
                    {a.nama}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={nipAtasan ? `NIP. ${nipAtasan}` : ''}
                readOnly
                placeholder="NIP Atasan (Otomatis)"
                className="w-full mt-1 p-2 rounded-lg bg-gray-50 border border-gray-200 text-gray-500 font-mono text-[11px]"
              />
            </div>

            {/* Pejabat Pemberi Cuti */}
            <div>
              <label className="block text-[11px] font-bold text-gray-700 mb-1">
                Pilih Pejabat Pemberi Cuti *
              </label>
              <select
                value={namaPejabat}
                onChange={(e) => handleSelectPejabat(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-gray-300 bg-white font-medium text-xs focus:ring-2 focus:ring-[#B55A30]"
                required
              >
                <option value="">-- Pilih Pejabat Pemberi Cuti --</option>
                {listPejabat.map((p, idx) => (
                  <option key={idx} value={p.nama}>
                    {p.nama}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={nipPejabat ? `NIP. ${nipPejabat}` : ''}
                readOnly
                placeholder="NIP Pejabat (Otomatis)"
                className="w-full mt-1 p-2 rounded-lg bg-gray-50 border border-gray-200 text-gray-500 font-mono text-[11px]"
              />
            </div>
          </div>
        </div>

        {/* TOMBOL SUBMIT CUTI SESUAI REFERENSI */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-[#1A3B2B] hover:bg-[#234d38] active:bg-[#0f291e] text-white py-3.5 px-4 rounded-2xl font-bold shadow-xl flex flex-col justify-center items-center gap-0.5 active:scale-95 transition disabled:opacity-60 cursor-pointer"
        >
          {isSubmitting ? (
            <div className="flex items-center justify-center gap-2 text-sm font-bold">
              <RefreshCw className="w-4 h-4 animate-spin text-emerald-300" />
              <span>Memproses & Menyiapkan Notifikasi WA...</span>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-center gap-2 text-sm sm:text-base font-bold">
                <span>🚀</span>
                <span>Kirim Permohonan Cuti & Notifikasi WA</span>
              </div>
              <span className="text-[11px] font-normal text-green-200 text-center">
                {daftarPenerimaNotif.length > 0 ? (
                  <span>
                    Notifikasi otomatis ke:{' '}
                    {daftarPenerimaNotif
                      .map(p => `${p.jabatan} (${p.noHp || p.no_hp})`)
                      .join(' & ')}
                  </span>
                ) : (
                  <span>
                    Belum ada penerima notifikasi Pengajuan Cuti ({formulir}) aktif di Pengaturan WA
                  </span>
                )}
              </span>
            </>
          )}
        </button>
      </form>

      {/* MODAL SUKSES DENGAN LINK NOTIFIKASI WHATSAPP */}
      {suksesDialog && createPortal(
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSuksesDialog(null)
          }}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-gray-100 text-center max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-14 h-14 bg-green-100 text-green-700 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <h3 className="text-lg font-black text-gray-800">Permohonan Cuti Terkirim!</h3>
              <p className="text-xs text-gray-500 mt-1">
                Data cuti atas nama <b>{suksesDialog.nama}</b> ({suksesDialog.jenis}, {suksesDialog.lama} hari) telah
                disimpan.
              </p>
            </div>

            {/* Informasi Notifikasi Fonnte & Fallback WA (Dinamis sesuai Pengaturan Notifikasi WA) */}
            {suksesDialog.fonnteSuccess ? (() => {
              const details =
                suksesDialog.fonnteDetails && suksesDialog.fonnteDetails.length > 0
                  ? suksesDialog.fonnteDetails
                  : (suksesDialog.penerimaWa || []).map((p) => ({
                      nama: p.nama,
                      jabatan: p.jabatan,
                      noHp: p.noHp,
                      success: true
                    }))
              const sentList = details.filter((d) => d.success)
              const failedList = details.filter((d) => !d.success)
              const targetSummary = (sentList.length > 0 ? sentList : details)
                .map((d) => `${d.jabatan || d.nama} (${d.noHp})`)
                .join(', ')

              return (
                <div className="p-3.5 bg-emerald-50 border border-emerald-300 rounded-2xl text-emerald-900 text-xs text-left space-y-2">
                  <div className="flex items-start gap-2.5 font-semibold">
                    <span className="text-xl shrink-0">🚀</span>
                    <div className="min-w-0">
                      <div className="font-extrabold text-emerald-950">Notifikasi WA Otomatis Terkirim!</div>
                      <div className="text-[11px] text-emerald-800 font-normal leading-relaxed">
                        {targetSummary
                          ? `Pesan berhasil dikirim via Fonnte Gateway ke ${targetSummary}.`
                          : 'Permohonan tersimpan.'}
                      </div>
                    </div>
                  </div>

                  {details.length > 0 && (
                    <ul className="space-y-1 text-[11px]">
                      {details.map((d, idx) => (
                        <li
                          key={`${d.noHp || idx}-${idx}`}
                          className="flex items-center justify-between gap-2 bg-white/80 px-2.5 py-1.5 rounded-xl border border-emerald-200/70"
                        >
                          <span className="font-semibold text-gray-800 truncate">
                            {d.jabatan || d.nama} ({d.noHp})
                          </span>
                          {d.success ? (
                            <span className="font-black text-[10px] text-emerald-700 shrink-0">Terkirim</span>
                          ) : (
                            <a
                              href={`https://api.whatsapp.com/send?phone=${d.noHp}&text=${encodeURIComponent(suksesDialog.pesanWa)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-bold text-[10px] text-amber-800 underline shrink-0"
                            >
                              Kirim Manual
                            </a>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}

                  {failedList.length > 0 && (
                    <p className="text-[10px] text-amber-800 font-medium">
                      Sebagian penerima gagal otomatis — klik &quot;Kirim Manual&quot; di samping nomor terkait.
                    </p>
                  )}
                </div>
              )
            })() : (
              <div className="p-3.5 bg-amber-50 border border-amber-300 rounded-2xl text-left text-xs space-y-2">
                <div className="flex items-center gap-2 font-black text-amber-950">
                  <span className="text-base">⚠️</span>
                  <span>
                    {suksesDialog.penerimaWa?.length > 0
                      ? 'Gateway WA Tidak Terhubung / Manual Diperlukan'
                      : 'Belum Ada Penerima Notifikasi Aktif'}
                  </span>
                </div>
                <p className="text-[11px] text-amber-800 leading-relaxed">
                  {suksesDialog.penerimaWa?.length > 0
                    ? 'Perangkat Fonnte sedang terputus atau belum tersambung. Gunakan tombol WhatsApp Direct di bawah untuk mengirim ke penerima sesuai Pengaturan Notifikasi WA.'
                    : 'Belum ada penerima notifikasi Pengajuan Cuti aktif yang cocok pada menu Pengaturan Notifikasi WA.'}
                </p>
                {suksesDialog.penerimaWa?.length > 0 && (
                  <div className="pt-1 flex flex-wrap gap-1.5">
                    {suksesDialog.penerimaWa.map((p, idx) => (
                      <a
                        key={idx}
                        href={`https://api.whatsapp.com/send?phone=${p.noHp}&text=${encodeURIComponent(suksesDialog.pesanWa)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-green-600 hover:bg-green-700 active:scale-95 text-white rounded-lg text-[10px] font-bold shadow-xs transition"
                      >
                        📲 Buka WA ({p.jabatan || p.nama} • {p.noHp})
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="pt-2 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setSuksesDialog(null)
                  onNavigate('riwayat')
                }}
                className="w-full bg-[#B55A30] hover:bg-[#cf6a3b] text-white py-3 rounded-xl font-bold text-xs shadow-md transition active:scale-95 cursor-pointer"
              >
                Lihat Riwayat Cuti
              </button>
              <button
                type="button"
                onClick={() => setSuksesDialog(null)}
                className="px-4 py-3 rounded-xl border border-gray-300 text-gray-600 font-bold text-xs hover:bg-gray-100 transition cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Modal Preview Berkas yang Akan Diunggah */}
      <LampiranPreviewModal
        isOpen={previewUploadOpen}
        onClose={() => setPreviewUploadOpen(false)}
        lampiranRaw={serializeLampiranFile({
          fileName: lampiranName,
          fileBase64: lampiranBase64,
          fileMime: lampiranMime
        })}
        title="Preview Berkas Lampiran"
        subtitle={lampiranName || 'Berkas siap diajukan'}
        canEdit={false}
      />
    </div>
  )
}
