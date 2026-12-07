import React, { useState, useEffect } from 'react'
import { Printer, ArrowLeft, QrCode, PenLine } from 'lucide-react'
import { createQRCodeDataUrl, formatStrDate, getNamaKotaInstansi, toInputDate } from '../lib/utils'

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

export default function CetakIzinKeluar({ dataIzin, appSettings, onBack }) {
  const namaInstansi = appSettings?.namaInstansi || 'Pengadilan Agama'
  const kotaInstansi = getNamaKotaInstansi(namaInstansi)

  const [useQrTte, setUseQrTte] = useState(false)
  const [showJamDiAsn, setShowJamDiAsn] = useState(false)
  const [qrPejabat, setQrPejabat] = useState('')

  const isHakim = dataIzin?.kategori === 'Hakim'
  const tanggalTtdSource = dataIzin?.tglApproval || dataIzin?.tanggalIzin || ''
  const tglSuratIndo = formatTanggalIndo(tanggalTtdSource)
  const hariIzin = getHariIndo(dataIzin?.tanggalIzin)
  const tglIzinIndo = formatTanggalIndo(dataIzin?.tanggalIzin)

  useEffect(() => {
    let isMounted = true
    const buildQr = async () => {
      if (!dataIzin || !useQrTte) {
        if (isMounted) setQrPejabat('')
        return
      }
      const qrText =
        `Disetujui secara elektronik oleh ${dataIzin.namaPejabat} (${dataIzin.jabatanPejabat || '-'}) | ` +
        `Izin Keluar ${dataIzin.kategori}: ${dataIzin.nama} (NIP ${dataIzin.nip}) | ` +
        `Tgl Izin: ${formatStrDate(dataIzin.tanggalIzin)} | ${namaInstansi} | ID: ${dataIzin.id_izin}`
      const url = await createQRCodeDataUrl(qrText, { width: 74 })
      if (isMounted) setQrPejabat(url)
    }
    buildQr()
    return () => {
      isMounted = false
    }
  }, [dataIzin, useQrTte, namaInstansi])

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

          <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl text-xs font-bold">
            <button
              type="button"
              onClick={() => setUseQrTte(false)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition cursor-pointer ${
                !useQrTte ? 'bg-[#1A3B2B] text-white shadow-xs' : 'text-gray-600 hover:text-black'
              }`}
            >
              <PenLine className="w-3.5 h-3.5" />
              <span>Sesuai Lampiran (TTD)</span>
            </button>
            <button
              type="button"
              onClick={() => setUseQrTte(true)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition cursor-pointer ${
                useQrTte ? 'bg-[#1A3B2B] text-white shadow-xs' : 'text-gray-600 hover:text-black'
              }`}
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>Sertakan QR TTE</span>
            </button>
          </div>

          {!isHakim && (
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-50 border border-gray-200 text-[11px] font-bold text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={showJamDiAsn}
                onChange={(e) => setShowJamDiAsn(e.target.checked)}
                className="rounded border-gray-300 text-[#B55A30] focus:ring-[#B55A30]"
              />
              <span>Tampilkan jam di keperluan</span>
            </label>
          )}
        </div>

        <button
          type="button"
          onClick={handlePrint}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#B55A30] hover:bg-[#9E4C27] text-white text-xs font-bold shadow-md transition active:scale-95 cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          <span>Cetak Formulir (A4)</span>
        </button>
      </div>

      {/* =================================================================== */}
      {/* FORMAT 1: HAKIM - PERSIS LAMPIRAN II PERMA NOMOR 7 TAHUN 2016       */}
      {/* =================================================================== */}
      {isHakim ? (
        <div
          className="print-clean bg-white px-8 py-10 sm:px-14 sm:py-12 rounded-2xl shadow-xl border border-gray-300 max-w-[210mm] mx-auto text-black text-[13px] leading-[1.6] print:p-6 print:border-none print:shadow-none print:max-w-none"
          style={{ fontFamily: "'Bookman Old Style', Georgia, 'Times New Roman', serif" }}
        >
          {/* Kanan Atas: Lampiran II PERMA 7/2016 */}
          <div className="mb-8" style={{ marginLeft: '45%' }}>
            <table className="w-full text-[11.5px] leading-[1.35]" style={{ borderCollapse: 'collapse' }}>
              <tbody>
                <tr>
                  <td className="align-top whitespace-nowrap pr-1.5">Lampiran II :</td>
                  <td className="align-top">
                    Contoh Formulir Izin Keluar Kantor
                  </td>
                </tr>
                <tr>
                  <td />
                  <td className="align-top pt-0.5">
                    Peraturan Mahkamah Agung Nomor 7 Tahun 2016 tentang Penegakan Disiplin Kerja Hakim Pada Mahkamah Agung dan Badan Peradilan Yang Berada di bawahnya
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Judul Tengah */}
          <div className="text-center my-7">
            <p className="text-[14px] font-normal tracking-wide uppercase">
              IZIN KELUAR KANTOR
            </p>
          </div>

          {/* Isi Formulir Lampiran II PERMA 7/2016 */}
          <table className="w-full text-[12.5px] leading-[1.7] mb-7" style={{ borderCollapse: 'collapse' }}>
            <tbody>
              <tr>
                <td className="w-[33%] align-top py-1.5 pr-2">
                  Yang bertandatangan di bawah ini
                </td>
                <td className="w-[3%] align-top py-1.5 text-center">:</td>
                <td className="align-top py-1.5">
                  <div className="border-b border-black pb-0.5 min-h-[22px] font-semibold">
                    {dataIzin.namaPejabat}
                  </div>
                </td>
              </tr>

              <tr>
                <td className="align-top py-1.5 pr-2">Selaku</td>
                <td className="align-top py-1.5 text-center">:</td>
                <td className="align-top py-1.5">
                  <div className="border-b border-black pb-0.5 min-h-[22px]">
                    {dataIzin.jabatanPejabat || 'Ketua Pengadilan Agama'}
                  </div>
                </td>
              </tr>

              <tr>
                <td className="align-top py-1.5 pr-2">
                  Dengan ini memberikan izin kepada
                </td>
                <td className="align-top py-1.5 text-center">:</td>
                <td className="align-top py-1.5">
                  <div className="border-b border-black pb-0.5 min-h-[22px] font-semibold">
                    {dataIzin.nama}
                  </div>
                  <div className="flex items-baseline gap-2 pt-1.5">
                    <span className="shrink-0">NIP</span>
                    <span className="flex-1 border-b border-black pb-0.5 min-h-[22px]">
                      {dataIzin.nip}
                    </span>
                  </div>
                </td>
              </tr>

              <tr>
                <td className="align-top py-1.5 pr-2">Untuk keluar kantor pada</td>
                <td className="align-top py-1.5 text-center">:</td>
                <td className="align-top py-1.5">
                  <div className="flex items-baseline gap-2">
                    <span className="w-[34%] border-b border-black pb-0.5 min-h-[22px]">
                      {hariIzin || '-'}
                    </span>
                    <span>,</span>
                    <span className="flex-1 border-b border-black pb-0.5 min-h-[22px]">
                      {tglIzinIndo}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2 pt-1.5">
                    <span className="shrink-0">Pukul</span>
                    <span className="w-[28%] border-b border-black pb-0.5 text-center min-h-[22px]">
                      {dataIzin.jamKeluar}
                    </span>
                    <span className="shrink-0">s.d.</span>
                    <span className="w-[28%] border-b border-black pb-0.5 text-center min-h-[22px]">
                      {dataIzin.jamKembali}
                    </span>
                  </div>
                </td>
              </tr>

              <tr>
                <td className="align-top py-1.5 pr-2">Untuk keperluan</td>
                <td className="align-top py-1.5 text-center">:</td>
                <td className="align-top py-1.5">
                  <div className="border-b border-black pb-0.5 min-h-[22px]">
                    {dataIzin.keperluan}
                  </div>
                </td>
              </tr>
            </tbody>
          </table>

          {/* Kalimat Penutup */}
          <p className="text-[12.5px] leading-[1.6] mb-8">
            Demikian izin ini diberikan kepada yang bersangkutan untuk digunakan sebagaimana mestinya.
          </p>

          {/* Blok Tanda Tangan Pejabat (Kanan Bawah persis Lampiran II) */}
          <div style={{ marginLeft: '46%' }} className="text-[12.5px]">
            <div className="flex items-baseline gap-1.5">
              <span className="border-b border-black px-2 pb-0.5 min-w-[110px] text-center">
                {kotaInstansi}
              </span>
              <span>,</span>
              <span className="border-b border-black px-2 pb-0.5 flex-1 text-center">
                {tglSuratIndo}
              </span>
            </div>

            {useQrTte && qrPejabat ? (
              <div className="my-2 pl-2">
                <img src={qrPejabat} alt="QR TTE Pejabat" className="w-[68px] h-[68px] object-contain" />
              </div>
            ) : (
              <div className="mt-1 mb-10">
                <p className="font-bold">ttd</p>
              </div>
            )}

            <p className="font-bold">
              (<span className="px-2">{dataIzin.namaPejabat}</span>)
            </p>
          </div>
        </div>
      ) : (
        /* =================================================================== */
        /* FORMAT 2: ASN - PERSIS LAMPIRAN FORMULIR IZIN KELUAR KANTOR ASN     */
        /* =================================================================== */
        <div
          className="print-clean bg-white px-10 py-12 sm:px-16 sm:py-14 rounded-2xl shadow-xl border border-gray-300 max-w-[210mm] mx-auto text-black text-[13px] leading-[1.7] print:p-8 print:border-none print:shadow-none print:max-w-none"
          style={{ fontFamily: "'Times New Roman', Times, serif" }}
        >
          {/* Bagian Atas: Pejabat */}
          <div className="mb-4">
            <p className="mb-1">Pejabat</p>
            <div className="border-b border-dotted border-black py-0.5 min-h-[24px] font-bold">
              {dataIzin.namaPejabat}
            </div>
            <div className="border-b border-dotted border-black py-0.5 min-h-[24px]">
              {dataIzin.jabatanPejabat || 'Atasan Langsung'}
            </div>
            <div className="flex items-baseline">
              <div className="flex-1 border-b border-dotted border-black py-0.5 min-h-[24px]">
                {dataIzin.nipPejabat ? `NIP. ${dataIzin.nipPejabat}` : ''}
              </div>
              <span className="pl-1 font-bold">*</span>
            </div>
          </div>

          <p className="mb-3 mt-4">Memberikan izin keluar kantor kepada :</p>

          {/* Detail Pegawai ASN */}
          <table
            className="w-full mb-8 text-[13px] leading-[1.8]"
            style={{ borderCollapse: 'collapse', marginLeft: '1.5rem', width: 'calc(100% - 1.5rem)' }}
          >
            <tbody>
              <tr>
                <td className="w-[24%] align-top py-1">Nama</td>
                <td className="w-[4%] align-top py-1">:</td>
                <td className="align-top py-1">
                  <div className="border-b border-dotted border-black pb-0.5 min-h-[24px] font-bold">
                    {dataIzin.nama}
                  </div>
                </td>
              </tr>
              <tr>
                <td className="align-top py-1">NIP/Gol</td>
                <td className="align-top py-1">:</td>
                <td className="align-top py-1">
                  <div className="border-b border-dotted border-black pb-0.5 min-h-[24px]">
                    {dataIzin.nip} / {dataIzin.golongan || '-'}
                  </div>
                </td>
              </tr>
              <tr>
                <td className="align-top py-1">Unit Kerja</td>
                <td className="align-top py-1">:</td>
                <td className="align-top py-1">
                  <div className="border-b border-dotted border-black pb-0.5 min-h-[24px]">
                    {dataIzin.unit || namaInstansi}
                  </div>
                </td>
              </tr>
              <tr>
                <td className="align-top py-1">Untuk Keperluan</td>
                <td className="align-top py-1">:</td>
                <td className="align-top py-1">
                  <div className="border-b border-dotted border-black pb-0.5 min-h-[48px]">
                    {dataIzin.keperluan}
                    {showJamDiAsn && dataIzin.jamKeluar && dataIzin.jamKembali
                      ? ` (Tanggal ${tglIzinIndo}, Pukul ${dataIzin.jamKeluar} s.d. ${dataIzin.jamKembali} WIB)`
                      : ''}
                  </div>
                </td>
              </tr>
            </tbody>
          </table>

          {/* Tanda Tangan Pejabat yang Memberikan Izin (Kanan Bawah persis Lampiran 2) */}
          <div style={{ marginLeft: '50%' }} className="text-[13px] mb-12 text-center">
            <p className="mb-1">
              {kotaInstansi}, {tglSuratIndo}
            </p>
            <p className="mb-1">Pejabat yang memberikan izin</p>

            {useQrTte && qrPejabat ? (
              <div className="h-20 flex items-center justify-center my-1.5">
                <img src={qrPejabat} alt="QR TTE Pejabat" className="w-[70px] h-[70px] object-contain" />
              </div>
            ) : (
              <div className="h-16 flex items-end justify-center pb-1">
                <div className="w-56 border-b border-dotted border-black" />
              </div>
            )}

            <p className="font-bold mt-1">
              ({dataIzin.namaPejabat})
            </p>
          </div>

          {/* Keterangan Bawah persis Lampiran 2 */}
          <div className="text-[11px] leading-snug pt-2">
            <p className="font-semibold">*Keterangan.</p>
            <p className="pl-3">
              Nama pejabat atasan langsung dari Hakim atau Pegawai Negeri yang memohon izin keluar kantor
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
