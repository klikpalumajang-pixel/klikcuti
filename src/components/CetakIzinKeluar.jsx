import React, { useState, useEffect } from 'react'
import { Printer, ArrowLeft, QrCode, PenLine, ShieldCheck, SlidersHorizontal, RotateCcw, Upload, Trash2 } from 'lucide-react'
import Swal from 'sweetalert2'
import { compressLogoFile, createQRCodeDataUrl, formatStrDate, getNamaKotaInstansi, toInputDate } from '../lib/utils'
import CourtLogo from './CourtLogo'

const NAMA_HARI_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
const NAMA_BULAN_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
]

function getHariIndo(dateStr) {
  const iso = toInputDate(dateStr)
  if (!iso) return ''
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return ''
  const dt = new Date(y, m - 1, d)
  return NAMA_HARI_ID[dt.getDay()] || ''
}

function formatTanggalIndo(dateStr) {
  const iso = toInputDate(dateStr)
  if (!iso) return formatStrDate(dateStr)
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return formatStrDate(dateStr)
  return `${d} ${NAMA_BULAN_ID[m - 1] || ''} ${y}`
}

function getJabatanTteLine(jabatanPejabat, namaInstansi) {
  const j = String(jabatanPejabat || '').trim()
  if (!j) return 'KETUA'
  const lower = j.toLowerCase()
  if (lower.startsWith('wakil ketua')) return 'WAKIL KETUA'
  if (lower.startsWith('ketua')) return 'KETUA'
  const instLower = String(namaInstansi || '').toLowerCase()
  if (instLower && lower.endsWith(instLower)) {
    return j.slice(0, j.length - instLower.length).trim().toUpperCase() || j.toUpperCase()
  }
  return j.toUpperCase()
}

