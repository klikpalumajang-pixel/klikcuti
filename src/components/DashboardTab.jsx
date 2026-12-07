import React, { useState } from 'react'
import { createPortal } from 'react-dom'
import logoKlikCuti from '../assets/logo-klikcuti.png'
import bannerDashboard from '../assets/dashboard-klikcuti.jpeg'
import {
  CalendarDays,
  FileEdit,
  History,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Clock,
  CheckCircle,
  Building,
  BarChart3,
  TrendingUp,
  Edit3,
  X,
  Check,
  RotateCcw,
  Scale,
  Briefcase,
  Upload,
  Image as ImageIcon,
  Trash2
} from 'lucide-react'
import Swal from 'sweetalert2'
import { getNamaSingkatInstansi } from '../lib/utils'
import CourtLogo from './CourtLogo'

/**
 * Mengubah ukuran & mengompresi file gambar logo di browser agar ringan disimpan.
 */
function compressLogoFile(file, maxDim = 220) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'))
    reader.onload = () => {
      const img = new window.Image()
      img.onerror = () => reject(new Error('Format file gambar tidak valid.'))
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width || maxDim, img.height || maxDim))
        const w = Math.max(1, Math.round((img.width || maxDim) * scale))
        const h = Math.max(1, Math.round((img.height || maxDim) * scale))
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d')
        ctx.clearRect(0, 0, w, h)
        ctx.drawImage(img, 0, 0, w, h)
        let dataUrl = canvas.toDataURL('image/png')
        if (dataUrl.length > 280000) {
          dataUrl = canvas.toDataURL('image/webp', 0.85)
        }
        resolve(dataUrl)
      }
      img.src = String(reader.result || '')
    }
    reader.readAsDataURL(file)
  })
}

const PRESET_PENGADILAN_AGAMA = [
  'Pengadilan Agama Lumajang',
  'Pengadilan Agama Jember',
  'Pengadilan Agama Probolinggo',
  'Pengadilan Agama Kraksaan',
  'Pengadilan Agama Bondowoso',
  'Pengadilan Agama Situbondo',
  'Pengadilan Agama Banyuwangi',
  'Pengadilan Agama Malang',
  'Pengadilan Agama Surabaya',
  'Pengadilan Agama Sidoarjo',
  'Pengadilan Agama Pasuruan',
  'Pengadilan Agama Bangil'
]

