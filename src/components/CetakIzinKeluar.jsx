import React, { useState, useEffect } from 'react'
import { Printer, ArrowLeft, QrCode, PenLine, ShieldCheck } from 'lucide-react'
import logoPaLumajang from '../assets/logo-pa-lumajang.png'
import { createQRCodeDataUrl, formatStrDate, getNamaKotaInstansi, toInputDate } from '../lib/utils'

function GenericCourtSeal({ size = 64 }) {
  return (
    <svg
      width={size}
      height={Math.round(size * 1.15)}
      viewBox="0 0 100 115"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="mx-auto"
      aria-label="Lambang Lembaga Peradilan"
    >
      <ellipse cx="50" cy="57.5" rx="45" ry="52" fill="#1A3B2B" stroke="#C8A236" strokeWidth="4" />
      <ellipse cx="50" cy="57.5" rx="37" ry="44" fill="none" stroke="#E5C558" strokeWidth="1.5" strokeDasharray="3 2" />
      <path d="M50 24V82" stroke="#F6E27A" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M26 38H74" stroke="#F6E27A" strokeWidth="3" strokeLinecap="round" />
      <path d="M26 38L18 57H34L26 38Z" stroke="#F6E27A" strokeWidth="2" fill="#C8A236" fillOpacity="0.25" />
      <path d="M74 38L66 57H82L74 38Z" stroke="#F6E27A" strokeWidth="2" fill="#C8A236" fillOpacity="0.25" />
      <path d="M36 82H64" stroke="#F6E27A" strokeWidth="4" strokeLinecap="round" />
      <circle cx="50" cy="24" r="4" fill="#F6E27A" />
    </svg>
  )
}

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
  const namaPta = appSettings?.namaPta || 'Pengadilan Tinggi Agama'
  const alamatInstansi = appSettings?.alamatInstansi || 'Alamat Satuan Kerja Pengadilan Agama'
  const kotaInstansi = getNamaKotaInstansi(namaInstansi)
  const isPaLumajang = namaInstansi.toLowerCase().includes('lumajang')

  // Mode Tanda Tangan: 'tte_docx' (sesuai .docx resmi), 'qr' (QR Code TTE), 'basah' (TTD Basah)
  const [signMode, setSignMode] = useState('tte_docx')
  const [qrPejabat, setQrPejabat] = useState('')

  const isHakim = dataIzin?.kategori === 'Hakim'
  const tanggalTtdSource = dataIzin?.tglApproval || dataIzin?.tanggalIzin || ''
  const tglSuratIndo = formatTanggalIndo(tanggalTtdSource)
  const hariIzin = getHariIndo(dataIzin?.tanggalIzin)
  const tglIzinIndo = formatTanggalIndo(dataIzin?.tanggalIzin)
  const jabatanTteUpper = getJabatanTteLine(dataIzin?.jabatanPejabat, namaInstansi)

  useEffect(() => {
    let isMounted = true
    const buildQr = async () => {
      if (!dataIzin || signMode !== 'qr') {
        if (isMounted) setQrPejabat('')
        return
      }
      const qrText =
        `Ditandatangani secara elektronik oleh: ${dataIzin.namaPejabat} | ${jabatanTteUpper} ${namaInstansi} | ` +
        `NIP. ${dataIzin.nipPejabat || '-'} | Izin Keluar ${dataIzin.kategori}: ${dataIzin.nama} (${dataIzin.nip}) | ` +
        `Tgl: ${formatStrDate(dataIzin.tanggalIzin)} | ID: ${dataIzin.id_izin}`
      const url = await createQRCodeDataUrl(qrText, { width: 72 })
      if (isMounted) setQrPejabat(url)
    }
    buildQr()
    return () => {
      isMounted = false
    }
  }, [dataIzin, signMode, namaInstansi, jabatanTteUpper])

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

        <button
          type="button"
          onClick={handlePrint}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#B55A30] hover:bg-[#9E4C27] text-white text-xs font-bold shadow-md transition active:scale-95 cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          <span>Cetak Formulir {isHakim ? 'Hakim' : 'ASN'} (A4)</span>
        </button>
      </div>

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
                {isPaLumajang ? (
                  <img
                    src={logoPaLumajang}
                    alt={`Logo ${namaInstansi}`}
                    className="w-[68px] h-[78px] object-contain mx-auto"
                  />
                ) : (
                  <GenericCourtSeal size={62} />
                )}
              </td>
              <td className="w-[84%] align-middle pb-2.5 text-center">
                <p className="font-bold uppercase tracking-tight leading-[1.22]" style={{ fontSize: '13pt' }}>
                  MAHKAMAH AGUNG REPUBLIK INDONESIA
                </p>
                <p className="font-bold uppercase tracking-tight leading-[1.22]" style={{ fontSize: '13pt' }}>
                  DIREKTORAT JENDERAL BADAN PERADILAN AGAMA
                </p>
                <p className="font-bold uppercase tracking-tight leading-[1.22]" style={{ fontSize: '13pt' }}>
                  {namaPta.toUpperCase()}
                </p>
                <p className="font-bold uppercase tracking-tight leading-[1.22]" style={{ fontSize: '13pt' }}>
                  {namaInstansi.toUpperCase()}
                </p>
                <p className="leading-[1.3] mt-0.5" style={{ fontSize: '8pt' }}>
                  {alamatInstansi}
                </p>
                {isPaLumajang && (
                  <p className="leading-[1.3]" style={{ fontSize: '8pt' }}>
                    www.pa-lumajang.go.id, pa.lumajang@gmail.com, Telepon. (0334) 8781874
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
            {kotaInstansi}, {tglSuratIndo}
          </p>
          <p className="mb-2" style={{ fontSize: '12pt', lineHeight: '1.45' }}>
            Pejabat yang memberikan izin,
          </p>

          {signMode === 'basah' ? (
            <div style={{ fontSize: '12pt' }}>
              <div className="h-20" />
              <p className="font-bold underline underline-offset-2">{dataIzin.namaPejabat}</p>
              {dataIzin.nipPejabat && <p>NIP. {dataIzin.nipPejabat}</p>}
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
                    ) : isPaLumajang ? (
                      <img
                        src={logoPaLumajang}
                        alt="Logo TTE"
                        className="w-[52px] h-[60px] object-contain mx-auto"
                      />
                    ) : (
                      <GenericCourtSeal size={48} />
                    )}
                  </td>
                  <td
                    className="align-middle pl-2.5"
                    style={{ fontFamily: 'Arial, Helvetica, sans-serif', fontSize: '10pt', lineHeight: '1.28' }}
                  >
                    <p>Ditandatangani secara elektronik oleh:</p>
                    <p className="font-semibold">{jabatanTteUpper}</p>
                    <p className="font-semibold">{namaInstansi.toUpperCase()}</p>
                    <p className="font-semibold">{String(dataIzin.namaPejabat || '').toUpperCase()}</p>
                    <p>NIP. {dataIzin.nipPejabat || '-'}</p>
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
