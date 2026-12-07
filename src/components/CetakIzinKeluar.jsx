import React, { useState, useEffect } from 'react'
import { Printer, ArrowLeft, QrCode, PenLine } from 'lucide-react'
import { createQRCodeDataUrl, formatStrDate, getNamaKotaInstansi, toInputDate } from '../lib/utils'

const NAMA_HARI_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
const NAMA_BULAN_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
]
const ROMAWI = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']

function formatHariTanggalIndo(dateStr) {
  const iso = toInputDate(dateStr)
  if (!iso) return formatStrDate(dateStr)
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return formatStrDate(dateStr)
  const dt = new Date(y, m - 1, d)
  const hari = NAMA_HARI_ID[dt.getDay()] || ''
  const bulan = NAMA_BULAN_ID[m - 1] || ''
  return `${hari}, ${d} ${bulan} ${y}`
}

function formatTanggalSuratIndo(dateStr) {
  const iso = toInputDate(dateStr)
  if (!iso) return formatStrDate(dateStr)
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return formatStrDate(dateStr)
  return `${d} ${NAMA_BULAN_ID[m - 1] || ''} ${y}`
}

function hitungDurasiMenit(jamMulai, jamSelesai) {
  if (!jamMulai || !jamSelesai) return '-'
  const [h1, m1] = String(jamMulai).split(':').map(Number)
  const [h2, m2] = String(jamSelesai).split(':').map(Number)
  if ([h1, m1, h2, m2].some(isNaN)) return '-'
  const total = h2 * 60 + m2 - (h1 * 60 + m1)
  if (total <= 0) return '-'
  const jam = Math.floor(total / 60)
  const menit = total % 60
  if (jam > 0 && menit > 0) return `${jam} Jam ${menit} Menit`
  if (jam > 0) return `${jam} Jam`
  return `${menit} Menit`
}

