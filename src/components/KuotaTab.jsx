import React, { useState, useEffect } from 'react'
import {
  CalendarDays,
  FileEdit,
  QrCode,
  Info,
  CheckCircle,
  Clock,
  Sparkles,
  Users,
  RefreshCw
} from 'lucide-react'
import { createQRCodeDataUrl } from '../lib/utils'
import { getInfoCuti, getDaftarPegawai } from '../services/api'

export default function KuotaTab({ kuota, user, onNavigate }) {
  const [qrDataUrl, setQrDataUrl] = useState('')
  const isAdmin = user?.role === 'admin'
  const [selectedNip, setSelectedNip] = useState(user?.username || '')
  const [selectedPegawai, setSelectedPegawai] = useState(null)
  const [activeKuota, setActiveKuota] = useState(kuota)
  const [pegawaiList, setPegawaiList] = useState([])
  const [loadingPegawai, setLoadingPegawai] = useState(false)

  // Sinkronisasi prop kuota ke state lokal
  useEffect(() => {
    if (!selectedPegawai || selectedPegawai.nip === user?.username) {
      setActiveKuota(kuota)
    }
  }, [kuota, selectedPegawai, user?.username])

  // Muat daftar pegawai jika admin
  useEffect(() => {
    if (isAdmin) {
      getDaftarPegawai().then((list) => {
        if (list && list.length > 0) {
          setPegawaiList(list)
        }
      })
    }
  }, [isAdmin])

  // Ganti pegawai yang dilihat (Khusus Admin)
  const handleSelectPegawai = async (nip) => {
    setSelectedNip(nip)
    const peg = pegawaiList.find((p) => p.nip === nip) || null
    setSelectedPegawai(peg)
    setLoadingPegawai(true)
    const res = await getInfoCuti(nip)
    setActiveKuota(res)
    setLoadingPegawai(false)
  }

  const isPPPK =
    activeKuota?.isPPPK ||
    (selectedPegawai && selectedPegawai.jenis_kepegawaian === 'PPPK') ||
    (!selectedPegawai && user?.jenis_kepegawaian === 'PPPK')

  const currentNama = selectedPegawai?.nama_pegawai || user?.nama || 'Pegawai'
  const currentNip = selectedNip || user?.username || ''

  useEffect(() => {
    let isMounted = true
    const makeQR = async () => {
      const qrText = `Ditandatangani secara digital oleh: ${currentNama} | NIP: ${currentNip} | Pengadilan Agama Lumajang | KlikCuti`
      const url = await createQRCodeDataUrl(qrText, { width: 140 })
      if (isMounted) setQrDataUrl(url)
    }
    makeQR()
    return () => { isMounted = false }
  }, [currentNama, currentNip])

  const k = activeKuota || {
    tahunBerjalan: 12,
    sisaTahunLalu: 0,
    sisa2TahunLalu: 0,
    totalHak: 12,
    diambil: 0,
    sisa: 12,
    kuotaBesar: 90,
    kuotaSakit: 14,
    kuotaMelahirkan: 90,
    kuotaPenting: 30,
    kuotaCLTN: 1096,
    sisaBesar: 90,
    sisaSakit: 14,
    sisaMelahirkan: 90,
    sisaPenting: 30,
    sisaCLTN: 1096
  }

  return (
    <div className="space-y-4 max-w-2xl mx-auto animate-fade-in">
      {/* Header Judul */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base md:text-lg font-black text-gray-800">
            {selectedPegawai && selectedPegawai.nip !== user?.username
              ? `Informasi Kuota: ${selectedPegawai.nama_pegawai}`
              : 'Informasi Kuota Cuti Anda'}
          </h2>
          <p className="text-xs text-gray-500">
            {selectedPegawai && selectedPegawai.nip !== user?.username
              ? `NIP: ${selectedPegawai.nip} (${selectedPegawai.jenis_kepegawaian || 'PNS'})`
              : 'Rincian sisa hak cuti tahunan & jenis cuti lainnya'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('beranda')}
          className="px-3 py-1.5 rounded-xl bg-white border border-gray-200 text-xs font-bold text-[#1A3B2B] shadow-xs active:scale-95 transition cursor-pointer"
        >
          ← Beranda
        </button>
      </div>

      {/* SELECTOR PEGAWAI KHUSUS MODE ADMIN */}
      {isAdmin && (
        <div className="bg-white p-3.5 rounded-2xl border-2 border-[#B55A30]/30 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <span className="bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider">
              Mode Admin
            </span>
            <label className="text-xs font-black text-gray-700 flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-[#B55A30]" />
              <span>Lihat Kuota Pegawai:</span>
            </label>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={selectedNip}
              onChange={(e) => handleSelectPegawai(e.target.value)}
              disabled={loadingPegawai}
              className="w-full sm:w-72 p-2 rounded-xl border border-gray-300 text-xs font-bold text-gray-800 bg-orange-50/30 focus:ring-2 focus:ring-[#B55A30]"
            >
              <option value={user?.username}>👤 Diri Sendiri ({user?.nama || user?.username})</option>
              {pegawaiList
                .filter((p) => p.nip !== user?.username)
                .map((p) => (
                  <option key={p.nip} value={p.nip}>
                    {p.nama_pegawai} ({p.jenis_kepegawaian || 'PNS'})
                  </option>
                ))}
            </select>
            {loadingPegawai && <RefreshCw className="w-4 h-4 text-[#B55A30] animate-spin shrink-0" />}
          </div>
        </div>
      )}

      {/* KARTU UTAMA: TOTAL SISA CUTI TAHUNAN */}
      <div className="bg-gradient-to-br from-[#1A3B2B] via-[#244c38] to-[#2D5A46] rounded-3xl p-5 md:p-6 text-white shadow-xl relative overflow-hidden border border-green-900/60">
        <div className="absolute -right-8 -bottom-8 w-36 h-36 bg-white/5 rounded-full pointer-events-none blur-sm"></div>
        <div className="absolute right-12 top-0 w-24 h-24 bg-[#B55A30]/20 rounded-full pointer-events-none blur-lg"></div>

        <div className="flex justify-between items-start relative z-10">
          <div>
            <div className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-green-200 font-bold">
              <Sparkles className="w-3.5 h-3.5 text-orange-300" />
              <span>TOTAL SISA CUTI TAHUNAN</span>
            </div>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-5xl md:text-6xl font-black text-white tracking-tight leading-none">
                {k.sisa}
              </span>
              <span className="text-xs md:text-sm text-green-200 font-semibold uppercase tracking-wider">
                Hari Kerja
              </span>
            </div>
          </div>
          <span className="bg-[#B55A30] text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-wider shadow-md">
            {isPPPK ? 'PPPK Aktif' : 'Aktif'}
          </span>
        </div>

        {/* Rumus Hak Cuti */}
        <div className="mt-4 text-[11px] bg-white/10 text-green-100 px-3 py-2 rounded-xl font-mono flex items-center gap-2 border border-white/10">
          <Info className="w-4 h-4 text-orange-300 shrink-0" />
          <span>
            {isPPPK
              ? 'RUMUS PPPK: Hak Cuti Tahunan (n) = Maks 12 Hari (PP No. 49/2018)'
              : 'RUMUS: (n-2) + (n-1) + (n) = Total Hak Cuti Tahunan'}
          </span>
        </div>

        {/* Ringkasan Hak & Diambil */}
        <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-white/15 text-xs">
          <div className="bg-white/5 p-2.5 rounded-xl border border-white/10">
            <span className="text-green-200 block text-[10px] font-bold uppercase">Total Hak Tahunan</span>
            <span className="font-extrabold text-base text-white mt-0.5 block">{k.totalHak} Hari</span>
          </div>
          <div className="bg-white/5 p-2.5 rounded-xl border border-white/10">
            <span className="text-orange-200 block text-[10px] font-bold uppercase">Total Diambil</span>
            <span className="font-extrabold text-base text-orange-300 mt-0.5 block">{k.diambil} Hari</span>
          </div>
        </div>
      </div>

      {/* RINCIAN CUTI TAHUNAN */}
      <div className="bg-white rounded-2xl p-4 md:p-5 shadow-xs border border-gray-100">
        <h3 className="text-xs font-black text-gray-500 uppercase tracking-wider mb-3">
          Rincian Komponen Cuti Tahunan
        </h3>
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="bg-gray-50/80 p-3 rounded-2xl border border-gray-100">
            <span className="text-[10px] text-gray-500 block font-semibold">Tahun Berjalan (n)</span>
            <span className="text-base font-black text-gray-800 mt-1 block">
              {k.tahunBerjalan} <span className="text-[10px] font-normal text-gray-500">Hari</span>
            </span>
          </div>
          <div className={`p-3 rounded-2xl border ${isPPPK ? 'bg-gray-100/60 border-dashed border-gray-200 text-gray-400' : 'bg-gray-50/80 border-gray-100'}`}>
            <span className="text-[10px] text-gray-500 block font-semibold">Sisa Thn Lalu (n-1)</span>
            <span className="text-base font-black text-gray-800 mt-1 block">
              {isPPPK ? (
                <span className="text-[11px] text-gray-400 font-bold block">Tidak Berlaku</span>
              ) : (
                <>{k.sisaTahunLalu} <span className="text-[10px] font-normal text-gray-500">Hari</span></>
              )}
            </span>
          </div>
          <div className={`p-3 rounded-2xl border ${isPPPK ? 'bg-gray-100/60 border-dashed border-gray-200 text-gray-400' : 'bg-gray-50/80 border-gray-100'}`}>
            <span className="text-[10px] text-gray-500 block font-semibold">Sisa 2 Thn Lalu (n-2)</span>
            <span className="text-base font-black text-gray-800 mt-1 block">
              {isPPPK ? (
                <span className="text-[11px] text-gray-400 font-bold block">Tidak Berlaku</span>
              ) : (
                <>{k.sisa2TahunLalu} <span className="text-[10px] font-normal text-gray-500">Hari</span></>
              )}
            </span>
          </div>
        </div>
      </div>

      {/* RINCIAN KUOTA CUTI LAINNYA */}
      <div className="bg-white rounded-2xl p-4 md:p-5 shadow-xs border border-gray-100">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-black text-gray-500 uppercase tracking-wider">
            {isPPPK ? 'Rincian Kuota Cuti PPPK (PP No. 49/2018)' : 'Rincian Kuota Cuti Lainnya'}
          </h3>
          {isPPPK && (
            <span className="text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-full">
              Hanya 3 Jenis Cuti
            </span>
          )}
        </div>

        <div className="divide-y divide-gray-100 text-xs">
          <div className="py-2.5 flex justify-between items-center">
            <span className="text-gray-700 font-semibold">Cuti Sakit ({k.kuotaSakit}):</span>
            <span className="font-extrabold text-blue-700 bg-blue-50 border border-blue-200/60 px-3 py-1 rounded-xl">
              {k.sisaSakit} Hari
            </span>
          </div>
          <div className="py-2.5 flex justify-between items-center">
            <span className="text-gray-700 font-semibold">Cuti Melahirkan ({k.kuotaMelahirkan}):</span>
            <span className="font-extrabold text-blue-700 bg-blue-50 border border-blue-200/60 px-3 py-1 rounded-xl">
              {k.sisaMelahirkan} Hari
            </span>
          </div>
          {!isPPPK && (
            <>
              <div className="py-2.5 flex justify-between items-center">
                <span className="text-gray-700 font-semibold">Cuti Alasan Penting ({k.kuotaPenting}):</span>
                <span className="font-extrabold text-blue-700 bg-blue-50 border border-blue-200/60 px-3 py-1 rounded-xl">
                  {k.sisaPenting} Hari
                </span>
              </div>
              <div className="py-2.5 flex justify-between items-center">
                <span className="text-gray-700 font-semibold">Cuti Besar / Haji ({k.kuotaBesar}):</span>
                <span className="font-extrabold text-blue-700 bg-blue-50 border border-blue-200/60 px-3 py-1 rounded-xl">
                  {k.sisaBesar} Hari
                </span>
              </div>
              <div className="py-2.5 flex justify-between items-center">
                <span className="text-gray-700 font-semibold">Di Luar Tanggungan Negara ({k.kuotaCLTN}):</span>
                <span className="font-extrabold text-blue-700 bg-blue-50 border border-blue-200/60 px-3 py-1 rounded-xl">
                  {k.sisaCLTN} Hari
                </span>
              </div>
            </>
          )}
        </div>

        {isPPPK && (
          <div className="mt-3 p-3 bg-amber-50/70 border border-amber-200/80 rounded-xl text-[11px] text-amber-900 leading-relaxed">
            <strong className="font-bold">Ketentuan Regulasi Cuti PPPK:</strong> Sesuai PP No. 49 Tahun 2018 (Pasal 77-85), Pegawai Pemerintah dengan Perjanjian Kerja hanya berhak atas <strong>3 jenis cuti</strong> dalam 1 tahun: <em>Cuti Tahunan</em>, <em>Cuti Sakit</em>, dan <em>Cuti Melahirkan</em>. PPPK tidak memperoleh hak Cuti Alasan Penting, Cuti Besar, maupun Cuti di Luar Tanggungan Negara (CLTN).
          </div>
        )}
      </div>

      {/* BARCODE TANDA TANGAN DIGITAL PEGAWAI */}
      <div className="bg-white rounded-2xl p-5 shadow-xs border border-gray-100 text-center">
        <div className="inline-flex items-center gap-1.5 text-xs font-black text-gray-700 uppercase tracking-wider mb-3">
          <QrCode className="w-4 h-4 text-[#B55A30]" />
          <span>Tanda Tangan Digital Pegawai (QR TTE)</span>
        </div>
        <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200/80 inline-block shadow-inner">
          {k.linkBarcode && k.linkBarcode.startsWith('http') ? (
            <img
              src={k.linkBarcode}
              alt="Barcode Pegawai"
              className="w-28 h-28 object-contain mx-auto"
              onError={(e) => {
                if (qrDataUrl) e.target.src = qrDataUrl
              }}
            />
          ) : qrDataUrl ? (
            <img src={qrDataUrl} alt="QR Digital Signature" className="w-28 h-28 object-contain mx-auto" />
          ) : (
            <div className="w-28 h-28 flex items-center justify-center text-gray-400 text-xs">Membuat QR...</div>
          )}
        </div>
        <p className="text-[11px] text-gray-400 mt-2">
          Terintegrasi otomatis pada Formulir Permohonan & Pemberian Cuti
        </p>
      </div>

      {/* TOMBOL AKSI PENGAJUAN */}
      <button
        type="button"
        onClick={() => onNavigate('pengajuan')}
        className="w-full bg-[#B55A30] hover:bg-[#cf6a3b] active:bg-[#8f4422] text-white p-4 rounded-2xl font-bold text-sm shadow-lg flex items-center justify-center gap-2 active:scale-95 transition cursor-pointer"
      >
        <FileEdit className="w-4 h-4" />
        <span>Buat Pengajuan Cuti Baru</span>
      </button>
    </div>
  )
}
