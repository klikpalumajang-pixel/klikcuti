import React, { useState } from 'react'
import Swal from 'sweetalert2'
import {
  Building2,
  Check,
  Image as ImageIcon,
  RotateCcw,
  Trash2,
  Upload,
  FileText
} from 'lucide-react'
import logoKlikCuti from '../assets/logo-klikcuti.png'
import { compressLogoFile } from '../lib/utils'
import CourtLogo from './CourtLogo'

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

/**
 * Halaman Khusus Panel Admin: Pengaturan Kop Surat, Identitas Satker, & Logo.
 */
export default function AdminKopSuratTab({ appSettings, onUpdateAppSettings }) {
  const [kopBaris1, setKopBaris1] = useState(
    appSettings?.kopBaris1 ?? 'MAHKAMAH AGUNG REPUBLIK INDONESIA'
  )
  const [kopBaris2, setKopBaris2] = useState(
    appSettings?.kopBaris2 ?? 'DIREKTORAT JENDERAL BADAN PERADILAN AGAMA'
  )
  const [namaPta, setNamaPta] = useState(appSettings?.namaPta || 'Pengadilan Tinggi Agama')
  const [namaInstansi, setNamaInstansi] = useState(appSettings?.namaInstansi || 'Pengadilan Agama')
  const [kodeSatker, setKodeSatker] = useState(appSettings?.kodeSatker || 'WXX-AX')
  const [alamatInstansi, setAlamatInstansi] = useState(
    appSettings?.alamatInstansi || 'Alamat Satuan Kerja Pengadilan Agama'
  )
  const [kontakInstansi, setKontakInstansi] = useState(appSettings?.kontakInstansi || '')
  const [logoInstansi, setLogoInstansi] = useState(appSettings?.logoInstansi || '')
  const [logoAplikasi, setLogoAplikasi] = useState(appSettings?.logoAplikasi || '')
  const [saving, setSaving] = useState(false)

  const handleUploadLogo = async (e, setter) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      Swal.fire('Format Tidak Didukung', 'Pilih file gambar PNG, JPG, WEBP, atau SVG.', 'warning')
      return
    }
    try {
      const dataUrl = await compressLogoFile(file, 220)
      setter(dataUrl)
    } catch (err) {
      Swal.fire('Gagal Memproses Gambar', err.message || 'File gambar gagal dimuat.', 'error')
    }
  }

  const handleResetDefault = () => {
    setKopBaris1('MAHKAMAH AGUNG REPUBLIK INDONESIA')
    setKopBaris2('DIREKTORAT JENDERAL BADAN PERADILAN AGAMA')
    setLogoInstansi('')
    setLogoAplikasi('')
  }

  const handleSimpan = async (e) => {
    e.preventDefault()
    if (!onUpdateAppSettings) return

    const cleanInstansi = String(namaInstansi || '').trim()
    const cleanKode = String(kodeSatker || '').trim().toUpperCase()
    const cleanPta = String(namaPta || '').trim()
    const cleanAlamat = String(alamatInstansi || '').trim()

    if (!cleanInstansi || !cleanKode || !cleanPta || !cleanAlamat) {
      Swal.fire(
        'Data Belum Lengkap',
        'Nama Pengadilan Agama, Kode Satker, Nama PTA, dan Alamat Kop wajib diisi.',
        'warning'
      )
      return
    }

    setSaving(true)
    const res = await onUpdateAppSettings({
      kopBaris1: String(kopBaris1 || '').trim(),
      kopBaris2: String(kopBaris2 || '').trim(),
      namaInstansi: cleanInstansi,
      kodeSatker: cleanKode,
      namaPta: cleanPta,
      alamatInstansi: cleanAlamat,
      kontakInstansi: String(kontakInstansi || '').trim(),
      logoInstansi: String(logoInstansi || '').trim(),
      logoAplikasi: String(logoAplikasi || '').trim()
    })
    setSaving(false)

    if (res?.success) {
      Swal.fire({
        icon: 'success',
        title: 'Pengaturan Kop Surat Tersimpan!',
        text: `Kop surat, identitas ${cleanInstansi} (${cleanKode}), dan logo berhasil diperbarui.`,
        confirmButtonColor: '#1A3B2B',
        timer: 2400
      })
    } else {
      Swal.fire('Gagal Menyimpan', res?.message || 'Tidak dapat menyimpan pengaturan kop surat.', 'error')
    }
  }

  const isLumajang = namaInstansi.toLowerCase().includes('lumajang')
  const previewKontak =
    String(kontakInstansi || '').trim() ||
    (isLumajang ? 'www.pa-lumajang.go.id, pa.lumajang@gmail.com, Telepon. (0334) 8781874' : '')

  return (
    <div className="max-w-4xl mx-auto space-y-5 animate-fade-in">
      {/* Header Banner */}
      <div className="bg-gradient-to-br from-[#1A3B2B] via-[#214B36] to-[#2D5A46] rounded-3xl p-6 text-white shadow-xl border border-emerald-900/50">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-400/20 border border-amber-300/30 text-amber-200 text-[10px] font-extrabold uppercase tracking-wider mb-2">
              <FileText className="w-3 h-3" />
              <span>Panel Khusus Administrator</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight">
              Pengaturan Kop Surat &amp; Identitas Satker
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/90 mt-1">
              Sesuaikan logo, struktur teks kop surat resmi, alamat, kontak, dan kode satker untuk seluruh cetakan instansi.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetDefault}
            className="self-start sm:self-center inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/20 transition cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Baris 1-2 &amp; Logo</span>
          </button>
        </div>
      </div>

      {/* Pratinjau Langsung Kop Surat Resmi */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-sm border border-gray-200 space-y-3">
        <div className="flex items-center justify-between border-b border-gray-100 pb-2.5">
          <span className="text-xs font-black text-[#1A3B2B] uppercase tracking-wider">
            Pratinjau Langsung Kop Surat Resmi
          </span>
          <span className="text-[11px] font-semibold text-gray-500">
            Diterapkan pada Formulir Cetak Izin Keluar &amp; Rekapitulasi Cuti
          </span>
        </div>

        <div
          className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-6 text-black overflow-x-auto"
          style={{ fontFamily: "'Bookman Old Style', Georgia, 'Times New Roman', serif" }}
        >
          <table
            className="w-full min-w-[540px]"
            style={{ borderCollapse: 'collapse', borderBottom: '2.5px solid #000000' }}
          >
            <tbody>
              <tr>
                <td className="w-[15%] align-middle pb-2.5 pr-3 text-center">
                  <CourtLogo
                    logoInstansi={logoInstansi}
                    namaInstansi={namaInstansi}
                    size={64}
                    className="w-[68px] h-[78px] object-contain mx-auto"
                  />
                </td>
                <td className="w-[85%] align-middle pb-2.5 text-center">
                  {kopBaris1 && (
                    <p className="font-bold uppercase tracking-tight leading-[1.2]" style={{ fontSize: '12.5pt' }}>
                      {kopBaris1}
                    </p>
                  )}
                  {kopBaris2 && (
                    <p className="font-bold uppercase tracking-tight leading-[1.2]" style={{ fontSize: '12.5pt' }}>
                      {kopBaris2}
                    </p>
                  )}
                  <p className="font-bold uppercase tracking-tight leading-[1.2]" style={{ fontSize: '12.5pt' }}>
                    {String(namaPta || '').toUpperCase()}
                  </p>
                  <p className="font-bold uppercase tracking-tight leading-[1.2]" style={{ fontSize: '12.5pt' }}>
                    {String(namaInstansi || '').toUpperCase()}
                  </p>
                  <p className="leading-[1.35] mt-0.5" style={{ fontSize: '8.5pt' }}>
                    {alamatInstansi}
                  </p>
                  {previewKontak && (
                    <p className="leading-[1.35]" style={{ fontSize: '8.5pt' }}>
                      {previewKontak}
                    </p>
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Form Pengaturan Kop Surat & Logo */}
      <form
        onSubmit={handleSimpan}
        className="bg-white rounded-3xl p-5 sm:p-6 shadow-sm border border-gray-200 space-y-4 text-xs"
      >
        <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
          <Building2 className="w-5 h-5 text-[#B55A30]" />
          <h2 className="text-sm sm:text-base font-black text-gray-800">
            Edit Susunan Kop Surat &amp; Identitas Satuan Kerja
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block font-bold text-gray-700 mb-1">Baris 1 Kop (Lembaga Induk)</label>
            <input
              type="text"
              value={kopBaris1}
              onChange={(e) => setKopBaris1(e.target.value)}
              placeholder="MAHKAMAH AGUNG REPUBLIK INDONESIA"
              className="w-full p-2.5 rounded-xl border border-gray-300 font-bold text-xs text-gray-800 bg-white focus:ring-2 focus:ring-[#B55A30]"
            />
          </div>

          <div>
            <label className="block font-bold text-gray-700 mb-1">Baris 2 Kop (Direktorat Jenderal)</label>
            <input
              type="text"
              value={kopBaris2}
              onChange={(e) => setKopBaris2(e.target.value)}
              placeholder="DIREKTORAT JENDERAL BADAN PERADILAN AGAMA"
              className="w-full p-2.5 rounded-xl border border-gray-300 font-bold text-xs text-gray-800 bg-white focus:ring-2 focus:ring-[#B55A30]"
            />
          </div>

          <div>
            <label className="block font-bold text-gray-700 mb-1">Baris 3 Kop (Pengadilan Tinggi Agama) *</label>
            <input
              type="text"
              value={namaPta}
              onChange={(e) => setNamaPta(e.target.value)}
              placeholder="Contoh: Pengadilan Tinggi Agama Surabaya"
              className="w-full p-2.5 rounded-xl border border-gray-300 font-bold text-xs text-gray-800 bg-white focus:ring-2 focus:ring-[#B55A30]"
              required
            />
          </div>

          <div>
            <label className="block font-bold text-gray-700 mb-1">Baris 4 Kop (Nama Satuan Kerja) *</label>
            <input
              type="text"
              value={namaInstansi}
              onChange={(e) => setNamaInstansi(e.target.value)}
              placeholder="Contoh: Pengadilan Agama Lumajang"
              className="w-full p-2.5 rounded-xl border border-gray-300 font-bold text-xs text-gray-800 bg-white focus:ring-2 focus:ring-[#B55A30]"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div>
            <label className="block font-bold text-gray-700 mb-1">Kode Satker Nomor Surat *</label>
            <input
              type="text"
              value={kodeSatker}
              onChange={(e) => setKodeSatker(e.target.value)}
              placeholder="Contoh: W13-A8"
              className="w-full p-2.5 rounded-xl border border-gray-300 font-mono font-bold text-xs text-gray-800 bg-white focus:ring-2 focus:ring-[#B55A30]"
              required
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-bold text-gray-700 mb-1">Kontak Kop Surat (Website, Email, Telepon)</label>
            <input
              type="text"
              value={kontakInstansi}
              onChange={(e) => setKontakInstansi(e.target.value)}
              placeholder="Contoh: www.pa-lumajang.go.id, pa.lumajang@gmail.com, Telepon. (0334) 8781874"
              className="w-full p-2.5 rounded-xl border border-gray-300 text-xs text-gray-800 bg-white focus:ring-2 focus:ring-[#B55A30]"
            />
          </div>
        </div>

        <div>
          <label className="block font-bold text-gray-700 mb-1">Alamat Lengkap Kop Surat *</label>
          <textarea
            rows={2}
            value={alamatInstansi}
            onChange={(e) => setAlamatInstansi(e.target.value)}
            placeholder="Contoh: Jl. KH. Wachid Hasyim No. 68, Tompokersan, Kec. Lumajang..."
            className="w-full p-2.5 rounded-xl border border-gray-300 text-xs text-gray-800 bg-white focus:ring-2 focus:ring-[#B55A30]"
            required
          />
        </div>

        <div>
          <label className="block font-bold text-gray-700 mb-1.5">Pilih Cepat Nama Satker:</label>
          <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto custom-scrollbar p-1">
            {PRESET_PENGADILAN_AGAMA.map((pa) => (
              <button
                key={pa}
                type="button"
                onClick={() => setNamaInstansi(pa)}
                className={`px-2.5 py-1 rounded-xl font-semibold text-[11px] transition cursor-pointer border ${
                  namaInstansi.trim().toLowerCase() === pa.toLowerCase()
                    ? 'bg-[#1A3B2B] text-white border-[#1A3B2B] shadow-xs font-bold'
                    : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                }`}
              >
                {pa}
              </button>
            ))}
          </div>
        </div>

        {/* Upload Logo Kop Surat & Logo Aplikasi */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
          <div className="p-3.5 rounded-2xl border border-gray-200 bg-gray-50/70 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-gray-800 flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4 text-[#B55A30]" />
                Logo Kop Surat (Instansi)
              </span>
              {logoInstansi && (
                <button
                  type="button"
                  onClick={() => setLogoInstansi('')}
                  className="text-[11px] font-bold text-red-600 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>
            <div className="flex items-center gap-3">
              <div className="w-14 h-16 rounded-xl bg-white border border-gray-200 flex items-center justify-center p-1 shrink-0 overflow-hidden">
                <CourtLogo
                  logoInstansi={logoInstansi}
                  namaInstansi={namaInstansi}
                  size={44}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="flex-1 space-y-1.5 min-w-0">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1A3B2B] hover:bg-[#2D5A46] text-white text-[11px] font-bold cursor-pointer transition">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Logo Instansi</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    onChange={(e) => handleUploadLogo(e, setLogoInstansi)}
                    className="hidden"
                  />
                </label>
                <input
                  type="text"
                  value={logoInstansi.startsWith('data:') ? '' : logoInstansi}
                  onChange={(e) => setLogoInstansi(e.target.value)}
                  placeholder={
                    logoInstansi.startsWith('data:')
                      ? 'Logo instansi terunggah (siap simpan)'
                      : 'Atau tempel URL logo instansi...'
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-gray-300 text-[11px] bg-white text-gray-700"
                />
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl border border-gray-200 bg-gray-50/70 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-gray-800 flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4 text-[#1A3B2B]" />
                Logo Aplikasi (Opsional)
              </span>
              {logoAplikasi && (
                <button
                  type="button"
                  onClick={() => setLogoAplikasi('')}
                  className="text-[11px] font-bold text-red-600 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>
            <div className="flex items-center gap-3">
              <div className="w-14 h-16 rounded-xl bg-white border border-gray-200 flex items-center justify-center p-1 shrink-0 overflow-hidden">
                <img
                  src={logoAplikasi || logoKlikCuti}
                  alt="Preview Logo Aplikasi"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="flex-1 space-y-1.5 min-w-0">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#B55A30] hover:bg-[#9E4C27] text-white text-[11px] font-bold cursor-pointer transition">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Logo Aplikasi</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    onChange={(e) => handleUploadLogo(e, setLogoAplikasi)}
                    className="hidden"
                  />
                </label>
                <input
                  type="text"
                  value={logoAplikasi.startsWith('data:') ? '' : logoAplikasi}
                  onChange={(e) => setLogoAplikasi(e.target.value)}
                  placeholder={
                    logoAplikasi.startsWith('data:')
                      ? 'Logo aplikasi terunggah (siap simpan)'
                      : 'Atau tempel URL logo aplikasi...'
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-gray-300 text-[11px] bg-white text-gray-700"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="w-full sm:w-auto px-6 py-3 bg-[#1A3B2B] hover:bg-[#2D5A46] text-white rounded-xl font-bold text-xs shadow-md transition active:scale-95 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Check className="w-4 h-4 text-emerald-300" />
            <span>{saving ? 'Menyimpan...' : 'Simpan Pengaturan Kop Surat'}</span>
          </button>
        </div>
      </form>
    </div>
  )
}
