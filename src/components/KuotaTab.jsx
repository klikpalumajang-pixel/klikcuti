import React, { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import {
  CalendarDays,
  FileEdit,
  QrCode,
  Info,
  CheckCircle,
  Clock,
  Sparkles,
  Users,
  RefreshCw,
  Edit3,
  X,
  Check
} from 'lucide-react'
import Swal from 'sweetalert2'
import { createQRCodeDataUrl } from '../lib/utils'
import { getInfoCuti, getDaftarPegawai } from '../services/api'

export default function KuotaTab({ kuota, user, onNavigate, appSettings, onUpdateAppSettings }) {
  const [qrDataUrl, setQrDataUrl] = useState('')
  const isAdmin = user?.role === 'admin'
  const tahunKuota = appSettings?.tahunKuota || '2026'
  const namaInstansi = appSettings?.namaInstansi || 'Pengadilan Agama'

  const [selectedNip, setSelectedNip] = useState(user?.username || '')
  const [selectedPegawai, setSelectedPegawai] = useState(null)
  const [activeKuota, setActiveKuota] = useState(kuota)
  const [pegawaiList, setPegawaiList] = useState([])
  const [loadingPegawai, setLoadingPegawai] = useState(false)

  // Modal Ubah Tahun (Khusus Admin)
  const [isEditTahunModalOpen, setIsEditTahunModalOpen] = useState(false)
  const [inputTahun, setInputTahun] = useState(tahunKuota)
  const [savingTahun, setSavingTahun] = useState(false)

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
      const qrText = `Ditandatangani secara digital oleh: ${currentNama} | NIP: ${currentNip} | ${namaInstansi} | KlikCuti`
      const url = await createQRCodeDataUrl(qrText, { width: 140 })
      if (isMounted) setQrDataUrl(url)
    }
    makeQR()
    return () => { isMounted = false }
  }, [currentNama, currentNip, namaInstansi])

  // Simpan perubahan tahun kuota (Khusus Admin)
  const handleSimpanTahun = async (e) => {
    e.preventDefault()
    if (!isAdmin || !onUpdateAppSettings) return

    const cleanYear = String(inputTahun || '').replace(/\D/g, '').trim()
    if (!/^\d{4}$/.test(cleanYear) || Number(cleanYear) < 2000 || Number(cleanYear) > 2099) {
      Swal.fire('Format Tahun Tidak Valid', 'Masukkan 4 digit tahun yang valid (contoh: 2026).', 'warning')
      return
    }

    setSavingTahun(true)
    const res = await onUpdateAppSettings({ tahunKuota: cleanYear })
    setSavingTahun(false)

    if (res?.success) {
      setIsEditTahunModalOpen(false)
      Swal.fire({
        icon: 'success',
        title: 'Tahun Kuota Diperbarui',
        text: `Informasi kuota cuti kini menampilkan Tahun ${cleanYear}.`,
        confirmButtonColor: '#1A3B2B',
        timer: 2200
      })
    } else {
      Swal.fire('Gagal', res?.message || 'Tidak dapat menyimpan perubahan tahun.', 'error')
    }
  }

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
    kuotaPenting: 10,
    kuotaCLTN: 1096,
    sisaBesar: 90,
    sisaSakit: 14,
    sisaMelahirkan: 90,
    sisaPenting: 10,
    sisaCLTN: 1096
  }

  return (
    <div className="space-y-4 max-w-2xl mx-auto animate-fade-in">
      {/* Header Judul */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base md:text-lg font-black text-gray-800 flex flex-wrap items-center gap-2">
            <span>
              {selectedPegawai && selectedPegawai.nip !== user?.username
                ? `Informasi Kuota: ${selectedPegawai.nama_pegawai} Tahun ${tahunKuota}`
                : `Informasi Kuota Cuti Anda Tahun ${tahunKuota}`}
            </span>
            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  setInputTahun(tahunKuota)
                  setIsEditTahunModalOpen(true)
                }}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-orange-50 hover:bg-orange-100 text-[#B55A30] border border-orange-200 text-[11px] font-extrabold transition active:scale-95 cursor-pointer"
                title="Ubah Tahun Kuota Cuti (Kewenangan Admin)"
              >
                <Edit3 className="w-3 h-3" />
                <span>Ubah Tahun</span>
              </button>
            )}
          </h2>
          <p className="text-xs text-gray-500">
            {selectedPegawai && selectedPegawai.nip !== user?.username
              ? `NIP: ${selectedPegawai.nip} (${selectedPegawai.jenis_kepegawaian || 'PNS'}) • Tahun ${tahunKuota}`
              : `Rincian sisa hak cuti tahunan & jenis cuti lainnya Tahun ${tahunKuota}`}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('beranda')}
          className="px-3 py-1.5 rounded-xl bg-white border border-gray-200 text-xs font-bold text-[#1A3B2B] shadow-xs active:scale-95 transition cursor-pointer shrink-0"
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
              ? 'RUMUS PPPK: (n-1 maks 6 hr) + (n) = Hak Cuti Tahunan (PP No. 7/2022)'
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
            <span className="text-[10px] text-gray-500 block font-semibold">Tahun {tahunKuota} (n)</span>
            <span className="text-base font-black text-gray-800 mt-1 block">
              {k.tahunBerjalan} <span className="text-[10px] font-normal text-gray-500">Hari</span>
            </span>
          </div>
          <div className="bg-gray-50/80 p-3 rounded-2xl border border-gray-100">
            <span className="text-[10px] text-gray-500 block font-semibold">Sisa {Number(tahunKuota) - 1} (n-1)</span>
            <span className="text-base font-black text-gray-800 mt-1 block">
              {k.sisaTahunLalu} <span className="text-[10px] font-normal text-gray-500">Hari</span>
            </span>
            {isPPPK && (
              <span className="text-[9px] text-emerald-700 font-semibold block mt-0.5">Maks 6 Hari</span>
            )}
          </div>
          <div className={`p-3 rounded-2xl border ${isPPPK ? 'bg-gray-100/60 border-dashed border-gray-200 text-gray-400' : 'bg-gray-50/80 border-gray-100'}`}>
            <span className="text-[10px] text-gray-500 block font-semibold">Sisa {Number(tahunKuota) - 2} (n-2)</span>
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
            <span className="text-gray-700 font-semibold">Cuti Melahirkan ({k.kuotaMelahirkan} Hari Kalender):</span>
            <span className="font-extrabold text-blue-700 bg-blue-50 border border-blue-200/60 px-3 py-1 rounded-xl">
              {k.sisaMelahirkan} Hari Kalender
            </span>
          </div>
          {!isPPPK && (
            <>
              <div className="py-2.5 flex justify-between items-center">
                <span className="text-gray-700 font-semibold">Cuti Alasan Penting ({k.kuotaPenting}):</span>
                <span className="font-extrabold text-blue-700 bg-blue-50 border border-blue-200/60 px-3 py-1 rounded-xl">
                  {k.sisaPenting} Hari Kerja
                </span>
              </div>
              <div className="py-2.5 flex justify-between items-center">
                <span className="text-gray-700 font-semibold">Cuti Besar / Haji ({k.kuotaBesar} Hari Kalender):</span>
                <span className="font-extrabold text-blue-700 bg-blue-50 border border-blue-200/60 px-3 py-1 rounded-xl">
                  {k.sisaBesar} Hari Kalender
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
            <strong className="font-bold">Ketentuan Regulasi Cuti PPPK:</strong> Sesuai PP No. 49 Tahun 2018 (Pasal 77-85), PPPK berhak atas <strong>3 jenis cuti</strong>: <em>Cuti Tahunan</em>, <em>Cuti Sakit</em>, dan <em>Cuti Melahirkan</em> (tanpa Cuti Alasan Penting, Cuti Besar, maupun CLTN). Berdasarkan <strong>PP No. 7 Tahun 2022 Pasal 7 Ayat (2)</strong>, sisa cuti tahunan tahun berjalan dapat diakumulasi menjadi sisa tahun berikutnya (<strong>n-1</strong>) paling banyak <strong>6 hari</strong> (komponen n-2 tidak berlaku).
          </div>
        )}
      </div>

      {/* ATURAN PERHITUNGAN HARI CUTI */}
      <div className="bg-white rounded-2xl p-4 md:p-5 shadow-xs border border-gray-100 space-y-3">
        <div className="flex items-center gap-2 border-b border-gray-100 pb-2.5">
          <Info className="w-4 h-4 text-[#B55A30]" />
          <h3 className="text-xs font-black text-gray-600 uppercase tracking-wider">
            Aturan Perhitungan Hari Cuti
          </h3>
        </div>

        <div className="divide-y divide-gray-100 text-xs">
          {[
            { nama: 'Cuti Tahunan', mode: 'kerja', ket: 'Terhitung hari kerja (Sabtu, Minggu & Hari Libur Nasional tidak dihitung)' },
            { nama: 'Cuti Sakit', mode: 'kerja', ket: 'Terhitung hari kerja (Sabtu, Minggu & Hari Libur Nasional tidak dihitung)' },
            { nama: 'Cuti Melahirkan', mode: 'kalender', ket: 'Berjumlah 90 hari kalender (PNS & PPPK) — hari libur Sabtu, Minggu & Hari Libur Nasional pemerintah tetap terhitung, bukan hari kerja' },
            { nama: 'Cuti Alasan Penting', mode: 'kerja', ket: 'Terhitung hari kerja (Sabtu, Minggu & Hari Libur Nasional tidak dihitung)' },
            { nama: 'Cuti Besar', mode: 'kalender', ket: 'Berjumlah 90 hari kalender — hari libur Sabtu, Minggu & Hari Libur Nasional pemerintah tetap terhitung, bukan hari kerja' },
            { nama: 'Cuti Di Luar Tanggungan Negara', mode: 'kalender', ket: 'Terhitung hari kalender (Sabtu, Minggu & Hari Libur Nasional tetap terhitung, bukan hari kerja)' }
          ].map((rule) => (
            <div key={rule.nama} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
              <div>
                <span className="font-bold text-gray-800 block">{rule.nama}</span>
                <span className="text-[11px] text-gray-500">{rule.ket}</span>
              </div>
              <span
                className={`inline-flex items-center self-start sm:self-auto px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border shrink-0 ${
                  rule.mode === 'kerja'
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border-amber-200'
                }`}
              >
                {rule.mode === 'kerja' ? 'Hari Kerja' : 'Hari Kalender'}
              </span>
            </div>
          ))}
        </div>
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

      {/* MODAL UBAH TAHUN KUOTA CUTI (KHUSUS ADMIN) */}
      {isAdmin && isEditTahunModalOpen && createPortal(
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsEditTahunModalOpen(false)
          }}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-gray-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center border-b pb-3">
              <div className="flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-[#B55A30]" />
                <h3 className="text-base font-black text-gray-800">Ubah Tahun Kuota Cuti</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsEditTahunModalOpen(false)}
                className="p-1 rounded-lg hover:bg-gray-100 text-gray-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSimpanTahun} className="space-y-4 text-xs">
              <div className="bg-orange-50/80 border border-orange-200 rounded-2xl p-3 text-[11px] text-gray-700 leading-relaxed">
                Perubahan tahun berlaku untuk seluruh tampilan <strong>Informasi Kuota Cuti</strong> pegawai sesuai tahun berjalan. Hanya Administrator yang berwenang mengubah pengaturan ini.
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1.5">Pilih Cepat Tahun Berjalan:</label>
                <div className="flex flex-wrap gap-1.5">
                  {['2025', '2026', '2027', '2028', '2029', '2030'].map((yr) => (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => setInputTahun(yr)}
                      className={`px-3 py-1.5 rounded-xl font-bold text-xs transition cursor-pointer border ${
                        String(inputTahun) === yr
                          ? 'bg-[#1A3B2B] text-white border-[#1A3B2B] shadow-xs'
                          : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                      }`}
                    >
                      {yr}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Atau Ketik Tahun (4 Digit) *</label>
                <input
                  type="number"
                  min={2000}
                  max={2099}
                  value={inputTahun}
                  onChange={(e) => setInputTahun(e.target.value)}
                  placeholder="Contoh: 2026"
                  className="w-full p-2.5 rounded-xl border border-gray-300 font-black text-sm text-gray-800 bg-white focus:ring-2 focus:ring-[#B55A30]"
                  required
                />
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  type="submit"
                  disabled={savingTahun}
                  className="flex-1 bg-[#1A3B2B] hover:bg-[#2D5A46] text-white py-3 rounded-xl font-bold text-xs shadow-md transition active:scale-95 cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <Check className="w-4 h-4 text-emerald-300" />
                  <span>{savingTahun ? 'Menyimpan...' : 'Simpan Tahun'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditTahunModalOpen(false)}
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
