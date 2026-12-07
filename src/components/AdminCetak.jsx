import React, { useState, useEffect, useMemo } from 'react'
import { Printer, RefreshCw, CalendarRange, DoorOpen, Scale, Briefcase } from 'lucide-react'
import {
  getPersetujuanData,
  getDaftarPetugasCuti,
  getFormDataPengajuan,
  getInfoCuti,
  getIzinKeluarList
} from '../services/api'
import CetakFormulir from './CetakFormulir'
import CetakIzinKeluar from './CetakIzinKeluar'

export default function AdminCetak({ initialSelectedId, initialMode = 'cuti', user, appSettings }) {
  const isUnauthorized = Boolean(user && user.role !== 'admin')

  const [cetakMode, setCetakMode] = useState(initialMode === 'izin_keluar' ? 'izin_keluar' : 'cuti')

  // State Cetak Cuti
  const [daftarPengajuan, setDaftarPengajuan] = useState([])
  const [daftarPetugas, setDaftarPetugas] = useState([])
  const [selectedId, setSelectedId] = useState(initialSelectedId || '')
  const [jenisForm, setJenisForm] = useState('PNS')
  const [selectedPetugasNip, setSelectedPetugasNip] = useState('')
  const [detailCuti, setDetailCuti] = useState(null)
  const [detailPegawai, setDetailPegawai] = useState(null)
  const [detailKuota, setDetailKuota] = useState(null)

  // State Cetak Izin Keluar
  const [daftarIzinKeluar, setDaftarIzinKeluar] = useState([])
  const [filterKategoriIzin, setFilterKategoriIzin] = useState('Semua')
  const [selectedIzinId, setSelectedIzinId] = useState('')
  const [overrideKategoriIzin, setOverrideKategoriIzin] = useState('')

  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setCetakMode(initialMode === 'izin_keluar' ? 'izin_keluar' : 'cuti')
  }, [initialMode])

  const loadAll = async () => {
    setLoading(true)
    const [pengajuanList, petugasList, izinRes] = await Promise.all([
      getPersetujuanData(),
      getDaftarPetugasCuti(),
      getIzinKeluarList('')
    ])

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

    const izinItems = izinRes?.items || []
    setDaftarIzinKeluar(izinItems)
    if (izinItems.length > 0) {
      setSelectedIzinId(izinItems[0].id_izin)
      setOverrideKategoriIzin(izinItems[0].kategori)
    }

    setLoading(false)
  }

  // 1. Muat daftar pengajuan cuti, petugas, dan izin keluar
  useEffect(() => {
    if (isUnauthorized) return
    loadAll()
  }, [initialSelectedId, isUnauthorized])

  // 2. Muat data detail cuti saat ID pengajuan berubah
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

  const filteredIzinList = useMemo(() => {
    if (filterKategoriIzin === 'Semua') return daftarIzinKeluar
    return daftarIzinKeluar.filter((r) => r.kategori === filterKategoriIzin)
  }, [daftarIzinKeluar, filterKategoriIzin])

  useEffect(() => {
    if (filteredIzinList.length === 0) return
    const exists = filteredIzinList.some((r) => r.id_izin === selectedIzinId)
    if (!exists) {
      setSelectedIzinId(filteredIzinList[0].id_izin)
      setOverrideKategoriIzin(filteredIzinList[0].kategori)
    }
  }, [filteredIzinList, selectedIzinId])

  const selectedIzinRow = useMemo(() => {
    const found = filteredIzinList.find((r) => r.id_izin === selectedIzinId) || null
    if (!found) return null
    return {
      ...found,
      kategori: overrideKategoriIzin === 'Hakim' || overrideKategoriIzin === 'ASN' ? overrideKategoriIzin : found.kategori
    }
  }, [filteredIzinList, selectedIzinId, overrideKategoriIzin])

  if (isUnauthorized) {
    return (
      <div className="bg-white p-8 rounded-3xl shadow-lg border border-red-200 text-center max-w-lg mx-auto my-12 animate-fade-in">
        <h2 className="text-xl font-black text-red-600 mb-2">Akses Terbatas</h2>
        <p className="text-sm text-gray-600">
          Halaman Cetak Formulir hanya dapat diakses oleh Administrator Sistem.
        </p>
      </div>
    )
  }

  const petugasTerpilih = daftarPetugas.find((p) => p.nip === selectedPetugasNip) || daftarPetugas[0]

  return (
    <div className="space-y-4 max-w-5xl mx-auto animate-fade-in">
      {/* Mode Switcher: Cetak Formulir Cuti vs Izin Keluar */}
      <div className="no-print bg-white p-1.5 rounded-2xl border border-gray-200 shadow-xs grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={() => setCetakMode('cuti')}
          className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-extrabold transition cursor-pointer ${
            cetakMode === 'cuti'
              ? 'bg-[#1A3B2B] text-white shadow-sm'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <CalendarRange className="w-4 h-4" />
          <span>Cetak Formulir Cuti</span>
        </button>

        <button
          type="button"
          onClick={() => setCetakMode('izin_keluar')}
          className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-extrabold transition cursor-pointer ${
            cetakMode === 'izin_keluar'
              ? 'bg-[#1A3B2B] text-white shadow-sm'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <DoorOpen className="w-4 h-4" />
          <span>Cetak Formulir Izin Keluar</span>
        </button>
      </div>

      {/* MODE 1: CETAK FORMULIR CUTI */}
      {cetakMode === 'cuti' && (
        <>
          <div className="no-print bg-white p-5 rounded-2xl shadow-xs border border-gray-100 border-t-4 border-[#B55A30] space-y-4">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 border-b border-gray-100 pb-3">
              <div>
                <h2 className="text-base font-black text-gray-800 flex items-center gap-2">
                  <Printer className="w-5 h-5 text-[#B55A30]" />
                  <span>Cetak Formulir Cuti Pegawai</span>
                </h2>
                <p className="text-xs text-gray-500">
                  Pilih berkas pengajuan cuti dan siapkan dokumen cetak standar BKN / Mahkamah Agung
                </p>
              </div>
              <button
                type="button"
                onClick={loadAll}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-50 cursor-pointer w-max"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                <span>Segarkan</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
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
        </>
      )}

      {/* MODE 2: CETAK FORMULIR IZIN KELUAR (HAKIM & ASN) */}
      {cetakMode === 'izin_keluar' && (
        <>
          <div className="no-print bg-white p-5 rounded-2xl shadow-xs border border-gray-100 border-t-4 border-[#1A3B2B] space-y-4">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 border-b border-gray-100 pb-3">
              <div>
                <h2 className="text-base font-black text-gray-800 flex items-center gap-2">
                  <DoorOpen className="w-5 h-5 text-[#B55A30]" />
                  <span>Cetak Formulir Izin Keluar Kantor (Hakim & ASN)</span>
                </h2>
                <p className="text-xs text-gray-500">
                  Pilih data izin keluar Hakim atau ASN sesuai template resmi instansi untuk dicetak A4 / PDF
                </p>
              </div>
              <button
                type="button"
                onClick={loadAll}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-50 cursor-pointer w-max"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                <span>Segarkan</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">1. Filter Kategori Pemohon</label>
                <div className="grid grid-cols-3 gap-1 bg-gray-100 p-1 rounded-xl">
                  {[
                    { id: 'Semua', label: 'Semua', icon: null },
                    { id: 'Hakim', label: 'Hakim', icon: Scale },
                    { id: 'ASN', label: 'ASN', icon: Briefcase }
                  ].map((opt) => {
                    const Icon = opt.icon
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setFilterKategoriIzin(opt.id)}
                        className={`flex items-center justify-center gap-1 py-2 px-2 rounded-lg text-[11px] font-extrabold transition cursor-pointer ${
                          filterKategoriIzin === opt.id
                            ? 'bg-[#1A3B2B] text-white shadow-xs'
                            : 'text-gray-600 hover:text-black'
                        }`}
                      >
                        {Icon && <Icon className="w-3 h-3" />}
                        <span>{opt.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">2. Pilih Data Izin Keluar</label>
                <select
                  value={selectedIzinId}
                  onChange={(e) => {
                    const id = e.target.value
                    setSelectedIzinId(id)
                    const row = filteredIzinList.find((r) => r.id_izin === id)
                    if (row) setOverrideKategoriIzin(row.kategori)
                  }}
                  className="w-full p-2.5 rounded-xl border-2 border-emerald-200 bg-emerald-50/40 font-bold text-stone-900 focus:ring-2 focus:ring-[#1A3B2B]"
                >
                  {filteredIzinList.length === 0 ? (
                    <option value="">-- Belum ada data izin keluar --</option>
                  ) : (
                    filteredIzinList.map((r) => (
                      <option key={r.id_izin} value={r.id_izin}>
                        {r.tanggalDisplay} - {r.nama} ({r.kategori} • {r.statusApproval})
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">3. Format Formulir Cetak</label>
                <select
                  value={overrideKategoriIzin || selectedIzinRow?.kategori || 'Hakim'}
                  onChange={(e) => setOverrideKategoriIzin(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-white font-bold text-gray-800 focus:ring-2 focus:ring-[#B55A30]"
                >
                  <option value="Hakim">Format Izin Keluar Hakim (izin_hakim)</option>
                  <option value="ASN">Format Surat Izin Keluar ASN (izin_asn)</option>
                </select>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="bg-white p-12 rounded-2xl text-center text-xs text-gray-400 border border-gray-100 shadow-xs">
              <RefreshCw className="w-8 h-8 animate-spin mx-auto text-[#1A3B2B] mb-2" />
              Menyiapkan dokumen izin keluar...
            </div>
          ) : selectedIzinRow ? (
            <CetakIzinKeluar
              dataIzin={selectedIzinRow}
              appSettings={appSettings}
            />
          ) : (
            <div className="bg-white p-10 rounded-2xl text-center border border-gray-100 text-xs text-gray-400 shadow-xs">
              Belum ada data pengajuan izin keluar untuk ditampilkan.
            </div>
          )}
        </>
      )}
    </div>
  )
}
