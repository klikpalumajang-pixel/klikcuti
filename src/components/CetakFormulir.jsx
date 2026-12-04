import React, { useState, useEffect } from 'react'
import { Printer, ArrowLeft } from 'lucide-react'
import { createQRCodeDataUrl, formatStrDate, getNamaKotaInstansi } from '../lib/utils'

export default function CetakFormulir({
  dataCuti,
  dataPegawai,
  kuotaPegawai,
  petugasCuti,
  jenisForm: initialJenisForm = 'PNS',
  appSettings,
  onBack
}) {
  const namaInstansi = appSettings?.namaInstansi || 'Pengadilan Agama Lumajang'
  const kotaInstansi = getNamaKotaInstansi(namaInstansi)
  const unitKerjaDisplay =
    !dataPegawai?.unit || dataPegawai.unit === 'Pengadilan Agama Lumajang'
      ? namaInstansi
      : dataPegawai.unit
  const [formType, setFormType] = useState((initialJenisForm || 'PNS').toUpperCase())

  useEffect(() => {
    if (initialJenisForm) {
      setFormType(initialJenisForm.toUpperCase())
    }
  }, [initialJenisForm])

  const isPPPK = formType === 'PPPK'

  const [qrPemohon, setQrPemohon] = useState('')
  const [qrAtasan, setQrAtasan] = useState('')
  const [qrPetugas, setQrPetugas] = useState('')
  const [qrPejabat, setQrPejabat] = useState('')

  const tglPengajuanStr = formatStrDate(
    dataCuti?.tanggal_pengajuan || dataCuti?.tglPengajuan || dataCuti?.tgl || new Date()
  )
  const tglMulaiStr = formatStrDate(dataCuti?.mulai || dataCuti?.tgl_mulai)
  const tglSampaiStr = formatStrDate(dataCuti?.sampai || dataCuti?.tgl_sampai)
  const rawTglAtasan = dataCuti?.tglAtasan || dataCuti?.tgl_atasan || dataCuti?.tanggal_disetujui_atasan
  const tglAtasanStr = rawTglAtasan ? formatStrDate(rawTglAtasan) : tglPengajuanStr
  const rawTglPejabat = dataCuti?.tglPejabat || dataCuti?.tgl_pejabat || dataCuti?.tanggal_disetujui_pemberi_cuti
  const tglPejabatStr = rawTglPejabat ? formatStrDate(rawTglPejabat) : tglPengajuanStr

  useEffect(() => {
    let isMounted = true

    const generateQRs = async () => {
      // 1. QR Pemohon
      const pemohonText = `Ditandatangani secara elektronik oleh: ${dataPegawai?.nama || dataCuti?.nama} | NIP: ${dataPegawai?.nip || dataCuti?.nip} | Tgl: ${tglPengajuanStr} | ${namaInstansi}`
      const urlPemohon = await createQRCodeDataUrl(pemohonText, { width: 70 })

      // 2. QR Atasan
      const atasanText = `Disetujui oleh Atasan Langsung: ${dataCuti?.namaAtasan || '-'} | NIP: ${dataCuti?.nipAtasan || '-'} | Tgl: ${tglAtasanStr} | ${namaInstansi}`
      const urlAtasan = await createQRCodeDataUrl(atasanText, { width: 70 })

      // 3. QR Petugas Cuti
      const petugasText = `Paraf Petugas Cuti: ${petugasCuti?.nama_pegawai || 'Mas Khabibah Nur, S.H.'} | NIP: ${petugasCuti?.nip || '197011061994032004'} | ${namaInstansi}`
      const urlPetugas = await createQRCodeDataUrl(petugasText, { width: 65 })

      // 4. QR Pejabat Pemberi Cuti
      const pejabatText = `Disetujui oleh Pejabat Pemberi Cuti: ${dataCuti?.namaPejabat || '-'} | NIP: ${dataCuti?.nipPejabat || '-'} | Tgl: ${tglPejabatStr} | ${namaInstansi}`
      const urlPejabat = await createQRCodeDataUrl(pejabatText, { width: 70 })

      if (isMounted) {
        setQrPemohon(urlPemohon)
        setQrAtasan(urlAtasan)
        setQrPetugas(urlPetugas)
        setQrPejabat(urlPejabat)
      }
    }

    generateQRs()
    return () => { isMounted = false }
  }, [dataCuti, dataPegawai, petugasCuti, tglPengajuanStr, tglAtasanStr, tglPejabatStr, namaInstansi])

  const handlePrint = () => {
    window.print()
  }

  // Jenis Cuti
  const jenisLower = (dataCuti?.jenis || dataCuti?.jenis_cuti || '').toLowerCase()
  const isTahunan = jenisLower.includes('tahunan')
  const isBesar = jenisLower.includes('besar')
  const isSakit = jenisLower.includes('sakit')
  const isMelahirkan = jenisLower.includes('melahirkan')
  const isPenting = jenisLower.includes('penting')
  const isCLTN = jenisLower.includes('tanggungan') || jenisLower.includes('cltn')

  // Status Keputusan Persetujuan
  const statusLower = (dataCuti?.statusApproval || dataCuti?.status_approval || dataCuti?.status || 'Disetujui').toLowerCase()
  const isDisetujui = statusLower === 'disetujui' || statusLower === 'setuju'
  const isPerubahan = statusLower.includes('perubahan')
  const isDitangguhkan = statusLower.includes('tangguh')
  const isTidakDisetujui = statusLower.includes('tolak') || statusLower.includes('tidak')

  // Kuota
  const s2 = kuotaPegawai?.sisa2TahunLalu ?? 0
  const s1 = kuotaPegawai?.sisaTahunLalu ?? 0
  const sB = kuotaPegawai?.tahunBerjalan ?? 12
  const sTahunan = kuotaPegawai?.sisa ?? 12

  const sBesar = kuotaPegawai?.sisaBesar ?? kuotaPegawai?.kuotaBesar ?? 90
  const sSakit = kuotaPegawai?.sisaSakit ?? kuotaPegawai?.kuotaSakit ?? 14
  const sMelahirkan = kuotaPegawai?.sisaMelahirkan ?? kuotaPegawai?.kuotaMelahirkan ?? 90
  const sPenting = kuotaPegawai?.sisaPenting ?? kuotaPegawai?.kuotaPenting ?? 30
  const sCLTN = kuotaPegawai?.sisaCLTN ?? kuotaPegawai?.kuotaCLTN ?? 1096

  return (
    <div className="space-y-4">
      {/* Tombol Kontrol (Tidak tercetak saat print) */}
      <div className="no-print bg-white p-4 rounded-2xl shadow-sm border border-gray-200 flex flex-wrap justify-between items-center gap-3">
        <div className="flex items-center gap-2">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-xs font-bold text-gray-700 transition active:scale-95 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali</span>
            </button>
          )}

          <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl text-xs font-bold">
            <button
              type="button"
              onClick={() => setFormType('PNS')}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                !isPPPK ? 'bg-[#1A3B2B] text-white shadow-xs' : 'text-gray-600 hover:text-black'
              }`}
            >
              Form Cuti PNS (SE 13/2019)
            </button>
            <button
              type="button"
              onClick={() => setFormType('PPPK')}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                isPPPK ? 'bg-[#1A3B2B] text-white shadow-xs' : 'text-gray-600 hover:text-black'
              }`}
            >
              Form Cuti PPPK (SK 212/2024)
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={handlePrint}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#B55A30] hover:bg-[#9E4C27] text-white text-xs font-bold shadow-md transition active:scale-95 cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          <span>🖨️ Cetak Formulir (A4)</span>
        </button>
      </div>

      {/* LEMBAR FORMULIR CUTI RESMI (100% PERSIS DENGAN TEMPLATE ASLI FORM CUTI PNS & PPPK) */}
      <div className="print-clean bg-white p-6 sm:p-10 rounded-2xl shadow-xl border border-gray-300 max-w-[210mm] mx-auto text-black font-sans text-[10px] leading-tight print:p-0 print:border-none print:shadow-none print:max-w-none">
        
        {/* =================================================================== */}
        {/* KOP / LAMPIRAN RESMI - POSISI PERSIS 1:1 SESUAI DOKUMEN ASLI */}
        {/* =================================================================== */}
        <div className="w-full text-[10px] leading-tight mb-2.5">
          {isPPPK ? (
            // PPPK Header
            <>
              <div style={{ marginLeft: '51.9%' }}>
                <p className="font-bold">LAMPIRAN II</p>
                <p>Keputusan Sekretaris Mahkamah Agung Republik Indonesia</p>
                <p>Nomor : 212/SEK/SK.KPS.3/II/2024</p>
                <p>Tanggal : 23 Februari 2024</p>
              </div>
              <div className="mt-3.5" style={{ marginLeft: '61.4%' }}>
                <p>{kotaInstansi}, {tglPengajuanStr}</p>
                <p className="mt-0.5">Yth. Sekretaris {namaInstansi}</p>
                <p>di  – </p>
                <p style={{ paddingLeft: '28px' }}>{kotaInstansi}</p>
              </div>
            </>
          ) : (
            // PNS Header
            <>
              <div style={{ marginLeft: '49.2%' }}>
                <p className="font-bold">LAMPIRAN II</p>
                <p>Surat Edaran Sekretaris Mahkamah Agung Republik Indonesia</p>
                <p>Nomor 13 Tahun 2019</p>
              </div>
              <div className="mt-3.5" style={{ marginLeft: '65.5%' }}>
                <p>{kotaInstansi}, {tglPengajuanStr}</p>
                <p className="mt-0.5">Yth. Ketua {namaInstansi}</p>
                <p>di  – </p>
                <p style={{ paddingLeft: '28px' }}>{kotaInstansi}</p>
              </div>
            </>
          )}
        </div>

        {/* JUDUL FORMULIR */}
        <div className="text-center my-3">
          <p className="text-[11px] font-bold uppercase tracking-tight">
            FORMULIR PERMINTAAN DAN PEMBERIAN CUTI
          </p>
          <p className="text-[10px] mt-0.5">
            Nomor : {dataCuti?.noSurat && dataCuti.noSurat !== '-' ? dataCuti.noSurat : '...................................................'}
          </p>
        </div>

        {/* =================================================================== */}
        {/* TABEL I. DATA PEGAWAI */}
        {/* =================================================================== */}
        <table className="w-full border-collapse border border-black mb-2 text-[10px]">
          <tbody>
            <tr>
              <td colSpan={4} className="font-bold p-1 border border-black tracking-wide">
                I.   DATA PEGAWAI
              </td>
            </tr>
            {isPPPK ? (
              // Format PPPK: NAMA, NIP, JABATAN, MASAKERJA, UNIT KERJA (span 3)
              <>
                <tr>
                  <td className="w-[15%] p-1 border border-black">NAMA</td>
                  <td className="w-[36%] p-1 border border-black font-bold">{dataPegawai?.nama || dataCuti?.nama}</td>
                  <td className="w-[14%] p-1 border border-black">NIP</td>
                  <td className="w-[35%] p-1 border border-black font-bold">{dataPegawai?.nip || dataCuti?.nip}</td>
                </tr>
                <tr>
                  <td className="p-1 border border-black">JABATAN</td>
                  <td className="p-1 border border-black">{dataPegawai?.jabatan || dataCuti?.jabatan || '-'}</td>
                  <td className="p-1 border border-black">MASAKERJA</td>
                  <td className="p-1 border border-black font-bold">{dataPegawai?.mk || '-'}</td>
                </tr>
                <tr>
                  <td className="p-1 border border-black">UNIT KERJA</td>
                  <td colSpan={3} className="p-1 border border-black">{unitKerjaDisplay}</td>
                </tr>
              </>
            ) : (
              // Format PNS: Nama, NIP, JABATAN, GOL. RUANG, UNIT KERJA, MASAKERJA
              <>
                <tr>
                  <td className="w-[15%] p-1 border border-black">Nama</td>
                  <td className="w-[36%] p-1 border border-black font-bold">{dataPegawai?.nama || dataCuti?.nama}</td>
                  <td className="w-[14%] p-1 border border-black">NIP</td>
                  <td className="w-[35%] p-1 border border-black font-bold">{dataPegawai?.nip || dataCuti?.nip}</td>
                </tr>
                <tr>
                  <td className="p-1 border border-black">JABATAN</td>
                  <td className="p-1 border border-black">{dataPegawai?.jabatan || dataCuti?.jabatan || '-'}</td>
                  <td className="p-1 border border-black">GOL. RUANG</td>
                  <td className="p-1 border border-black font-bold">{dataPegawai?.golongan || '-'}</td>
                </tr>
                <tr>
                  <td className="p-1 border border-black">UNIT KERJA</td>
                  <td className="p-1 border border-black">{unitKerjaDisplay}</td>
                  <td className="p-1 border border-black">MASAKERJA</td>
                  <td className="p-1 border border-black font-bold">{dataPegawai?.mk || '-'}</td>
                </tr>
              </>
            )}
          </tbody>
        </table>

        {/* =================================================================== */}
        {/* TABEL II. JENIS CUTI YANG DIAMBIL */}
        {/* =================================================================== */}
        <table className="w-full border-collapse border border-black mb-2 text-[10px]">
          <tbody>
            <tr>
              <td colSpan={isPPPK ? 2 : 4} className="font-bold p-1 border border-black tracking-wide">
                II.   JENIS CUTI YANG DIAMBIL**
              </td>
            </tr>
            {isPPPK ? (
              // Format PPPK: Hanya 3 baris
              <>
                <tr>
                  <td className="p-1 border border-black w-[88%]">1. CUTI TAHUNAN</td>
                  <td className="p-1 border border-black text-center font-bold text-xs w-[12%]">{isTahunan ? '✓' : ''}</td>
                </tr>
                <tr>
                  <td className="p-1 border border-black">2. CUTI SAKIT</td>
                  <td className="p-1 border border-black text-center font-bold text-xs">{isSakit ? '✓' : ''}</td>
                </tr>
                <tr>
                  <td className="p-1 border border-black">3. CUTI MELAHIRKAN</td>
                  <td className="p-1 border border-black text-center font-bold text-xs">{isMelahirkan ? '✓' : ''}</td>
                </tr>
              </>
            ) : (
              // Format PNS: 6 jenis cuti dalam 2 kolom
              <>
                <tr>
                  <td className="p-1 border border-black w-[38%]">1. CUTI TAHUNAN</td>
                  <td className="p-1 border border-black text-center font-bold text-xs w-[12%]">{isTahunan ? '✓' : ''}</td>
                  <td className="p-1 border border-black w-[38%]">2. CUTI BESAR</td>
                  <td className="p-1 border border-black text-center font-bold text-xs w-[12%]">{isBesar ? '✓' : ''}</td>
                </tr>
                <tr>
                  <td className="p-1 border border-black">3. CUTI SAKIT</td>
                  <td className="p-1 border border-black text-center font-bold text-xs">{isSakit ? '✓' : ''}</td>
                  <td className="p-1 border border-black">4. CUTI MELAHIRKAN</td>
                  <td className="p-1 border border-black text-center font-bold text-xs">{isMelahirkan ? '✓' : ''}</td>
                </tr>
                <tr>
                  <td className="p-1 border border-black">5. CUTI KARENA ALASAN PENTING</td>
                  <td className="p-1 border border-black text-center font-bold text-xs">{isPenting ? '✓' : ''}</td>
                  <td className="p-1 border border-black">6. CUTI DI LUAR TANGGUNGAN NEGARA</td>
                  <td className="p-1 border border-black text-center font-bold text-xs">{isCLTN ? '✓' : ''}</td>
                </tr>
              </>
            )}
          </tbody>
        </table>

        {/* =================================================================== */}
        {/* TABEL III. ALASAN CUTI */}
        {/* =================================================================== */}
        <table className="w-full border-collapse border border-black mb-2 text-[10px]">
          <tbody>
            <tr>
              <td className="font-bold p-1 border border-black tracking-wide">
                III.  ALASAN CUTI
              </td>
            </tr>
            <tr>
              <td className="p-1 border border-black min-h-[24px]">
                {dataCuti?.alasan || '-'}
              </td>
            </tr>
          </tbody>
        </table>

        {/* =================================================================== */}
        {/* TABEL IV. LAMANYA CUTI */}
        {/* =================================================================== */}
        <table className="w-full border-collapse border border-black mb-2 text-[10px]">
          <tbody>
            <tr>
              <td colSpan={7} className="font-bold p-1 border border-black tracking-wide">
                IV.  LAMANYA CUTI
              </td>
            </tr>
            <tr className="text-center">
              <td className="w-[11%] p-1 border border-black text-left">Selama</td>
              <td className="w-[13%] p-1 border border-black font-bold">
                {dataCuti?.lama || dataCuti?.lama_cuti || 0}
              </td>
              <td className="w-[19%] p-1 border border-black">
                (Hari / Bulan / Tahun)
              </td>
              <td className="w-[14%] p-1 border border-black">Mulai Tanggal</td>
              <td className="w-[19%] p-1 border border-black font-bold">
                {tglMulaiStr}
              </td>
              <td className="w-[5%] p-1 border border-black">s/d</td>
              <td className="w-[19%] p-1 border border-black font-bold">
                {tglSampaiStr}
              </td>
            </tr>
          </tbody>
        </table>

        {/* =================================================================== */}
        {/* TABEL V. CATATAN CUTI */}
        {/* =================================================================== */}
        <table className="w-full border-collapse border border-black mb-2 text-[10px]">
          <tbody>
            <tr>
              <td colSpan={isPPPK ? 5 : 6} className="font-bold p-1 border border-black tracking-wide">
                V.  CATATAN  CUTI***
              </td>
            </tr>
            {isPPPK ? (
              // Format PPPK: 5 Kolom
              <>
                <tr className="text-center">
                  <td rowSpan={4} className="p-1 border border-black w-[21%] font-bold align-middle">
                    1. CUTI TAHUNAN
                  </td>
                  <td className="p-1 border border-black w-[15%]">TAHUN</td>
                  <td className="p-1 border border-black w-[23%]">SISA</td>
                  <td className="p-1 border border-black w-[22%]">KETERANGAN</td>
                  <td className="p-1 border border-black w-[19%] font-bold">PARAF PETUGAS CUTI</td>
                </tr>
                <tr className="text-center">
                  <td className="p-1 border border-black">N-2</td>
                  <td className="p-1 border border-black">{s2}</td>
                  <td className="p-1 border border-black">-</td>
                  <td rowSpan={5} className="p-1 border border-black align-middle text-center">
                    {qrPetugas ? (
                      <img src={qrPetugas} alt="Paraf Petugas" className="w-12 h-12 mx-auto object-contain" />
                    ) : (
                      <div className="h-12 flex items-center justify-center text-[8px] text-gray-400">Paraf</div>
                    )}
                  </td>
                </tr>
                <tr className="text-center">
                  <td className="p-1 border border-black">N-1</td>
                  <td className="p-1 border border-black">{s1}</td>
                  <td className="p-1 border border-black">-</td>
                </tr>
                <tr className="text-center font-bold">
                  <td className="p-1 border border-black">N</td>
                  <td className="p-1 border border-black">{sB}</td>
                  <td className="p-1 border border-black">{sTahunan} hari</td>
                </tr>
                <tr>
                  <td colSpan={3} className="p-1 border border-black">2. CUTI SAKIT</td>
                  <td className="p-1 border border-black text-center">{sSakit ? `${sSakit} hari` : '-'}</td>
                </tr>
                <tr>
                  <td colSpan={3} className="p-1 border border-black">3. CUTI MELAHIRKAN</td>
                  <td className="p-1 border border-black text-center">{sMelahirkan ? `${sMelahirkan} hari` : '-'}</td>
                </tr>
              </>
            ) : (
              // Format PNS: 6 Kolom
              <>
                <tr className="text-center">
                  <td colSpan={3} className="p-1 border border-black font-bold">1. CUTI TAHUNAN</td>
                  <td rowSpan={2} className="p-1 border border-black w-[15%] font-bold align-middle">PARAF PETUGAS CUTI</td>
                  <td className="p-1 border border-black text-left w-[37%]">2. CUTI BESAR</td>
                  <td className="p-1 border border-black w-[10%] text-center">{sBesar ? `${sBesar} hari` : '-'}</td>
                </tr>
                <tr className="text-center">
                  <td className="p-1 border border-black w-[10%]">TAHUN</td>
                  <td className="p-1 border border-black w-[14%]">SISA</td>
                  <td className="p-1 border border-black w-[14%]">KETERANGAN</td>
                  <td className="p-1 border border-black text-left">3. CUTI SAKIT</td>
                  <td className="p-1 border border-black text-center">{sSakit ? `${sSakit} hari` : '-'}</td>
                </tr>
                <tr className="text-center">
                  <td className="p-1 border border-black">N-2</td>
                  <td className="p-1 border border-black">{s2}</td>
                  <td className="p-1 border border-black">-</td>
                  <td rowSpan={3} className="p-1 border border-black align-middle text-center">
                    {qrPetugas ? (
                      <img src={qrPetugas} alt="Paraf Petugas" className="w-12 h-12 mx-auto object-contain" />
                    ) : (
                      <div className="h-12 flex items-center justify-center text-[8px] text-gray-400">Paraf</div>
                    )}
                  </td>
                  <td className="p-1 border border-black text-left">4. CUTI MELAHIRKAN</td>
                  <td className="p-1 border border-black text-center">{sMelahirkan ? `${sMelahirkan} hari` : '-'}</td>
                </tr>
                <tr className="text-center">
                  <td className="p-1 border border-black">N-1</td>
                  <td className="p-1 border border-black">{s1}</td>
                  <td className="p-1 border border-black">-</td>
                  <td className="p-1 border border-black text-left">5. CUTI KARENA ALASAN PENTING</td>
                  <td className="p-1 border border-black text-center">{sPenting ? `${sPenting} hari` : '-'}</td>
                </tr>
                <tr className="text-center font-bold">
                  <td className="p-1 border border-black">N</td>
                  <td className="p-1 border border-black">{sB}</td>
                  <td className="p-1 border border-black">{sTahunan} hari</td>
                  <td className="p-1 border border-black text-left">6. CUTI DI LUAR TANGGUNGAN NEGARA</td>
                  <td className="p-1 border border-black text-center">{sCLTN ? `${sCLTN} hari` : '-'}</td>
                </tr>
              </>
            )}
          </tbody>
        </table>

        {/* =================================================================== */}
        {/* TABEL VI. ALAMAT SELAMA MENJALANKAN CUTI */}
        {/* =================================================================== */}
        <table className="w-full border-collapse border border-black mb-2 text-[10px]">
          <tbody>
            <tr>
              <td colSpan={isPPPK ? 2 : 3} className="font-bold p-1 border border-black tracking-wide">
                VI.  ALAMAT SELAMA MENJALANKAN CUTI
              </td>
            </tr>
            {isPPPK ? (
              // Format PPPK: 2 Kolom
              <>
                <tr>
                  <td rowSpan={2} className="p-1.5 border border-black w-[64%] align-top leading-relaxed">
                    {dataCuti?.alamat || dataCuti?.alamat_cuti || '-'}
                  </td>
                  <td className="p-1 border border-black w-[36%] align-top">
                    Telp. {dataCuti?.hp || dataCuti?.no_hp || '-'}
                  </td>
                </tr>
                <tr>
                  <td className="p-1.5 border border-black text-center align-top">
                    <p>Hormat Saya,</p>
                    {qrPemohon ? (
                      <img src={qrPemohon} alt="TTD Pemohon" className="w-11 h-11 mx-auto object-contain my-1" />
                    ) : (
                      <div className="h-11"></div>
                    )}
                    <p className="font-bold uppercase tracking-tight">
                      ({dataPegawai?.nama || dataCuti?.nama || '-'})
                    </p>
                    <p className="text-[9px]">
                      NIP {dataPegawai?.nip || dataCuti?.nip || '-'}
                    </p>
                  </td>
                </tr>
              </>
            ) : (
              // Format PNS: 3 Kolom (Alamat | Telp. | HP)
              <>
                <tr>
                  <td rowSpan={2} className="p-1.5 border border-black w-[64%] align-top leading-relaxed">
                    {dataCuti?.alamat || dataCuti?.alamat_cuti || '-'}
                  </td>
                  <td className="p-1 border border-black w-[7%] align-top">
                    Telp.
                  </td>
                  <td className="p-1 border border-black w-[29%] align-top">
                    {dataCuti?.hp || dataCuti?.no_hp || '-'}
                  </td>
                </tr>
                <tr>
                  <td colSpan={2} className="p-1.5 border border-black text-center align-top">
                    <p>Hormat Saya,</p>
                    {qrPemohon ? (
                      <img src={qrPemohon} alt="TTD Pemohon" className="w-11 h-11 mx-auto object-contain my-1" />
                    ) : (
                      <div className="h-11"></div>
                    )}
                    <p className="font-bold uppercase tracking-tight">
                      ({dataPegawai?.nama || dataCuti?.nama || '-'})
                    </p>
                    <p className="text-[9px]">
                      NIP {dataPegawai?.nip || dataCuti?.nip || '-'}
                    </p>
                  </td>
                </tr>
              </>
            )}
          </tbody>
        </table>

        {/* =================================================================== */}
        {/* TABEL VII. PERTIMBANGAN ATASAN & VIII. KEPUTUSAN PEJABAT */}
        {/* SATU TABEL KONSISTEN SESUAI DOKUMEN ASLI */}
        {/* =================================================================== */}
        <table className="w-full border-collapse border border-black text-[10px]">
          <tbody>
            {/* VII. PERTIMBANGAN ATASAN LANGSUNG */}
            <tr>
              <td colSpan={4} className="font-bold p-1 border border-black tracking-wide">
                VII. PERTIMBANGAN ATASAN LANGSUNG**
              </td>
            </tr>
            <tr className="text-center text-[9.5px]">
              <td className="p-1 border border-black w-[29%]">DISETUJUI</td>
              <td className="p-1 border border-black w-[17%]">PERUBAHAN****</td>
              <td className="p-1 border border-black w-[19%]">DITANGGUHKAN****</td>
              <td className="p-1 border border-black w-[35%]">TIDAK DISETUJUI****</td>
            </tr>
            <tr className="text-center h-5">
              <td className="p-1 border border-black text-center align-middle">
                {isDisetujui || (!isPerubahan && !isDitangguhkan && !isTidakDisetujui) ? tglAtasanStr : ''}
              </td>
              <td className="p-1 border border-black text-center align-middle">
                {isPerubahan ? tglAtasanStr : ''}
              </td>
              <td className="p-1 border border-black text-center align-middle">
                {isDitangguhkan ? tglAtasanStr : ''}
              </td>
              <td className="p-1 border border-black text-center align-middle">
                {isTidakDisetujui ? tglAtasanStr : ''}
              </td>
            </tr>
            <tr>
              <td colSpan={3} className="p-1 border border-black"></td>
              <td className="p-1.5 border border-black text-center align-bottom">
                <p className="text-[9px]">Lumajang, {tglAtasanStr}</p>
                {qrAtasan ? (
                  <img src={qrAtasan} alt="TTD Atasan" className="w-11 h-11 mx-auto object-contain my-1" />
                ) : (
                  <div className="h-11"></div>
                )}
                <p className="font-bold text-[9.5px]">
                  ({dataCuti?.namaAtasan || '-'})
                </p>
                <p className="text-[8.5px]">
                  NIP {dataCuti?.nipAtasan || '-'}
                </p>
              </td>
            </tr>

            {/* VIII. KEPUTUSAN PEJABAT YANG BERWENANG MEMBERIKAN CUTI */}
            <tr>
              <td colSpan={4} className="font-bold p-1 border border-black tracking-wide">
                VIII. KEPUTUSAN PEJABAT YANG BERWENANG MEMBERIKAN CUTI**
              </td>
            </tr>
            <tr className="text-center text-[9.5px]">
              <td className="p-1 border border-black w-[29%]">DISETUJUI</td>
              <td className="p-1 border border-black w-[17%]">PERUBAHAN****</td>
              <td className="p-1 border border-black w-[19%]">DITANGGUHKAN****</td>
              <td className="p-1 border border-black w-[35%]">TIDAK DISETUJUI****</td>
            </tr>
            <tr className="text-center h-5">
              <td className="p-1 border border-black text-center align-middle">
                {isDisetujui || (!isPerubahan && !isDitangguhkan && !isTidakDisetujui) ? tglPejabatStr : ''}
              </td>
              <td className="p-1 border border-black text-center align-middle">
                {isPerubahan ? tglPejabatStr : ''}
              </td>
              <td className="p-1 border border-black text-center align-middle">
                {isDitangguhkan ? tglPejabatStr : ''}
              </td>
              <td className="p-1 border border-black text-center align-middle">
                {isTidakDisetujui ? tglPejabatStr : ''}
              </td>
            </tr>
            <tr>
              <td colSpan={3} className="p-1 border border-black"></td>
              <td className="p-1.5 border border-black text-center align-bottom">
                <p className="text-[9px]">Lumajang, {tglPejabatStr}</p>
                {qrPejabat ? (
                  <img src={qrPejabat} alt="TTD Pejabat" className="w-11 h-11 mx-auto object-contain my-1" />
                ) : (
                  <div className="h-11"></div>
                )}
                <p className="font-bold text-[9.5px]">
                  ({dataCuti?.namaPejabat || '-'})
                </p>
                <p className="text-[8.5px]">
                  NIP {dataCuti?.nipPejabat || '-'}
                </p>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}
