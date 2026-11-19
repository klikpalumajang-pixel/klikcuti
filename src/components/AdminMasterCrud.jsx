import React, { useState, useEffect } from 'react'
import {
  Database,
  Plus,
  Edit,
  Trash2,
  RefreshCw,
  Search,
  X,
  ExternalLink,
  Table as TableIcon
} from 'lucide-react'
import Swal from 'sweetalert2'
import { getCrudData, saveCrudData, deleteCrudData, hitungKGBBerikutnya } from '../services/api'
import { formatStrDate } from '../lib/utils'

export default function AdminMasterCrud({ initialSheet = 'Users', user, onDataChange }) {
  if (user && user.role !== 'admin') {
    return (
      <div className="bg-white p-8 rounded-3xl shadow-lg border border-red-200 text-center max-w-lg mx-auto my-12 animate-fade-in">
        <h2 className="text-xl font-black text-red-600 mb-2">Akses Terbatas</h2>
        <p className="text-sm text-gray-600">
          Kelola 9 Master Data hanya dapat diakses oleh Administrator Sistem.
        </p>
      </div>
    )
  }

  const [currentSheet, setCurrentSheet] = useState(initialSheet)
  const [headers, setHeaders] = useState([])
  const [dataList, setDataList] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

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
      setFormData(new Array(headers.length).fill(''))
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

    Swal.fire({
      title: 'Hapus Baris Data?',
      text: 'Data yang dihapus tidak dapat dikembalikan.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      confirmButtonText: 'Ya, Hapus!',
      cancelButtonText: 'Batal'
    }).then(async (result) => {
      if (result.isConfirmed) {
        setLoading(true)
        const res = await deleteCrudData(currentSheet, origIndex)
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
            className="p-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 active:scale-95 transition"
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
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 border border-gray-100 max-h-[85vh] flex flex-col">
            <div className="flex justify-between items-center border-b pb-3 shrink-0">
              <h3 className="text-base font-black text-gray-800">
                {editIndex >= 0 ? `Edit Baris Data (${currentSheet})` : `Tambah Data Baru (${currentSheet})`}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg hover:bg-gray-100 text-gray-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="flex-1 overflow-y-auto custom-scrollbar space-y-3 pr-1 text-xs">
              {headers.slice(0, editableColCount).map((h, i) => {
                // Sembunyikan kolom status terhitung pada Master_KGB
                if (currentSheet === 'Master_KGB' && h === 'Status_KGB') return null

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
        </div>
      )}
    </div>
  )
}