export default function DashboardTab({ user, kuota, onNavigate, appSettings, onUpdateAppSettings }) {
  const isAdmin = user?.role === 'admin'
  const namaInstansi = appSettings?.namaInstansi || 'Pengadilan Agama'
  const kodeSatker = appSettings?.kodeSatker || 'WXX-AX'
  const namaPta = appSettings?.namaPta || 'Pengadilan Tinggi Agama'
  const alamatInstansi = appSettings?.alamatInstansi || 'Alamat Satuan Kerja Pengadilan Agama'
  const kontakInstansi = appSettings?.kontakInstansi || ''
  const logoInstansi = appSettings?.logoInstansi || ''
  const logoAplikasi = appSettings?.logoAplikasi || ''
  const shortInstansi = getNamaSingkatInstansi(namaInstansi)

  const [isEditInstansiOpen, setIsEditInstansiOpen] = useState(false)
  const [inputInstansi, setInputInstansi] = useState(namaInstansi)
  const [inputKodeSatker, setInputKodeSatker] = useState(kodeSatker)
  const [inputNamaPta, setInputNamaPta] = useState(namaPta)
  const [inputAlamat, setInputAlamat] = useState(alamatInstansi)
  const [inputKontak, setInputKontak] = useState(kontakInstansi)
  const [inputLogoInstansi, setInputLogoInstansi] = useState(logoInstansi)
  const [inputLogoAplikasi, setInputLogoAplikasi] = useState(logoAplikasi)
  const [savingInstansi, setSavingInstansi] = useState(false)

  const handleOpenEditInstansi = () => {
    setInputInstansi(namaInstansi)
    setInputKodeSatker(kodeSatker)
    setInputNamaPta(namaPta)
    setInputAlamat(alamatInstansi)
    setInputKontak(kontakInstansi)
    setInputLogoInstansi(logoInstansi)
    setInputLogoAplikasi(logoAplikasi)
    setIsEditInstansiOpen(true)
  }

  const handleUploadLogo = async (e, setter) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      Swal.fire('Format Tidak Didukung', 'Pilih file gambar PNG, JPG, atau WEBP.', 'warning')
      return
    }
    try {
      const dataUrl = await compressLogoFile(file, 220)
      setter(dataUrl)
    } catch (err) {
      Swal.fire('Gagal Memproses Gambar', err.message || 'File gambar gagal dimuat.', 'error')
    }
  }

  const handleSimpanInstansi = async (e) => {
    e.preventDefault()
    if (!isAdmin || !onUpdateAppSettings) return

    const cleanName = String(inputInstansi || '').trim()
    const cleanKode = String(inputKodeSatker || '').trim().toUpperCase()
    const cleanPta = String(inputNamaPta || '').trim()
    const cleanAlamat = String(inputAlamat || '').trim()
    const cleanKontak = String(inputKontak || '').trim()
    const cleanLogoInstansi = String(inputLogoInstansi || '').trim()
    const cleanLogoAplikasi = String(inputLogoAplikasi || '').trim()

    if (!cleanName || !cleanKode || !cleanPta || !cleanAlamat) {
      Swal.fire('Data Belum Lengkap', 'Nama Pengadilan Agama, Kode Satker, Nama PTA, dan Alamat wajib diisi.', 'warning')
      return
    }

    setSavingInstansi(true)
    const res = await onUpdateAppSettings({
      namaInstansi: cleanName,
      kodeSatker: cleanKode,
      namaPta: cleanPta,
      alamatInstansi: cleanAlamat,
      kontakInstansi: cleanKontak,
      logoInstansi: cleanLogoInstansi,
      logoAplikasi: cleanLogoAplikasi
    })
    setSavingInstansi(false)

    if (res?.success) {
      setIsEditInstansiOpen(false)
      Swal.fire({
        icon: 'success',
        title: 'Identitas Satuan Kerja Diperbarui!',
        text: `Identitas aplikasi kini diubah menjadi ${cleanName} (${cleanKode}).`,
        confirmButtonColor: '#1A3B2B',
        timer: 2300
      })
    } else {
      Swal.fire('Gagal', res?.message || 'Tidak dapat menyimpan perubahan identitas satker.', 'error')
    }
  }

  return (
    <div className="space-y-5 animate-fade-in max-w-4xl mx-auto">
      {/* Banner Utama */}
      <div className="bg-white rounded-2xl sm:rounded-3xl shadow-md border border-gray-100 overflow-hidden">
        {/* Bingkai Visual Banner - Disesuaikan agar di Android/iOS gambar utuh 100% dan tidak terpotong */}
        <div className="relative bg-gradient-to-br from-[#0f291e] via-[#1A3B2B] to-[#2D5A46] p-2 sm:p-3.5 md:p-4 text-center">
          <div className="w-full overflow-hidden rounded-xl sm:rounded-2xl border border-white/20 shadow-lg bg-[#0d1e16] flex items-center justify-center">
            <img
              src={bannerDashboard}
              alt="Banner Informasi KlikCuti"
              className="w-full h-auto max-w-full block mx-auto object-contain select-none"
              style={{
                aspectRatio: '3168 / 1344',
                maxHeight: 'none',
                height: 'auto'
              }}
              onError={(e) => {
                if (!e.target.dataset.triedPublic) {
                  e.target.dataset.triedPublic = 'true'
                  e.target.src = '/dashboard-klikcuti.jpeg'
                } else {
                  e.target.style.display = 'none'
                  document.getElementById('fallback-banner-react')?.classList.remove('hidden')
                }
              }}
            />
          </div>

          <div id="fallback-banner-react" className="hidden py-8 px-4 text-center">
            <div className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center shadow-lg border-2 border-white/20 mb-2 overflow-hidden bg-white/10">
              <img src={logoAplikasi || logoKlikCuti} alt="Logo KlikCuti" className="w-full h-full object-contain" />
            </div>
            <h2 className="text-2xl font-black text-white tracking-tight">KlikCuti</h2>
            <p className="text-xs text-orange-200 tracking-wide font-semibold mt-0.5">
              Kanal Layanan Informasi Kepegawaian untuk Cuti
            </p>
          </div>
        </div>

        {/* Konten Sambutan & Penjelasan */}
        <div className="p-5 md:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-3">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-[#1A3B2B] text-xs font-black uppercase tracking-wider border border-emerald-200">
                <Sparkles className="w-3.5 h-3.5 text-[#B55A30]" />
                Selamat Datang di Portal KlikCuti
              </span>
              <h2 className="text-lg md:text-xl font-extrabold text-gray-800 mt-2 flex flex-wrap items-center gap-2">
                <span>Halo, {user?.nama || `Aparatur ${shortInstansi}`} 👋</span>
                {kuota?.isPPPK && (
                  <span className="text-[10px] bg-amber-100 text-amber-900 border border-amber-300 font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                    PPPK
                  </span>
                )}
              </h2>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-gray-600 bg-gray-50 px-3 py-1.5 rounded-xl border border-gray-200/80 w-max">
              <Building className="w-3.5 h-3.5 text-[#B55A30] shrink-0" />
              <span>{namaInstansi}</span>
              {isAdmin && (
                <button
                  type="button"
                  onClick={handleOpenEditInstansi}
                  className="ml-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-orange-100/80 hover:bg-orange-200 text-[#B55A30] text-[10px] font-extrabold transition active:scale-95 cursor-pointer border border-orange-200"
                  title="Ubah Nama Pengadilan Agama (Kewenangan Admin)"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>Ubah</span>
                </button>
              )}
            </div>
          </div>

          <div className="bg-gradient-to-br from-emerald-50/80 to-green-50/50 border border-emerald-200/80 rounded-2xl p-4 shadow-xs">
            <p className="text-xs sm:text-sm text-gray-700 leading-relaxed text-justify">
              <strong className="font-extrabold text-[#1A3B2B]">KlikCuti</strong> (
              <em className="font-semibold text-[#B55A30] not-italic">
                Kanal Layanan Informasi Kepegawaian untuk Cuti
              </em>
              ) adalah inovasi layanan digital terpadu {namaInstansi} untuk mempermudah ASN dalam
              mengajukan, memverifikasi kuota, memantau riwayat persetujuan, serta mencetak formulir permohonan
              cuti secara cepat, transparan, dan akuntabel.
            </p>
          </div>

          {/* Quick Snapshot Kuota */}
          {kuota && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
              <div className="bg-emerald-50/60 p-3 rounded-2xl border border-emerald-200 text-center">
                <span className="text-[10px] text-emerald-800 font-bold block uppercase tracking-wide">
                  Sisa Cuti Tahunan
                </span>
                <span className="text-xl font-black text-emerald-950 mt-0.5 block">
                  {kuota.sisa} <span className="text-xs font-normal">Hari</span>
                </span>
              </div>
              <div className="bg-blue-50/60 p-3 rounded-2xl border border-blue-200 text-center">
                <span className="text-[10px] text-blue-800 font-bold block uppercase tracking-wide">
                  Tahun Berjalan (n)
                </span>
                <span className="text-xl font-black text-blue-950 mt-0.5 block">
                  {kuota.tahunBerjalan} <span className="text-xs font-normal">Hari</span>
                </span>
              </div>
              <div className="bg-amber-50/60 p-3 rounded-2xl border border-amber-200 text-center">
                <span className="text-[10px] text-amber-800 font-bold block uppercase tracking-wide">
                  Sisa Cuti Sakit
                </span>
                <span className="text-xl font-black text-amber-950 mt-0.5 block">
                  {kuota.sisaSakit} <span className="text-xs font-normal">Hari</span>
                </span>
              </div>
              {kuota.isPPPK ? (
                <div className="bg-pink-50/60 p-3 rounded-2xl border border-pink-200 text-center">
                  <span className="text-[10px] text-pink-800 font-bold block uppercase tracking-wide">
                    Cuti Melahirkan
                  </span>
                  <span className="text-xl font-black text-pink-950 mt-0.5 block">
                    {kuota.sisaMelahirkan} <span className="text-xs font-normal">Hari</span>
                  </span>
                </div>
              ) : (
                <div className="bg-orange-50/60 p-3 rounded-2xl border border-orange-200 text-center">
                  <span className="text-[10px] text-orange-800 font-bold block uppercase tracking-wide">
                    Alasan Penting
                  </span>
                  <span className="text-xl font-black text-orange-950 mt-0.5 block">
                    {kuota.sisaPenting} <span className="text-xs font-normal">Hari</span>
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Tombol Aksi Navigasi Cepat */}
          <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onNavigate('kuota')}
              className="w-full bg-[#B55A30] hover:bg-[#cf6a3b] active:bg-[#8f4422] text-white p-4 rounded-2xl font-bold text-sm shadow-md flex items-center justify-between active:scale-95 transition cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-xl">
                  <CalendarDays className="w-5 h-5 text-white" />
                </div>
                <div className="text-left">
                  <div className="font-extrabold">Lihat Kuota Cuti</div>
                  <div className="text-[11px] text-orange-100 font-normal">Rincian hak tahunan & cuti lainnya</div>
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-orange-200" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('pengajuan')}
              className="w-full bg-[#1A3B2B] hover:bg-[#2D5A46] active:bg-[#0f291e] text-white p-4 rounded-2xl font-bold text-sm shadow-md flex items-center justify-between active:scale-95 transition cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-xl">
                  <FileEdit className="w-5 h-5 text-white" />
                </div>
                <div className="text-left">
                  <div className="font-extrabold">Buat Pengajuan Baru</div>
                  <div className="text-[11px] text-green-200 font-normal">Hitung hari kerja otomatis & kirim WA</div>
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-green-200" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('riwayat')}
              className="w-full bg-white hover:bg-gray-50 border border-gray-200 text-gray-800 p-4 rounded-2xl font-bold text-sm shadow-xs flex items-center justify-between active:scale-95 transition cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gray-100 rounded-xl text-gray-700">
                  <History className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <div className="font-extrabold text-gray-800">Riwayat Pengajuan</div>
                  <div className="text-[11px] text-gray-500 font-normal">Cek status persetujuan pimpinan</div>
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-gray-400" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('izin-keluar-hakim')}
              className="w-full bg-gradient-to-r from-[#FCF9EE] to-[#F7F0DC] hover:from-[#F9F3DF] hover:to-[#EFE4C4] border border-[#E5DCC2] text-[#1A3B2B] p-4 rounded-2xl font-bold text-sm shadow-xs flex items-center justify-between active:scale-95 transition cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[#1A3B2B]/10 rounded-xl text-[#1A3B2B]">
                  <Scale className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <div className="font-extrabold">Izin Keluar Hakim</div>
                  <div className="text-[11px] text-stone-600 font-normal">Ajukan izin keluar PERMA 7/2016 & cetak setelah approval</div>
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-[#B55A30]" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('izin-keluar-asn')}
              className="w-full bg-gradient-to-r from-emerald-50 to-teal-50/70 hover:from-emerald-100/80 hover:to-teal-100/60 border border-emerald-200 text-[#1A3B2B] p-4 rounded-2xl font-bold text-sm shadow-xs flex items-center justify-between active:scale-95 transition cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-600/10 rounded-xl text-emerald-800">
                  <Briefcase className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <div className="font-extrabold">Izin Keluar ASN</div>
                  <div className="text-[11px] text-emerald-800/80 font-normal">Ajukan izin keluar PNS/PPPK & cetak setelah approval</div>
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-emerald-700" />
            </button>

            {isAdmin && (
              <>
                <button
                  type="button"
                  onClick={() => onNavigate('persetujuan')}
                  className="w-full bg-gradient-to-r from-[#2D5A46] to-[#1A3B2B] text-white p-4 rounded-2xl font-bold text-sm shadow-md flex items-center justify-between active:scale-95 transition cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/20 rounded-xl">
                      <ShieldCheck className="w-5 h-5 text-yellow-300" />
                    </div>
                    <div className="text-left">
                      <div className="font-extrabold">Panel Kelola Admin</div>
                      <div className="text-[11px] text-green-200 font-normal">Verifikasi cuti, cetak form & master data</div>
                    </div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-yellow-300" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('rekapitulasi')}
                  className="w-full bg-gradient-to-r from-[#B55A30] to-[#8C3E1B] text-white p-4 rounded-2xl font-bold text-sm shadow-md flex items-center justify-between active:scale-95 transition cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/20 rounded-xl">
                      <BarChart3 className="w-5 h-5 text-amber-200" />
                    </div>
                    <div className="text-left">
                      <div className="font-extrabold">Rekapitulasi & Laporan Cuti</div>
                      <div className="text-[11px] text-orange-200 font-normal">Rekap per bulan, per tahun & sisa cuti akhir Desember</div>
                    </div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-amber-200" />
                </button>
              </>
            )}
          </div>

          {/* Keterangan Pencipta Aplikasi */}
          <div className="bg-gradient-to-br from-[#FCF9EE] to-[#F7F0DC] border border-[#E5DCC2] rounded-2xl p-4 sm:p-5 space-y-2 text-xs text-stone-700 leading-relaxed shadow-xs">
            <h3 className="text-xs sm:text-sm font-black text-[#1A3B2B] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#B55A30] shrink-0" />
              <span>Tentang Pencipta KlikCuti</span>
            </h3>
            <p>
              Aplikasi <strong className="font-extrabold text-[#1A3B2B]">KlikCuti</strong> dikembangkan oleh{' '}
              <strong className="text-stone-900">Abdul Kodir, S.Ag., M.M.</strong> (Sekretaris Pengadilan Agama
              Lumajang Kelas IA) dengan Hak Cipta &copy; bangQo-2026. Aplikasi ini dipersembahkan secara sukarela guna
              mendukung layanan pengajuan cuti warga Peradilan Agama secara cepat, kolaboratif dan efisien dengan
              melibatkan aparatur dalam pengelolaanya.
            </p>
            <p className="text-[11px] font-bold text-[#1A3B2B]/85 pt-1">
              Seluruh hak dilindungi; dilarang menghapus, mengubah, atau menghilangkan identitas pencipta tanpa izin
              tertulis.
            </p>
          </div>
        </div>
      </div>
      {/* MODAL UBAH NAMA PENGADILAN AGAMA / SATUAN KERJA (KHUSUS ADMIN) */}
      {isAdmin && isEditInstansiOpen && createPortal(
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsEditInstansiOpen(false)
          }}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 border border-gray-100 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center border-b pb-3">
              <div className="flex items-center gap-2">
                <Building className="w-5 h-5 text-[#B55A30]" />
                <h3 className="text-base font-black text-gray-800">Ubah Identitas, Kop Surat &amp; Logo Satker</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsEditInstansiOpen(false)}
                className="p-1 rounded-lg hover:bg-gray-100 text-gray-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSimpanInstansi} className="space-y-3.5 text-xs">
              <div className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-3 text-[11px] text-emerald-950 leading-relaxed">
                Administrator berwenang mengatur identitas <strong>Pengadilan Agama</strong>, <strong>Kode Satker Nomor Surat</strong>, <strong>Pengadilan Tinggi Agama</strong>, <strong>Alamat</strong>, <strong>Kontak Kop</strong>, serta <strong>Logo Instansi &amp; Logo Aplikasi</strong> untuk seluruh tampilan dan formulir cetak.
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Nama Pengadilan Agama / Satuan Kerja *</label>
                <input
                  type="text"
                  value={inputInstansi}
                  onChange={(e) => setInputInstansi(e.target.value)}
                  placeholder="Contoh: Pengadilan Agama Jember"
                  className="w-full p-2.5 rounded-xl border border-gray-300 font-bold text-xs text-gray-800 bg-white focus:ring-2 focus:ring-[#B55A30]"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Kode Satker Surat *</label>
                  <input
                    type="text"
                    value={inputKodeSatker}
                    onChange={(e) => setInputKodeSatker(e.target.value)}
                    placeholder="Contoh: W13-A8"
                    className="w-full p-2.5 rounded-xl border border-gray-300 font-mono font-bold text-xs text-gray-800 bg-white focus:ring-2 focus:ring-[#B55A30]"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Pengadilan Tinggi Agama *</label>
                  <input
                    type="text"
                    value={inputNamaPta}
                    onChange={(e) => setInputNamaPta(e.target.value)}
                    placeholder="Contoh: Pengadilan Tinggi Agama Surabaya"
                    className="w-full p-2.5 rounded-xl border border-gray-300 font-bold text-xs text-gray-800 bg-white focus:ring-2 focus:ring-[#B55A30]"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Alamat Lengkap (Kop Laporan) *</label>
                <textarea
                  rows={2}
                  value={inputAlamat}
                  onChange={(e) => setInputAlamat(e.target.value)}
                  placeholder="Contoh: Jl. KH. Wachid Hasyim No. 68..."
                  className="w-full p-2.5 rounded-xl border border-gray-300 text-xs text-gray-800 bg-white focus:ring-2 focus:ring-[#B55A30]"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Kontak Kop Surat (Website, Email, Telepon)</label>
                <input
                  type="text"
                  value={inputKontak}
                  onChange={(e) => setInputKontak(e.target.value)}
                  placeholder="Contoh: www.pa-xxx.go.id, pa.xxx@gmail.com, Telepon. (0xxx) 123456"
                  className="w-full p-2.5 rounded-xl border border-gray-300 text-xs text-gray-800 bg-white focus:ring-2 focus:ring-[#B55A30]"
                />
              </div>

              {/* Pengaturan Logo Instansi (Kop Surat) & Logo Aplikasi */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="p-3 rounded-2xl border border-gray-200 bg-gray-50/70 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-gray-800 flex items-center gap-1.5 text-[11px]">
                      <ImageIcon className="w-3.5 h-3.5 text-[#B55A30]" />
                      Logo Instansi (Kop Surat)
                    </span>
                    {inputLogoInstansi && (
                      <button
                        type="button"
                        onClick={() => setInputLogoInstansi('')}
                        className="text-[10px] font-bold text-red-600 hover:underline flex items-center gap-0.5 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Reset</span>
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="w-12 h-14 rounded-xl bg-white border border-gray-200 flex items-center justify-center p-1 shrink-0 overflow-hidden">
                      <CourtLogo
                        logoInstansi={inputLogoInstansi}
                        namaInstansi={inputInstansi}
                        size={40}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="flex-1 space-y-1.5 min-w-0">
                      <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#1A3B2B] hover:bg-[#2D5A46] text-white text-[11px] font-bold cursor-pointer transition">
                        <Upload className="w-3 h-3" />
                        <span>Upload Logo</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/svg+xml"
                          onChange={(e) => handleUploadLogo(e, setInputLogoInstansi)}
                          className="hidden"
                        />
                      </label>
                      <input
                        type="text"
                        value={inputLogoInstansi.startsWith('data:') ? '' : inputLogoInstansi}
                        onChange={(e) => setInputLogoInstansi(e.target.value)}
                        placeholder={inputLogoInstansi.startsWith('data:') ? 'Gambar terunggah (siap simpan)' : 'Atau tempel URL logo...'}
                        className="w-full px-2 py-1 rounded-lg border border-gray-300 text-[10px] bg-white text-gray-700"
                      />
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-2xl border border-gray-200 bg-gray-50/70 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-gray-800 flex items-center gap-1.5 text-[11px]">
                      <ImageIcon className="w-3.5 h-3.5 text-[#1A3B2B]" />
                      Logo Aplikasi (Opsional)
                    </span>
                    {inputLogoAplikasi && (
                      <button
                        type="button"
                        onClick={() => setInputLogoAplikasi('')}
                        className="text-[10px] font-bold text-red-600 hover:underline flex items-center gap-0.5 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Reset</span>
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="w-12 h-14 rounded-xl bg-white border border-gray-200 flex items-center justify-center p-1 shrink-0 overflow-hidden">
                      <img
                        src={inputLogoAplikasi || logoKlikCuti}
                        alt="Preview Logo Aplikasi"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="flex-1 space-y-1.5 min-w-0">
                      <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#B55A30] hover:bg-[#9E4C27] text-white text-[11px] font-bold cursor-pointer transition">
                        <Upload className="w-3 h-3" />
                        <span>Upload Logo</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/svg+xml"
                          onChange={(e) => handleUploadLogo(e, setInputLogoAplikasi)}
                          className="hidden"
                        />
                      </label>
                      <input
                        type="text"
                        value={inputLogoAplikasi.startsWith('data:') ? '' : inputLogoAplikasi}
                        onChange={(e) => setInputLogoAplikasi(e.target.value)}
                        placeholder={inputLogoAplikasi.startsWith('data:') ? 'Gambar terunggah (siap simpan)' : 'Atau tempel URL logo...'}
                        className="w-full px-2 py-1 rounded-lg border border-gray-300 text-[10px] bg-white text-gray-700"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1.5">Atau Pilih Cepat Nama PA:</label>
                <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto custom-scrollbar p-1">
                  {PRESET_PENGADILAN_AGAMA.map((pa) => (
                    <button
                      key={pa}
                      type="button"
                      onClick={() => setInputInstansi(pa)}
                      className={`px-2.5 py-1 rounded-xl font-semibold text-[11px] transition cursor-pointer border ${
                        inputInstansi.trim().toLowerCase() === pa.toLowerCase()
                          ? 'bg-[#1A3B2B] text-white border-[#1A3B2B] shadow-xs font-bold'
                          : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                      }`}
                    >
                      {pa}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  type="submit"
                  disabled={savingInstansi}
                  className="flex-1 bg-[#1A3B2B] hover:bg-[#2D5A46] text-white py-3 rounded-xl font-bold text-xs shadow-md transition active:scale-95 cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <Check className="w-4 h-4 text-emerald-300" />
                  <span>{savingInstansi ? 'Menyimpan...' : 'Simpan Satker'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditInstansiOpen(false)}
                  className="px-4 py-3 rounded-xl border border-gray-300 text-gray-600 font-bold text-xs hover:bg-gray-100 transition cursor-pointer"
                >
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  )
}
