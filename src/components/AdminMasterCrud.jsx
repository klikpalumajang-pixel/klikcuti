import React, { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import {
  Database,
  Plus,
  Edit,
  Trash2,
  RefreshCw,
  Search,
  X,
  ExternalLink,
  Table as TableIcon,
  BellRing,
  UserCheck,
  Phone,
  Power
} from 'lucide-react'
import Swal from 'sweetalert2'
import {
  getCrudData,
  saveCrudData,
  deleteCrudData,
  hitungKGBBerikutnya,
  getDaftarPegawai,
  toggleStatusPenerimaNotifikasi
} from '../services/api'
import { formatStrDate } from '../lib/utils'

export default function AdminMasterCrud({ initialSheet = 'Users', user, onDataChange, onNavigate }) {
  if (user && user.role !== 'admin') {
    return (
      <div className="bg-white p-8 rounded-3xl shadow-lg border border-red-200 text-center max-w-lg mx-auto my-12 animate-fade-in">
        <h2 className="text-xl font-black text-red-600 mb-2">Akses Terbatas</h2>
        <p className="text-sm text-gray-600">
          Kelola 11 Master Data hanya dapat diakses oleh Administrator Sistem.
        </p>
      </div>
    )
  }

  const [currentSheet, setCurrentSheet] = useState(initialSheet)
  const [headers, setHeaders] = useState([])
  const [dataList, setDataList] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [pegawaiList, setPegawaiList] = useState([])

  // State Modal Form
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editIndex, setEditIndex] = useState(-1)
  const [formData, setFormData] = useState([])

  const MASTER_TABLES = [
    { id: 'Users', label: '👥 Manajemen Akun (Users)' },
    { id: 'Pegawai', label: '🧑‍💼 Master Data Pegawai' },
    { id: 'Masa_Kerja', label: '⏳ Database Masa Kerja' },
    { id: 'Master_Cuti', label: '📅 Master Kuota Cuti' },
    { id: 'Master_Libur', label: '🏖️ Master Hari Libur' },
    { id: 'Petugas_Cuti', label: '✒️ Master Petugas Cuti' },
    { id: 'Atasan_PNS', label: '👤 Master Atasan PNS' },
    { id: 'Atasan_PPPK', label: '👥 Master Atasan PPPK' },
    { id: 'Pemberi_Cuti', label: '🏢 Master Pejabat Pemberi Cuti' },
    { id: 'Master_KGB', label: '📈 Master Data KGB (PNS & PPPK)' },
    { id: 'Penerima_Notif', label: '🔔 Penerima Notifikasi Cuti' }
  ]

  // Sinkronisasi jika initialSheet berubah dari menu luar
  useEffect(() => {
    if (initialSheet) {
      setCurrentSheet(initialSheet)
      setSearch('')
    }
  }, [initialSheet])

  // Muat daftar pegawai untuk kemudahan auto-fill
  useEffect(() => {
    getDaftarPegawai().then((data) => setPegawaiList(data || []))
  }, [])

  const loadTableData = async (sheetName) => {
    setLoading(true)
    const res = await getCrudData(sheetName)
    setHeaders(res.headers || [])
    setDataList(res.data || [])
    setLoading(false)
  }

  useEffect(() => {
    loadTableData(currentSheet)
  }, [currentSheet])

  const handleOpenForm = (targetRow = null) => {
    if (targetRow) {
      setFormData([...targetRow])
      // Cari index asli di dataList berdasarkan kolom pertama (ID/NIP/Username)
      const origIndex = dataList.findIndex((r) => String(r[0]) === String(targetRow[0]))
      setEditIndex(origIndex >= 0 ? origIndex : 0)
    } else {
      const initialForm = new Array(headers.length).fill('')
      if (currentSheet === 'Penerima_Notif') {
        const idIdx = headers.indexOf('ID')
        const statusIdx = headers.indexOf('Status_Aktif')
        const tipeIdx = headers.indexOf('Tipe_Notifikasi')
        const ketIdx = headers.indexOf('Keterangan')
        if (idIdx >= 0) initialForm[idIdx] = ''
        if (statusIdx >= 0) initialForm[statusIdx] = 'Aktif'
        if (tipeIdx >= 0) initialForm[tipeIdx] = 'semua'
        if (ketIdx >= 0) initialForm[ketIdx] = '-'
      }
      setFormData(initialForm)
      setEditIndex(-1)
    }
    setIsModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setLoading(true)
    const res = await saveCrudData(currentSheet, formData, editIndex)
    setLoading(false)

    if (res.success) {
      setIsModalOpen(false)
      Swal.fire('Berhasil!', res.message, 'success')
      await loadTableData(currentSheet)
      if (onDataChange) onDataChange()
    } else {
      Swal.fire('Gagal!', res.message, 'error')
    }
  }

  const handleDelete = (targetRow) => {
    const origIndex = dataList.findIndex((r) => String(r[0]) === String(targetRow[0]))
    if (origIndex < 0) return

    const labelName = currentSheet === 'Penerima_Notif' ? targetRow[2] : (targetRow[1] || targetRow[0])

    Swal.fire({
      title: 'Hapus Baris Data?',
      text: `Data "${labelName}" akan dihapus secara permanen.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      confirmButtonText: 'Ya, Hapus!',
      cancelButtonText: 'Batal'
    }).then(async (result) => {
      if (result.isConfirmed) {
        setLoading(true)
        const res = await deleteCrudData(currentSheet, origIndex, targetRow[0])
        setLoading(false)
        if (res.success) {
          Swal.fire('Terhapus!', res.message, 'success')
          await loadTableData(currentSheet)
          if (onDataChange) onDataChange()
        } else {
          Swal.fire('Gagal!', res.message, 'error')
        }
      }
    })
  }

  // Toggle instan status aktif/nonaktif penerima notifikasi
  const handleTogglePenerima = async (row) => {
    const id = row[0]
    const currentStatus = row[5] === 'Aktif'
    const newStatus = !currentStatus
    setLoading(true)
    const res = await toggleStatusPenerimaNotifikasi(id, newStatus)
    setLoading(false)
    if (res.success) {
      Swal.fire({
        toast: true,
        position: 'top-end',
        icon: newStatus ? 'success' : 'info',
        title: `${row[2] || 'Penerima'}: Notifikasi ${newStatus ? 'Diaktifkan' : 'Dinonaktifkan'}`,
        showConfirmButton: false,
        timer: 1600
      })
      await loadTableData(currentSheet)
      if (onDataChange) onDataChange()
    } else {
      Swal.fire('Gagal!', res.message, 'error')
    }
  }

  // Filter Data
  const filteredData = dataList.filter((row) => {
    if (!search.trim()) return true
    return row.some((cell) => String(cell || '').toLowerCase().includes(search.toLowerCase()))
  })

  // Kolom yang dapat diedit di form
  let editableColCount = headers.length
  if (currentSheet === 'Master_Cuti') editableColCount = 18
  else if (currentSheet === 'Masa_Kerja') editableColCount = 5
  else if (currentSheet === 'Petugas_Cuti') editableColCount = 3

  return (
    <div className="space-y-4 max-w-6xl mx-auto animate-fade-in">
      {/* Banner Khusus untuk Penerima_Notif */}
      {currentSheet === 'Penerima_Notif' && (
        <div className="bg-gradient-to-r from-orange-50 via-amber-50 to-orange-50 p-4 rounded-2xl border border-orange-200/90 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#B55A30] text-white flex items-center justify-center shrink-0 shadow-sm">
              <BellRing className="w-5 h-5 text-orange-200 animate-pulse" />
            </div>
            <div>
              <h4 className="font-bold text-xs text-gray-900">
                Kelola Penerima Notifikasi WhatsApp Cuti
              </h4>
              <p className="text-[11px] text-gray-600">
                Pejabat atau staf di daftar ini akan menerima pesan notifikasi WhatsApp otomatis saat pegawai mengajukan cuti.
              </p>
            </div>
          </div>
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('notifikasi')}
              className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#B55A30] hover:bg-[#9E4C27] active:scale-95 text-white font-bold text-xs shadow-xs transition cursor-pointer"
            >
              <span>Buka Panel Khusus (WA)</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Selector Tabel Master */}
      <div className="bg-white p-4 md:p-5 rounded-2xl shadow-xs border border-gray-100 flex flex-col sm:flex-row justify-between sm:items-center gap-3">
        <div className="flex-1">
          <label className="block text-[11px] font-black text-gray-500 uppercase tracking-wider mb-1">
            Pilih Tabel Master Data:
          </label>
          <select
            value={currentSheet}
            onChange={(e) => {
              setCurrentSheet(e.target.value)
              setSearch('')
            }}
            className="w-full sm:max-w-md p-2.5 rounded-xl border-2 border-[#B55A30] bg-orange-50/40 font-bold text-xs text-gray-800 focus:ring-2 focus:ring-[#B55A30]"
          >
            {MASTER_TABLES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => loadTableData(currentSheet)}
            className="p-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 active:scale-95 transition cursor-pointer"
            title="Segarkan Data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => handleOpenForm(null)}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1A3B2B] hover:bg-[#25523d] active:scale-95 text-white font-bold text-xs shadow-md transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Data</span>
          </button>
        </div>
      </div>

      {/* Tabel Data */}
      <div className="bg-white rounded-2xl shadow-xs border border-gray-200 overflow-hidden flex flex-col">
        {/* Header Bar Tabel */}
        <div className="p-3 md:p-4 bg-gray-50 border-b border-gray-200 flex flex-col sm:flex-row justify-between sm:items-center gap-2">
          <div className="flex items-center gap-2">
            <TableIcon className="w-4 h-4 text-[#B55A30]" />
            <span className="font-extrabold text-xs text-gray-800">
              {MASTER_TABLES.find((t) => t.id === currentSheet)?.label || currentSheet}
            </span>
            <span className="bg-gray-200 text-gray-700 text-[10px] font-black px-2 py-0.5 rounded-full">
              {filteredData.length} baris
            </span>
          </div>

          <div className="relative sm:w-64">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari dalam tabel..."
              className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-gray-300 text-xs bg-white focus:ring-1 focus:ring-[#B55A30]"
            />
          </div>
        </div>

        {/* Tabel Konten Scrollable */}
        <div className="overflow-x-auto overflow-y-auto max-h-[60vh] custom-scrollbar">
          <table className="w-full text-xs text-left whitespace-nowrap border-collapse">
            <thead className="bg-gray-100 text-[10px] uppercase text-gray-700 font-black border-b sticky top-0 z-10 shadow-xs">
              <tr>
                <th className="px-3 py-2.5 border-r border-gray-200 text-center w-20 bg-gray-100">Aksi</th>
                {headers.map((h, idx) => (
                  <th key={idx} className="px-3 py-2.5 border-r border-gray-200 bg-gray-100">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={headers.length + 1} className="p-8 text-center text-gray-400">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto text-[#B55A30] mb-2" />
                    Memuat data tabel...
                  </td>
                </tr>
              ) : filteredData.length === 0 ? (
                <tr>
                  <td colSpan={headers.length + 1} className="p-8 text-center text-gray-400">
                    Data kosong atau tidak ada yang sesuai pencarian.
                  </td>
                </tr>
              ) : (
                filteredData.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-orange-50/30 transition">
                    <td className="px-2 py-1.5 border-r border-gray-100 text-center space-x-1">
                      <button
                        type="button"
                        onClick={() => handleOpenForm(row)}
                        className="p-1 rounded bg-[#B55A30] hover:bg-[#9E4C27] text-white font-bold text-[10px] shadow-xs cursor-pointer"
                        title="Edit"
                      >
                        <Edit className="w-3 h-3 text-orange-200" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(row)}
                        className="p-1 rounded bg-[#992B2B] hover:bg-[#802222] text-white font-bold text-[10px] shadow-xs cursor-pointer"
                        title="Hapus"
                      >
                        <Trash2 className="w-3 h-3 text-red-200" />
                      </button>
                    </td>

                    {row.map((cell, cIdx) => {
                      const strCell = cell !== undefined && cell !== null ? String(cell) : ''
                      const isBarcodeLink = headers[cIdx] === 'Link_Barcode_TTD' && strCell.startsWith('http')

                      // Render khusus untuk Penerima Notifikasi
                      if (currentSheet === 'Penerima_Notif') {
                        if (headers[cIdx] === 'Status_Aktif') {
                          const isAktif = strCell === 'Aktif'
                          return (
                            <td key={cIdx} className="px-3 py-2 border-r border-gray-100 font-medium">
                              <button
                                type="button"
                                onClick={() => handleTogglePenerima(row)}
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-black transition cursor-pointer active:scale-95 shadow-2xs ${
                                  isAktif
                                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 hover:bg-emerald-200'
                                    : 'bg-gray-100 text-gray-600 border border-gray-300 hover:bg-gray-200'
                                }`}
                                title="Klik untuk mengubah status aktif / nonaktif secara instan"
                              >
                                <span
                                  className={`w-2 h-2 rounded-full ${
                                    isAktif ? 'bg-emerald-500 animate-pulse' : 'bg-gray-400'
                                  }`}
                                />
                                <span>{strCell}</span>
                              </button>
                            </td>
                          )
                        }

                        if (headers[cIdx] === 'Tipe_Notifikasi') {
                          return (
                            <td key={cIdx} className="px-3 py-2 border-r border-gray-100 font-medium">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                  strCell === 'semua'
                                    ? 'bg-blue-100 text-blue-800 border border-blue-200'
                                    : strCell === 'pns'
                                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                    : 'bg-amber-100 text-amber-800 border border-amber-200'
                                }`}
                              >
                                {strCell === 'semua'
                                  ? 'Semua (PNS & PPPK)'
                                  : strCell === 'pns'
                                  ? 'Khusus PNS'
                                  : 'Khusus PPPK'}
                              </span>
                            </td>
                          )
                        }

                        if (headers[cIdx] === 'No_WhatsApp') {
                          const cleanWa = strCell.replace(/\D/g, '').replace(/^0/, '62')
                          return (
                            <td key={cIdx} className="px-3 py-2 border-r border-gray-100 font-medium">
                              <div className="flex items-center gap-1.5">
                                <span className="font-mono text-xs">{strCell}</span>
                                {strCell && strCell !== '-' && (
                                  <a
                                    href={`https://wa.me/${cleanWa}?text=${encodeURIComponent(
                                      'Halo Bapak/Ibu, ini adalah pesan uji verifikasi penerima notifikasi KlikCuti PA Lumajang.'
                                    )}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="p-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition"
                                    title="Uji Kirim Chat WA"
                                  >
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                )}
                              </div>
                            </td>
                          )
                        }

                        if (headers[cIdx] === 'ID') {
                          return (
                            <td key={cIdx} className="px-3 py-2 border-r border-gray-100 font-mono text-gray-400 text-[10px]">
                              {strCell}
                            </td>
                          )
                        }
                      }

                      return (
                        <td key={cIdx} className="px-3 py-2 border-r border-gray-100 font-medium">
                          {isBarcodeLink ? (
                            <a
                              href={strCell}
                              target="_blank"
                              rel="noreferrer"
                              className="text-blue-600 underline font-bold flex items-center gap-1"
                            >
                              <span>Lihat Barcode</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          ) : currentSheet === 'Users' && cIdx === 1 ? (
                            <span className="font-mono text-gray-400">••••••••</span>
                          ) : (
                            strCell
                          )}
                        </td>
                      )
                    })}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL TAMBAH / EDIT MASTER DATA */}
      {isModalOpen && createPortal(
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsModalOpen(false)
          }}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 border border-gray-100 max-h-[85vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center border-b pb-3 shrink-0">
              <h3 className="text-base font-black text-gray-800">
                {editIndex >= 0 ? `Edit Baris Data (${currentSheet})` : `Tambah Data Baru (${currentSheet})`}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg hover:bg-gray-100 text-gray-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="flex-1 overflow-y-auto custom-scrollbar space-y-3 pr-1 text-xs">
              {/* Selector Cepat dari Pegawai jika sheet Penerima_Notif */}
              {currentSheet === 'Penerima_Notif' && (
                <div className="bg-orange-50/70 p-3 rounded-2xl border border-orange-200 mb-3 space-y-1.5">
                  <label className="block text-[11px] font-black text-gray-700">
                    ⚡ Pilih Pegawai PA Lumajang (Otomatis Mengisi Form):
                  </label>
                  <select
                    onChange={(e) => {
                      const selectedNip = e.target.value
                      if (!selectedNip) return
                      const peg = pegawaiList.find((p) => p.nip === selectedNip)
                      if (peg) {
                        const next = [...formData]
                        const nipIdx = headers.indexOf('NIP')
                        const namaIdx = headers.indexOf('Nama')
                        const jabIdx = headers.indexOf('Jabatan')
                        const waIdx = headers.indexOf('No_WhatsApp')
                        if (nipIdx >= 0) next[nipIdx] = peg.nip
                        if (namaIdx >= 0) next[namaIdx] = peg.nama_pegawai
                        if (jabIdx >= 0) next[jabIdx] = peg.jabatan
                        if (waIdx >= 0) next[waIdx] = peg.no_wa || ''
                        setFormData(next)
                      }
                    }}
                    defaultValue=""
                    className="w-full p-2.5 rounded-xl border border-orange-300 bg-white font-bold text-xs text-gray-800 focus:ring-2 focus:ring-[#B55A30]"
                  >
                    <option value="">-- Pilih dari Daftar Pegawai --</option>
                    {pegawaiList.map((p) => (
                      <option key={p.nip} value={p.nip}>
                        {p.nama_pegawai} ({p.jabatan}) - {p.jenis_kepegawaian || 'Pegawai'}
                      </option>
                    ))}
                  </select>
                  <p className="text-[10px] text-gray-500">
                    Pilih nama pegawai untuk otomatis mengisi NIP, Nama, Jabatan, dan No WA, atau ketik langsung di bawah.
                  </p>
                </div>
              )}

              {headers.slice(0, editableColCount).map((h, i) => {
                // Sembunyikan kolom status terhitung pada Master_KGB
                if (currentSheet === 'Master_KGB' && h === 'Status_KGB') return null

                // ID Penerima Notifikasi otomatis
                if (currentSheet === 'Penerima_Notif' && h === 'ID') {
                  return (
                    <div key={i} className="bg-gray-50 p-2.5 rounded-xl border border-gray-200">
                      <label className="block text-[10px] font-black text-gray-500 uppercase">ID Sistem</label>
                      <p className="font-mono text-xs text-gray-600 font-bold">
                        {formData[i] || '(Otomatis di-generate sistem)'}
                      </p>
                    </div>
                  )
                }

                // Dropdown Status Aktif untuk Penerima Notifikasi
                if (currentSheet === 'Penerima_Notif' && h === 'Status_Aktif') {
                  return (
                    <div key={i}>
                      <label className="block font-bold text-gray-700 mb-1">Status Penerimaan Notifikasi</label>
                      <select
                        value={formData[i] || 'Aktif'}
                        onChange={(e) => {
                          const next = [...formData]
                          next[i] = e.target.value
                          setFormData(next)
                        }}
                        className="w-full p-2.5 rounded-xl border border-gray-300 bg-white font-bold text-xs text-gray-800 focus:ring-2 focus:ring-[#B55A30]"
                      >
                        <option value="Aktif">🟢 Aktif (Menerima Pesan Notifikasi)</option>
                        <option value="Nonaktif">⚪ Nonaktif (Tidak Menerima Notifikasi)</option>
                      </select>
                    </div>
                  )
                }

                // Dropdown Tipe Notifikasi
                if (currentSheet === 'Penerima_Notif' && h === 'Tipe_Notifikasi') {
                  return (
                    <div key={i}>
                      <label className="block font-bold text-gray-700 mb-1">Tipe Pengajuan yang Diterima</label>
                      <select
                        value={(formData[i] || 'semua').toLowerCase()}
                        onChange={(e) => {
                          const next = [...formData]
                          next[i] = e.target.value
                          setFormData(next)
                        }}
                        className="w-full p-2.5 rounded-xl border border-gray-300 bg-white font-bold text-xs text-gray-800 focus:ring-2 focus:ring-[#B55A30]"
                      >
                        <option value="semua">🌐 Semua Pengajuan (PNS & PPPK)</option>
                        <option value="pns">🧑‍💼 Khusus Pengajuan Pegawai PNS</option>
                        <option value="pppk">🤝 Khusus Pengajuan Pegawai PPPK</option>
                      </select>
                    </div>
                  )
                }

                // Input Nomor WhatsApp
                if (currentSheet === 'Penerima_Notif' && h === 'No_WhatsApp') {
                  return (
                    <div key={i}>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block font-bold text-gray-700">{h}</label>
                        <span className="text-[10px] text-gray-400">Format: 08xx atau 628xx</span>
                      </div>
                      <input
                        type="tel"
                        value={formData[i] !== undefined && formData[i] !== null ? formData[i] : ''}
                        onChange={(e) => {
                          const val = e.target.value
                          const next = [...formData]
                          next[i] = val
                          setFormData(next)
                        }}
                        placeholder="Contoh: 081234567890"
                        className="w-full p-2.5 rounded-xl border border-gray-300 bg-white text-xs font-mono focus:ring-2 focus:ring-[#B55A30]"
                      />
                    </div>
                  )
                }

                // Kolom Tgl_KGB_Berikutnya otomatis dihitung
                const isAutoKgb = currentSheet === 'Master_KGB' && h === 'Tgl_KGB_Berikutnya'

                return (
                  <div key={i}>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block font-bold text-gray-700">{h}</label>
                      {isAutoKgb && (
                        <span className="text-[10px] text-[#B55A30] font-bold">Otomatis (+2 Thn DD-MM-YYYY)</span>
                      )}
                      {currentSheet === 'Master_KGB' && h === 'Tgl_KGB_Terakhir' && (
                        <span className="text-[10px] text-gray-400">Format: DD-MM-YYYY</span>
                      )}
                    </div>
                    <input
                      type="text"
                      readOnly={isAutoKgb}
                      value={formData[i] !== undefined && formData[i] !== null ? formData[i] : ''}
                      onChange={(e) => {
                        const val = e.target.value
                        const next = [...formData]
                        next[i] = val
                        // Jika mengedit Tgl_KGB_Terakhir, sinkronkan otomatis Tgl_KGB_Berikutnya
                        if (currentSheet === 'Master_KGB' && h === 'Tgl_KGB_Terakhir') {
                          const nextIdx = headers.indexOf('Tgl_KGB_Berikutnya')
                          if (nextIdx >= 0) {
                            next[nextIdx] = hitungKGBBerikutnya(val) || ''
                          }
                        }
                        setFormData(next)
                      }}
                      placeholder={`Masukkan ${h}...`}
                      className={`w-full p-2.5 rounded-xl border text-xs focus:ring-2 focus:ring-[#B55A30] ${
                        isAutoKgb
                          ? 'bg-gray-100 text-gray-600 font-bold border-gray-200 cursor-not-allowed'
                          : 'bg-white border-gray-300'
                      }`}
                    />
                  </div>
                )
              })}

              <div className="flex gap-2 pt-3 shrink-0">
                <button
                  type="submit"
                  className="flex-1 bg-[#1A3B2B] hover:bg-[#2D5A46] text-white py-3 rounded-xl font-bold text-xs shadow-md transition active:scale-95 cursor-pointer"
                >
                  Simpan Data
                </button>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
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
