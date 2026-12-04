import React, { useState, useEffect } from 'react'
import { Printer, FileText, CheckCircle2, User, RefreshCw, Eye } from 'lucide-react'
import {
  getPersetujuanData,
  getDaftarPetugasCuti,
  getFormDataPengajuan,
  getInfoCuti
} from '../services/api'
import CetakFormulir from './CetakFormulir'

export default function AdminCetak({ initialSelectedId, user, appSettings }) {
  if (user && user.role !== 'admin') {
    return (
      <div className="bg-white p-8 rounded-3xl shadow-lg border border-red-200 text-center max-w-lg mx-auto my-12 animate-fade-in">
        <h2 className="text-xl font-black text-red-600 mb-2">Akses Terbatas</h2>
        <p className="text-sm text-gray-600">
          Halaman Cetak Formulir Cuti Pegawai hanya dapat diakses oleh Administrator Sistem.
        </p>
      </div>
    )
  }

  const [daftarPengajuan, setDaftarPengajuan] = useState([])
  const [daftarPetugas, setDaftarPetugas] = useState([])
  const [selectedId, setSelectedId] = useState(initialSelectedId || '')
  const [jenisForm, setJenisForm] = useState('PNS')
  const [selectedPetugasNip, setSelectedPetugasNip] = useState('')

  const [detailCuti, setDetailCuti] = useState(null)
  const [detailPegawai, setDetailPegawai] = useState(null)
  const [detailKuota, setDetailKuota] = useState(null)
  const [loading, setLoading] = useState(true)

  // 1. Muat daftar pengajuan & petugas
  useEffect(() => {
    let isMounted = true
    const init = async () => {
      setLoading(true)
      const [pengajuanList, petugasList] = await Promise.all([
        getPersetujuanData(),
        getDaftarPetugasCuti()
      ])

      if (isMounted) {
        setDaftarPengajuan(pengajuanList || [])
        setDaftarPetugas(petugasList || [])

        if (petugasList && petugasList.length > 0) {
          setSelectedPetugasNip(petugasList[0].nip)
        }

        if (initialSelectedId) {
          setSelectedId(initialSelectedId)
        } else if (pengajuanList && pengajuanList.length > 0) {
          setSelectedId(pengajuanList[0].id)
        }
        setLoading(false)
      }
    }
    init()
    return () => { isMounted = false }
  }, [initialSelectedId])

  // 2. Muat data detail saat ID pengajuan berubah
  useEffect(() => {
    if (!selectedId || daftarPengajuan.length === 0) return

    const row = daftarPengajuan.find((p) => p.id === selectedId)
    if (!row) return

    setDetailCuti(row)
    setJenisForm((row.form || 'PNS').toUpperCase())

    const loadPegawaiDanKuota = async () => {
      const [peg, kuota] = await Promise.all([
        getFormDataPengajuan(row.nip, row.mulai),
        getInfoCuti(row.nip)
      ])
      setDetailPegawai(peg)
      setDetailKuota(kuota)
    }

    loadPegawaiDanKuota()
  }, [selectedId, daftarPengajuan])

  const petugasTerpilih = daftarPetugas.find((p) => p.nip === selectedPetugasNip) || daftarPetugas[0]

  return (
    <div className="space-y-4 max-w-5xl mx-auto animate-fade-in">
      {/* Panel Pemilihan Parameter Cetak */}
      <div className="no-print bg-white p-5 rounded-2xl shadow-xs border border-gray-100 border-t-4 border-[#B55A30] space-y-4">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 border-b border-gray-100 pb-3">
          <div>
            <h2 className="text-base font-black text-gray-800 flex items-center gap-2">
              <Printer className="w-5 h-5 text-[#B55A30]" />
              <span>Cetak Formulir Cuti Pegawai</span>
            </h2>
            <p className="text-xs text-gray-500">Pilih berkas pengajuan dan siapkan dokumen cetak standar BKN / Mahkamah Agung</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          {/* 1. Pilih Pengajuan */}
          <div className="sm:col-span-1">
            <label className="block font-bold text-gray-700 mb-1">1. Pilih Data Pengajuan Pegawai</label>
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="w-full p-2.5 rounded-xl border-2 border-orange-200 bg-orange-50/40 font-bold text-stone-900 focus:ring-2 focus:ring-[#B55A30]"
            >
              {daftarPengajuan.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.tgl} - {r.nama} ({r.jenis})
                </option>
              ))}
            </select>
          </div>

          {/* 2. Pilih Blangko Formulir */}
          <div>
            <label className="block font-bold text-gray-700 mb-1">2. Format Formulir Cuti</label>
            <select
              value={jenisForm}
              onChange={(e) => setJenisForm(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-gray-300 bg-white font-bold text-gray-800 focus:ring-2 focus:ring-blue-400"
            >
              <option value="PNS">Formulir Cuti PNS (SE SEKMA 13/2019)</option>
              <option value="PPPK">Formulir Cuti PPPK (SK SEKMA 212/2024)</option>
            </select>
          </div>

          {/* 3. Paraf Petugas Cuti */}
          <div>
            <label className="block font-bold text-gray-700 mb-1">3. Paraf Petugas Cuti (QR)</label>
            <select
              value={selectedPetugasNip}
              onChange={(e) => setSelectedPetugasNip(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-gray-300 bg-white font-medium focus:ring-2 focus:ring-blue-400"
            >
              {daftarPetugas.map((p) => (
                <option key={p.id || p.nip} value={p.nip}>
                  {p.nama_pegawai} ({p.jabatan?.slice(0, 30)}...)
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Preview Cetak Formulir */}
      {loading ? (
        <div className="bg-white p-12 rounded-2xl text-center text-xs text-gray-400 border border-gray-100 shadow-xs">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto text-blue-600 mb-2" />
          Menyiapkan dokumen formulir cuti...
        </div>
      ) : detailCuti ? (
        <CetakFormulir
          dataCuti={detailCuti}
          dataPegawai={detailPegawai}
          kuotaPegawai={detailKuota}
          petugasCuti={petugasTerpilih}
          jenisForm={jenisForm}
          appSettings={appSettings}
          onBack={() => {}}
        />
      ) : (
        <div className="bg-white p-10 rounded-2xl text-center border border-gray-100 text-xs text-gray-400 shadow-xs">
          Pilih data pengajuan di atas untuk menampilkan pratinjau dokumen.
        </div>
      )}
    </div>
  )
}