export default function CetakIzinKeluar({ dataIzin, appSettings, onBack }) {
  const namaInstansi = appSettings?.namaInstansi || 'Pengadilan Agama'
  const kopBaris1 = appSettings?.kopBaris1 ?? 'MAHKAMAH AGUNG REPUBLIK INDONESIA'
  const kopBaris2 = appSettings?.kopBaris2 ?? 'DIREKTORAT JENDERAL BADAN PERADILAN AGAMA'
  const namaPta = appSettings?.namaPta || 'Pengadilan Tinggi Agama'
  const alamatInstansi = appSettings?.alamatInstansi || 'Alamat Satuan Kerja Pengadilan Agama'
  const kotaInstansi = getNamaKotaInstansi(namaInstansi)
  const isPaLumajang = namaInstansi.toLowerCase().includes('lumajang')
  const kontakInstansi =
    String(appSettings?.kontakInstansi || '').trim() ||
    (isPaLumajang ? 'www.pa-lumajang.go.id, pa.lumajang@gmail.com, Telepon. (0334) 8781874' : '')

  // Mode Tanda Tangan: 'tte_docx' (sesuai .docx resmi), 'qr' (QR Code TTE), 'basah' (TTD Basah)
  const [signMode, setSignMode] = useState('tte_docx')
  const [qrPejabat, setQrPejabat] = useState('')
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false)
  const [overridesById, setOverridesById] = useState({})

  const isHakim = dataIzin?.kategori === 'Hakim'
  const tanggalTtdSource = dataIzin?.tglApproval || dataIzin?.tanggalIzin || ''
  const tglSuratIndo = formatTanggalIndo(tanggalTtdSource)
  const hariIzin = getHariIndo(dataIzin?.tanggalIzin)
  const tglIzinIndo = formatTanggalIndo(dataIzin?.tanggalIzin)
  const jabatanTteUpper = getJabatanTteLine(dataIzin?.jabatanPejabat, namaInstansi)

  const recordKey = dataIzin?.id_izin || 'default'
  const custom = overridesById[recordKey] || {}

  const tempatTanggal = custom.tempatTanggal ?? `${kotaInstansi}, ${tglSuratIndo}`
  const subjudulPenutup = custom.subjudulPenutup ?? 'Pejabat yang memberikan izin,'
  const jabatanBaris1 = custom.jabatanBaris1 ?? jabatanTteUpper
  const jabatanBaris2 = custom.jabatanBaris2 ?? namaInstansi.toUpperCase()
  const namaPenutup = custom.namaPenutup ?? (dataIzin?.namaPejabat || '')
  const nipPenutup = custom.nipPenutup ?? (dataIzin?.nipPejabat || '')
  const logoTteCustom = custom.logoTte ?? null // null = ikuti appSettings?.logoInstansi; string = override kustom

  const updateOverride = (field, value) => {
    setOverridesById((prev) => ({
      ...prev,
      [recordKey]: {
        ...(prev[recordKey] || {}),
        [field]: value
      }
    }))
  }

  const handleResetPenutup = () => {
    setOverridesById((prev) => {
      const next = { ...prev }
      delete next[recordKey]
      return next
    })
  }

  const handleUploadLogoTte = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      Swal.fire('Format Tidak Didukung', 'Pilih file gambar PNG, JPG, WEBP, atau SVG.', 'warning')
      return
    }
    try {
      const dataUrl = await compressLogoFile(file, 220)
      updateOverride('logoTte', dataUrl)
    } catch (err) {
      Swal.fire('Gagal Memproses Logo', err.message || 'File gambar gagal dimuat.', 'error')
    }
  }

  useEffect(() => {
    let isMounted = true
    const buildQr = async () => {
      if (!dataIzin || signMode !== 'qr') {
        if (isMounted) setQrPejabat('')
        return
      }
      const qrText =
        `Ditandatangani secara elektronik oleh: ${namaPenutup} | ${jabatanBaris1} ${jabatanBaris2} | ` +
        `NIP. ${nipPenutup || '-'} | Izin Keluar ${dataIzin.kategori}: ${dataIzin.nama} (${dataIzin.nip}) | ` +
        `Tgl: ${formatStrDate(dataIzin.tanggalIzin)} | ID: ${dataIzin.id_izin}`
      const url = await createQRCodeDataUrl(qrText, { width: 72 })
      if (isMounted) setQrPejabat(url)
    }
    buildQr()
    return () => {
      isMounted = false
    }
  }, [dataIzin, signMode, namaPenutup, jabatanBaris1, jabatanBaris2, nipPenutup])

  if (!dataIzin) return null

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="space-y-4">
      {/* Toolbar Kontrol Cetak (Tidak ikut tercetak) */}
      <div className="no-print bg-white p-4 rounded-2xl shadow-sm border border-gray-200 flex flex-wrap justify-between items-center gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-xs font-bold text-gray-700 transition active:scale-95 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali</span>
            </button>
          )}

          <div className="flex flex-wrap items-center gap-1 bg-gray-100 p-1 rounded-xl text-xs font-bold">
            <button
              type="button"
              onClick={() => setSignMode('tte_docx')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition cursor-pointer ${
                signMode === 'tte_docx' ? 'bg-[#1A3B2B] text-white shadow-xs' : 'text-gray-600 hover:text-black'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Blok TTE Resmi</span>
            </button>
            <button
              type="button"
              onClick={() => setSignMode('qr')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition cursor-pointer ${
                signMode === 'qr' ? 'bg-[#1A3B2B] text-white shadow-xs' : 'text-gray-600 hover:text-black'
              }`}
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>Blok TTE + QR</span>
            </button>
            <button
              type="button"
              onClick={() => setSignMode('basah')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition cursor-pointer ${
                signMode === 'basah' ? 'bg-[#1A3B2B] text-white shadow-xs' : 'text-gray-600 hover:text-black'
              }`}
            >
              <PenLine className="w-3.5 h-3.5" />
              <span>TTD Basah</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsCustomizeOpen((prev) => !prev)}
            className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
              isCustomizeOpen || overridesById[recordKey]
                ? 'bg-emerald-50 text-[#1A3B2B] border-emerald-300 shadow-xs'
                : 'bg-gray-50 hover:bg-gray-100 text-gray-700 border-gray-200'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#B55A30]" />
            <span>Sesuaikan Penutup &amp; Logo</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#B55A30] hover:bg-[#9E4C27] text-white text-xs font-bold shadow-md transition active:scale-95 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Formulir {isHakim ? 'Hakim' : 'ASN'} (A4)</span>
          </button>
        </div>
      </div>

      {/* Panel Penyesuaian Bagian Penutup Surat & Logo TTE (Tidak ikut tercetak) */}
      {isCustomizeOpen && (
        <div className="no-print bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-emerald-200/80 space-y-3.5 text-xs animate-fade-in">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-2.5">
            <div>
              <h4 className="font-black text-[#1A3B2B] text-xs sm:text-sm">
                Sesuaikan Bagian Penutup Surat &amp; Logo TTE
              </h4>
              <p className="text-[11px] text-gray-500">
                Ubah tempat/tanggal, jabatan, nama, NIP penandatangan, atau logo TTE langsung sebelum mencetak.
              </p>
            </div>
            <button
              type="button"
              onClick={handleResetPenutup}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-[11px] cursor-pointer transition"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset ke Data Surat</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-gray-700 mb-1">Tempat &amp; Tanggal Surat</label>
              <input
                type="text"
                value={tempatTanggal}
                onChange={(e) => updateOverride('tempatTanggal', e.target.value)}
                placeholder="Contoh: Lumajang, 7 Desember 2026"
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs text-gray-800 bg-white focus:ring-2 focus:ring-[#B55A30]"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Keterangan Pemberi Izin</label>
              <input
                type="text"
                value={subjudulPenutup}
                onChange={(e) => updateOverride('subjudulPenutup', e.target.value)}
                placeholder="Pejabat yang memberikan izin,"
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs text-gray-800 bg-white focus:ring-2 focus:ring-[#B55A30]"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Jabatan Penandatangan (Baris 1)</label>
              <input
                type="text"
                value={jabatanBaris1}
                onChange={(e) => updateOverride('jabatanBaris1', e.target.value)}
                placeholder="Contoh: KETUA / PLH. KETUA"
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs text-gray-800 bg-white focus:ring-2 focus:ring-[#B55A30]"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Satuan Kerja (Baris 2)</label>
              <input
                type="text"
                value={jabatanBaris2}
                onChange={(e) => updateOverride('jabatanBaris2', e.target.value)}
                placeholder="Contoh: PENGADILAN AGAMA LUMAJANG"
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs text-gray-800 bg-white focus:ring-2 focus:ring-[#B55A30]"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Nama Pejabat Penandatangan</label>
              <input
                type="text"
                value={namaPenutup}
                onChange={(e) => updateOverride('namaPenutup', e.target.value)}
                placeholder="Nama lengkap & gelar pejabat"
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs text-gray-800 bg-white focus:ring-2 focus:ring-[#B55A30]"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">NIP Pejabat Penandatangan</label>
              <input
                type="text"
                value={nipPenutup}
                onChange={(e) => updateOverride('nipPenutup', e.target.value)}
                placeholder="Kosongkan bila tidak ditampilkan"
                className="w-full px-3 py-2 rounded-xl border border-gray-300 font-mono text-xs text-gray-800 bg-white focus:ring-2 focus:ring-[#B55A30]"
              />
            </div>
          </div>

          <div className="p-3 rounded-xl bg-gray-50 border border-gray-200 flex flex-wrap items-center gap-3">
            <div className="w-11 h-12 rounded-lg bg-white border border-gray-200 flex items-center justify-center p-1 shrink-0 overflow-hidden">
              <CourtLogo
                logoInstansi={logoTteCustom !== null ? logoTteCustom : appSettings?.logoInstansi}
                namaInstansi={namaInstansi}
                size={36}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex-1 min-w-[200px] space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-extrabold text-gray-800 text-[11px]">Logo pada Blok TTE Penutup</span>
                {logoTteCustom !== null && (
                  <button
                    type="button"
                    onClick={() => updateOverride('logoTte', null)}
                    className="text-[10px] font-bold text-red-600 hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Gunakan Logo Default Satker</span>
                  </button>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#1A3B2B] hover:bg-[#2D5A46] text-white text-[11px] font-bold cursor-pointer transition shrink-0">
                  <Upload className="w-3 h-3" />
                  <span>Ganti Logo TTE</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    onChange={handleUploadLogoTte}
                    className="hidden"
                  />
                </label>
                <input
                  type="text"
                  value={logoTteCustom && !logoTteCustom.startsWith('data:') ? logoTteCustom : ''}
                  onChange={(e) => updateOverride('logoTte', e.target.value)}
                  placeholder={logoTteCustom?.startsWith('data:') ? 'Logo TTE kustom terunggah' : 'Atau tempel URL logo TTE...'}
                  className="flex-1 min-w-[160px] px-2.5 py-1.5 rounded-lg border border-gray-300 text-[11px] bg-white text-gray-700"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* LEMBAR CETAK RESMI A4 - SESUAI izin_hakim.docx & izin_asn.docx      */}
      {/* =================================================================== */}
      <div
        className="print-clean bg-white px-8 py-9 sm:px-14 sm:py-10 rounded-2xl shadow-xl border border-gray-300 max-w-[210mm] mx-auto text-black leading-[1.45] print:px-6 print:py-4 print:border-none print:shadow-none print:max-w-none"
        style={{ fontFamily: "'Bookman Old Style', Georgia, 'Times New Roman', serif" }}
      >
        {/* KOP SURAT RESMI (Identik Table 1 di izin_hakim.docx & izin_asn.docx) */}
        <table
          className="w-full mb-5"
          style={{ borderCollapse: 'collapse', borderBottom: '2px solid #000000' }}
        >
          <tbody>
            <tr>
              <td className="w-[16%] align-middle pb-2.5 pr-2 text-center">
                <CourtLogo
                  logoInstansi={appSettings?.logoInstansi}
                  namaInstansi={namaInstansi}
                  size={62}
                  className="w-[68px] h-[78px] object-contain mx-auto"
                />
              </td>
              <td className="w-[84%] align-middle pb-2.5 text-center">
                {kopBaris1 && (
                  <p className="font-bold uppercase tracking-tight leading-[1.22]" style={{ fontSize: '13pt' }}>
                    {kopBaris1}
                  </p>
                )}
                {kopBaris2 && (
                  <p className="font-bold uppercase tracking-tight leading-[1.22]" style={{ fontSize: '13pt' }}>
                    {kopBaris2}
                  </p>
                )}
                <p className="font-bold uppercase tracking-tight leading-[1.22]" style={{ fontSize: '13pt' }}>
                  {namaPta.toUpperCase()}
                </p>
                <p className="font-bold uppercase tracking-tight leading-[1.22]" style={{ fontSize: '13pt' }}>
                  {namaInstansi.toUpperCase()}
                </p>
                <p className="leading-[1.3] mt-0.5" style={{ fontSize: '8pt' }}>
                  {alamatInstansi}
                </p>
                {kontakInstansi && (
                  <p className="leading-[1.3]" style={{ fontSize: '8pt' }}>
                    {kontakInstansi}
                  </p>
                )}
              </td>
            </tr>
          </tbody>
        </table>

        {isHakim ? (
          /* =============================================================== */
          /* TEMPLATE 1: HAKIM (izin_hakim.docx)                             */
          /* =============================================================== */
          <>
            <div className="text-center my-6">
              <p className="font-bold uppercase" style={{ fontSize: '12pt' }}>
                IZIN KELUAR KANTOR
              </p>
            </div>

            <table className="w-full mb-5" style={{ borderCollapse: 'collapse', fontSize: '12pt', lineHeight: '1.65' }}>
              <tbody>
                <tr>
                  <td className="w-[41%] align-top py-1">Yang bertanda tangan dibawah ini</td>
                  <td className="w-[3%] align-top py-1 text-center">:</td>
                  <td className="w-[56%] align-top py-1 font-semibold">{dataIzin.namaPejabat}</td>
                </tr>
                <tr>
                  <td className="align-top py-1">Selaku</td>
                  <td className="align-top py-1 text-center">:</td>
                  <td className="align-top py-1">{dataIzin.jabatanPejabat}</td>
                </tr>
                <tr>
                  <td className="align-top py-1">Dengan ini memberikan izin kepada</td>
                  <td className="align-top py-1 text-center">:</td>
                  <td className="align-top py-1">
                    <span className="font-semibold block">{dataIzin.nama}</span>
                    {dataIzin.nip && (
                      <span className="block" style={{ fontSize: '11pt' }}>
                        NIP. {dataIzin.nip}
                      </span>
                    )}
                  </td>
                </tr>
                <tr>
                  <td className="align-top py-1">Untuk keluar kantor pada</td>
                  <td className="align-top py-1 text-center">:</td>
                  <td className="align-top py-1">
                    {hariIzin ? `${hariIzin}, ${tglIzinIndo}` : tglIzinIndo}
                  </td>
                </tr>
                <tr>
                  <td className="align-top py-1" />
                  <td className="align-top py-1" />
                  <td className="align-top py-1">
                    Pukul <span className="font-semibold px-1">{dataIzin.jamKeluar}</span> s.d.{' '}
                    <span className="font-semibold px-1">{dataIzin.jamKembali}</span> WIB
                  </td>
                </tr>
                <tr>
                  <td className="align-top py-1">Untuk keperluan</td>
                  <td className="align-top py-1 text-center">:</td>
                  <td className="align-top py-1 text-justify">{dataIzin.keperluan}</td>
                </tr>
              </tbody>
            </table>

            <p className="text-justify mb-7" style={{ fontSize: '12pt', lineHeight: '1.6' }}>
              Demikian izin ini diberikan kepada yang bersangkutan untuk digunakan sebagaimana mestinya.
            </p>
          </>
        ) : (
          /* =============================================================== */
          /* TEMPLATE 2: ASN (izin_asn.docx)                                 */
          /* =============================================================== */
          <>
            <div className="text-center my-6">
              <p className="font-bold uppercase" style={{ fontSize: '12pt' }}>
                SURAT IZIN KELUAR KANTOR
              </p>
            </div>

            <p className="mb-2" style={{ fontSize: '12pt' }}>
              Pejabat yang bertanda tangan dibawah ini:
            </p>

            <table className="w-full mb-5" style={{ borderCollapse: 'collapse', fontSize: '12pt', lineHeight: '1.6' }}>
              <tbody>
                <tr>
                  <td className="w-[18%] align-top py-0.5">Nama</td>
                  <td className="w-[3%] align-top py-0.5 text-center">:</td>
                  <td className="w-[79%] align-top py-0.5 font-semibold">{dataIzin.namaPejabat}</td>
                </tr>
                <tr>
                  <td className="align-top py-0.5">NIP</td>
                  <td className="align-top py-0.5 text-center">:</td>
                  <td className="align-top py-0.5">{dataIzin.nipPejabat || '-'}</td>
                </tr>
                <tr>
                  <td className="align-top py-0.5">Jabatan</td>
                  <td className="align-top py-0.5 text-center">:</td>
                  <td className="align-top py-0.5">{dataIzin.jabatanPejabat}</td>
                </tr>
              </tbody>
            </table>

            <p className="mb-2" style={{ fontSize: '12pt' }}>
              Memberikan izin keluar kantor kepada:
            </p>

            <table className="w-full mb-7" style={{ borderCollapse: 'collapse', fontSize: '12pt', lineHeight: '1.65' }}>
              <tbody>
                <tr>
                  <td className="w-[33%] align-top py-1">Nama</td>
                  <td className="w-[3%] align-top py-1 text-center">:</td>
                  <td className="w-[64%] align-top py-1 font-semibold">{dataIzin.nama}</td>
                </tr>
                <tr>
                  <td className="align-top py-1">NIP/Golongan</td>
                  <td className="align-top py-1 text-center">:</td>
                  <td className="align-top py-1">
                    {dataIzin.nip} / {dataIzin.golongan || '-'}
                  </td>
                </tr>
                <tr>
                  <td className="align-top py-1">Unit Kerja</td>
                  <td className="align-top py-1 text-center">:</td>
                  <td className="align-top py-1">{dataIzin.unit || namaInstansi}</td>
                </tr>
                <tr>
                  <td className="align-top py-1">Untuk Keluar kantor pada</td>
                  <td className="align-top py-1 text-center">:</td>
                  <td className="align-top py-1">
                    {hariIzin ? `${hariIzin}, ${tglIzinIndo}` : tglIzinIndo}
                  </td>
                </tr>
                <tr>
                  <td className="align-top py-1" />
                  <td className="align-top py-1" />
                  <td className="align-top py-1">
                    Pukul <span className="font-semibold px-1">{dataIzin.jamKeluar}</span> s.d.{' '}
                    <span className="font-semibold px-1">{dataIzin.jamKembali}</span> WIB
                  </td>
                </tr>
                <tr>
                  <td className="align-top py-1">Untuk Keperluan</td>
                  <td className="align-top py-1 text-center">:</td>
                  <td className="align-top py-1 text-justify">{dataIzin.keperluan}</td>
                </tr>
              </tbody>
            </table>
          </>
        )}

        {/* BLOK TANDA TANGAN PEJABAT (Identik Table 3/4 izin_hakim.docx & izin_asn.docx) */}
        <div style={{ marginLeft: '46%' }}>
          <p style={{ fontSize: '12pt', lineHeight: '1.45' }}>
            {tempatTanggal}
          </p>
          {subjudulPenutup && (
            <p className="mb-2" style={{ fontSize: '12pt', lineHeight: '1.45' }}>
              {subjudulPenutup}
            </p>
          )}

          {signMode === 'basah' ? (
            <div style={{ fontSize: '12pt' }}>
              <div className="h-20" />
              <p className="font-bold underline underline-offset-2">{namaPenutup}</p>
              {nipPenutup && <p>NIP. {nipPenutup}</p>}
            </div>
          ) : (
            <table className="mt-2" style={{ borderCollapse: 'collapse' }}>
              <tbody>
                <tr>
                  <td
                    className="align-middle pr-2.5 text-center"
                    style={{ width: '64px', borderRight: '2.5px solid #9BBB59' }}
                  >
                    {signMode === 'qr' && qrPejabat ? (
                      <img
                        src={qrPejabat}
                        alt="QR TTE Pejabat"
                        className="w-[58px] h-[58px] object-contain mx-auto"
                      />
                    ) : (
                      <CourtLogo
                        logoInstansi={logoTteCustom !== null ? logoTteCustom : appSettings?.logoInstansi}
                        namaInstansi={namaInstansi}
                        size={48}
                        className="w-[52px] h-[60px] object-contain mx-auto"
                      />
                    )}
                  </td>
                  <td
                    className="align-middle pl-2.5"
                    style={{ fontFamily: 'Arial, Helvetica, sans-serif', fontSize: '10pt', lineHeight: '1.28' }}
                  >
                    <p>Ditandatangani secara elektronik oleh:</p>
                    {jabatanBaris1 && <p className="font-semibold">{jabatanBaris1}</p>}
                    {jabatanBaris2 && <p className="font-semibold">{jabatanBaris2}</p>}
                    {namaPenutup && <p className="font-semibold">{String(namaPenutup).toUpperCase()}</p>}
                    {nipPenutup && <p>NIP. {nipPenutup}</p>}
                  </td>
                </tr>
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}