export default function CetakIzinKeluar({ dataIzin, appSettings, onBack }) {
  const namaInstansi = appSettings?.namaInstansi || 'Pengadilan Agama'
  const namaPta = appSettings?.namaPta || 'Pengadilan Tinggi Agama'
  const alamatInstansi = appSettings?.alamatInstansi || 'Alamat Satuan Kerja Pengadilan Agama'
  const kodeSatker = appSettings?.kodeSatker || 'WXX-AX'
  const kotaInstansi = getNamaKotaInstansi(namaInstansi)

  const [tahunFallback] = useState(() => String(new Date().getFullYear()))
  const [bulanFallback] = useState(() => new Date().getMonth())
  const [useQrTte, setUseQrTte] = useState(true)
  const [nomorSurat, setNomorSurat] = useState('')
  const [qrPemohon, setQrPemohon] = useState('')
  const [qrPejabat, setQrPejabat] = useState('')

  const isHakim = dataIzin?.kategori === 'Hakim'
  const tglIso = toInputDate(dataIzin?.tanggalIzin || '')
  const bulanIdx = tglIso ? Math.max(0, Number(tglIso.split('-')[1]) - 1) : bulanFallback
  const tahunStr = tglIso ? tglIso.split('-')[0] : tahunFallback
  const placeholderNomor = `..../KPA.${kodeSatker}/KP.05.2/${ROMAWI[bulanIdx] || 'I'}/${tahunStr}`

  useEffect(() => {
    let isMounted = true
    const buildQr = async () => {
      if (!dataIzin) return
      const tglLabel = formatStrDate(dataIzin.tanggalIzin)
      const pemohonText = `Pemohon Izin Keluar (${dataIzin.kategori}): ${dataIzin.nama} | NIP: ${dataIzin.nip} | Tgl: ${tglLabel} ${dataIzin.jamKeluar}-${dataIzin.jamKembali} | ${namaInstansi}`
      const pejabatText = `Pemberi Izin Keluar (${dataIzin.kategori}): ${dataIzin.namaPejabat} | ${dataIzin.jabatanPejabat} | NIP: ${dataIzin.nipPejabat || '-'} | ID: ${dataIzin.id_izin} | ${namaInstansi}`

      const [url1, url2] = await Promise.all([
        createQRCodeDataUrl(pemohonText, { width: 76 }),
        createQRCodeDataUrl(pejabatText, { width: 76 })
      ])
      if (isMounted) {
        setQrPemohon(url1)
        setQrPejabat(url2)
      }
    }
    buildQr()
    return () => {
      isMounted = false
    }
  }, [dataIzin, namaInstansi])

  if (!dataIzin) return null

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="space-y-4">
      {/* Toolbar Kontrol Cetak (Tidak ikut tercetak) */}
      <div className="no-print bg-white p-4 rounded-2xl shadow-sm border border-gray-200 space-y-3">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div className="flex items-center gap-2">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-xs font-bold text-gray-700 transition active:scale-95 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali ke Daftar</span>
              </button>
            )}

            <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl text-xs font-bold">
              <button
                type="button"
                onClick={() => setUseQrTte(true)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition cursor-pointer ${
                  useQrTte ? 'bg-[#1A3B2B] text-white shadow-xs' : 'text-gray-600 hover:text-black'
                }`}
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>QR TTE Digital</span>
              </button>
              <button
                type="button"
                onClick={() => setUseQrTte(false)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition cursor-pointer ${
                  !useQrTte ? 'bg-[#1A3B2B] text-white shadow-xs' : 'text-gray-600 hover:text-black'
                }`}
              >
                <PenLine className="w-3.5 h-3.5" />
                <span>Tanda Tangan Basah</span>
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#B55A30] hover:bg-[#9E4C27] text-white text-xs font-bold shadow-md transition active:scale-95 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Surat Izin Keluar (A4)</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2 text-xs pt-2 border-t border-gray-100">
          <label className="font-bold text-gray-700 shrink-0">Nomor Surat (Opsional):</label>
          <input
            type="text"
            value={nomorSurat}
            onChange={(e) => setNomorSurat(e.target.value)}
            placeholder={`Kosongkan untuk titik-titik atau isi misal: ${placeholderNomor}`}
            className="flex-1 p-2 rounded-xl border border-gray-300 text-xs font-medium focus:ring-2 focus:ring-[#B55A30]"
          />
        </div>
      </div>

      {/* LEMBAR SURAT IZIN KELUAR KANTOR RESMI (A4) */}
      <div
        className="print-clean bg-white p-7 sm:p-12 rounded-2xl shadow-xl border border-gray-300 max-w-[210mm] mx-auto text-black text-[12px] leading-relaxed print:p-0 print:border-none print:shadow-none print:max-w-none"
        style={{ fontFamily: "'Times New Roman', Times, serif" }}
      >
        {/* KOP SURAT INSTANSI */}
        <div className="text-center border-b-[3px] border-black pb-2.5 mb-1">
          <p className="text-[13px] font-bold uppercase tracking-wide leading-tight">
            MAHKAMAH AGUNG REPUBLIK INDONESIA
          </p>
          <p className="text-[12px] font-bold uppercase leading-tight">
            DIREKTORAT JENDERAL BADAN PERADILAN AGAMA
          </p>
          <p className="text-[12px] font-bold uppercase leading-tight">
            {namaPta.toUpperCase()}
          </p>
          <p className="text-[15px] font-extrabold uppercase tracking-wider leading-tight mt-0.5">
            {namaInstansi.toUpperCase()}
          </p>
          <p className="text-[10.5px] leading-snug mt-0.5">
            {alamatInstansi}
          </p>
        </div>
        <div className="border-t border-black mb-5" />

        {/* JUDUL SURAT */}
        <div className="text-center mb-5">
          <p className="text-[14px] font-bold uppercase underline underline-offset-4 tracking-wide">
            SURAT IZIN KELUAR KANTOR {isHakim ? 'HAKIM' : 'ASN'}
          </p>
          <p className="text-[11.5px] mt-1">
            Nomor : {nomorSurat.trim() || placeholderNomor}
          </p>
        </div>

        {/* DASAR & PEMBUKA */}
        <p className="mb-3 text-justify">
          {isHakim
            ? `Berdasarkan ketentuan penegakan disiplin kerja Hakim sesuai Peraturan Mahkamah Agung Republik Indonesia Nomor 7 Tahun 2016, bersama ini diberikan izin keluar kantor sementara selama jam kerja pada ${namaInstansi} kepada:`
            : `Berdasarkan ketentuan disiplin kerja Aparatur Sipil Negara pada lingkungan Peradilan Agama, bersama ini diberikan izin keluar kantor sementara selama jam kerja pada ${namaInstansi} kepada:`}
        </p>

        {/* IDENTITAS PEMOHON */}
        <table className="w-full mb-4 text-[12px]" style={{ borderCollapse: 'collapse' }}>
          <tbody>
            <tr>
              <td className="w-[30%] py-1 align-top">Nama Lengkap</td>
              <td className="w-[3%] py-1 align-top">:</td>
              <td className="py-1 font-bold align-top">{dataIzin.nama}</td>
            </tr>
            <tr>
              <td className="py-1 align-top">NIP</td>
              <td className="py-1 align-top">:</td>
              <td className="py-1 align-top">{dataIzin.nip}</td>
            </tr>
            <tr>
              <td className="py-1 align-top">Pangkat / Golongan Ruang</td>
              <td className="py-1 align-top">:</td>
              <td className="py-1 align-top">{dataIzin.golongan || '-'}</td>
            </tr>
            <tr>
              <td className="py-1 align-top">Jabatan</td>
              <td className="py-1 align-top">:</td>
              <td className="py-1 align-top">{dataIzin.jabatan || '-'}</td>
            </tr>
            {!isHakim && (
              <tr>
                <td className="py-1 align-top">Status Kepegawaian</td>
                <td className="py-1 align-top">:</td>
                <td className="py-1 align-top">{dataIzin.jenisKepegawaian || 'PNS'}</td>
              </tr>
            )}
            <tr>
              <td className="py-1 align-top">Unit Kerja</td>
              <td className="py-1 align-top">:</td>
              <td className="py-1 align-top">{dataIzin.unit || namaInstansi}</td>
            </tr>
          </tbody>
        </table>

        {/* RINCIAN WAKTU & KEPERLUAN */}
        <p className="mb-2 font-bold">Untuk keperluan meninggalkan kantor sementara waktu dengan rincian sebagai berikut:</p>

        <table className="w-full border border-black mb-4 text-[11.5px]" style={{ borderCollapse: 'collapse' }}>
          <tbody>
            <tr>
              <td className="w-[32%] p-2 border border-black font-bold bg-gray-50">Hari / Tanggal</td>
              <td className="p-2 border border-black font-bold">{formatHariTanggalIndo(dataIzin.tanggalIzin)}</td>
            </tr>
            <tr>
              <td className="p-2 border border-black font-bold bg-gray-50">Waktu Izin Keluar</td>
              <td className="p-2 border border-black">
                Pukul <strong>{dataIzin.jamKeluar} WIB</strong> s.d. <strong>{dataIzin.jamKembali} WIB</strong>{' '}
                <span className="text-[11px]">(Durasi: {hitungDurasiMenit(dataIzin.jamKeluar, dataIzin.jamKembali)})</span>
              </td>
            </tr>
            <tr>
              <td className="p-2 border border-black font-bold bg-gray-50">Jenis Keperluan</td>
              <td className="p-2 border border-black">{dataIzin.jenisKeperluan || 'Kepentingan Pribadi'}</td>
            </tr>
            <tr>
              <td className="p-2 border border-black font-bold bg-gray-50">Tujuan / Lokasi</td>
              <td className="p-2 border border-black">{dataIzin.tujuanLokasi || '-'}</td>
            </tr>
            <tr>
              <td className="p-2 border border-black font-bold bg-gray-50 align-top">Uraian Keperluan</td>
              <td className="p-2 border border-black text-justify">{dataIzin.keperluan}</td>
            </tr>
          </tbody>
        </table>

        {/* PENUTUP */}
        <p className="mb-6 text-justify">
          {isHakim
            ? 'Demikian surat izin keluar kantor ini dibuat untuk dipergunakan sebagaimana mestinya, dengan ketentuan tidak mengganggu jadwal persidangan dan kembali melaksanakan tugas kedinasan sesuai waktu yang ditetapkan.'
            : 'Demikian surat izin keluar kantor ini dibuat untuk dipergunakan sebagaimana mestinya, dengan ketentuan wajib kembali melaksanakan tugas kedinasan tepat waktu setelah keperluan selesai.'}
        </p>

        {/* TANDA TANGAN */}
        <div className="grid grid-cols-2 gap-8 mt-4 text-[11.5px]">
          <div className="text-center">
            <p className="mb-0.5">Mengetahui / Memberi Izin,</p>
            <p className="font-bold min-h-[18px]">{dataIzin.jabatanPejabat || (isHakim ? 'Ketua Pengadilan Agama' : 'Atasan Langsung')}</p>

            <div className="h-20 flex items-center justify-center my-1.5">
              {useQrTte && qrPejabat ? (
                <img src={qrPejabat} alt="QR Pejabat Pemberi Izin" className="w-[70px] h-[70px] object-contain" />
              ) : null}
            </div>

            <p className="font-bold underline underline-offset-2">{dataIzin.namaPejabat}</p>
            <p>NIP. {dataIzin.nipPejabat || '-'}</p>
          </div>

          <div className="text-center">
            <p className="mb-0.5">{kotaInstansi}, {formatTanggalSuratIndo(dataIzin.tanggalIzin)}</p>
            <p className="font-bold min-h-[18px]">Pemohon,</p>

            <div className="h-20 flex items-center justify-center my-1.5">
              {useQrTte && qrPemohon ? (
                <img src={qrPemohon} alt="QR Pemohon" className="w-[70px] h-[70px] object-contain" />
              ) : null}
            </div>

            <p className="font-bold underline underline-offset-2">{dataIzin.nama}</p>
            <p>NIP. {dataIzin.nip}</p>
          </div>
        </div>

        {/* FOOTER ARSIP */}
        <div className="mt-8 pt-2 border-t border-dashed border-gray-300 flex justify-between items-center text-[9.5px] text-gray-500">
          <span>Dicetak melalui KlikCuti • {namaInstansi}</span>
          <span>Kode Arsip: {dataIzin.id_izin}</span>
        </div>
      </div>
    </div>
  )
}
