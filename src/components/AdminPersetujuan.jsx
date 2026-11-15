import React, { useState, useEffect } from 'react'
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Edit,
  Trash2,
  Paperclip,
  RefreshCw,
  Search,
  Check,
  X,
  FileCheck2
} from 'lucide-react'
import Swal from 'sweetalert2'
import {
  getPersetujuanData,
  ubahStatusCutiPro,
  editPengajuanCuti,
  hapusPengajuanCuti,
  hitungLamaCuti
} from '../services/api'
import { formatStrDate, toInputDate } from '../lib/utils'

export default function AdminPersetujuan({ onNavigateToCetak, user }) {
  if (user && user.role !== 'admin') {
    return (
      <div className="bg-white p-8 rounded-3xl shadow-lg border border-red-200 text-center max-w-lg mx-auto my-12 animate-fade-in">
        <h2 className="text-xl font-black text-red-600 mb-2">Akses Terbatas</h2>
        <p className="text-sm text-gray-600">
          Panel Verifikasi & Persetujuan Cuti hanya dapat diakses oleh Administrator Sistem.
        </p>
      </div>
    )
  }

  const [dataList, setDataList] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('Semua')

  // State Modal Keputusan
  const [selectedRow, setSelectedRow] = useState(null)
  const [modalKeputusan, setModalKeputusan] = useState(false)
  const [statusVal, setStatusVal] = useState('Disetujui')
  const [noSuratVal, setNoSuratVal] = useState('')
  const [tglAksiVal, setTglAksiVal] = useState(toInputDate(new Date()))
  const [tglAtasanVal, setTglAtasanVal] = useState(toInputDate(new Date()))
  const [tglPejabatVal, setTglPejabatVal] = useState(toInputDate(new Date()))
  const [catatanVal, setCatatanVal] = useState('')

  // State Modal Edit
  const [modalEdit, setModalEdit] = useState(false)
  const [editMulai, setEditMulai] = useState('')
  const [editSampai, setEditSampai] = useState('')
  const [editLama, setEditLama] = useState(0)
  const [editAlasan, setEditAlasan] = useState('')

  const loadData = async () => {
    setLoading(true)
    const res = await getPersetujuanData()
    setDataList(res || [])
    setLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [])

  // Buka Modal Keputusan
  const handleOpenKeputusan = (row) => {
    setSelectedRow(row)
    setStatusVal(row.statusApproval === 'Menunggu' ? 'Disetujui' : row.statusApproval)
    setCatatanVal(row.catatanApproval || '')
    setTglAksiVal(toInputDate(new Date()))
    setTglAtasanVal(toInputDate(new Date()))
    setTglPejabatVal(toInputDate(new Date()))

    const romawi = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII']
    const d = new Date()
    const blnRom = romawi[d.getMonth()]
    const thn = d.getFullYear()
    const defaultNo = row.noSurat || `xxxx/KPA.W13-A8/KP5.3/${blnRom}/${thn}`
    setNoSuratVal(defaultNo)

    setModalKeputusan(true)
  }

  const handleSimpanKeputusan = async (e) => {
    e.preventDefault()
    if (!selectedRow) return

    setLoading(true)
    const res = await ubahStatusCutiPro(
      selectedRow.id,
      statusVal,
      tglAksiVal,
      catatanVal,
      tglAtasanVal,
      tglPejabatVal,
      noSuratVal
    )
    setLoading(false)

    if (res.success) {
      setModalKeputusan(false)
      Swal.fire('Berhasil!', res.message, 'success')
      loadData()
    } else {
      Swal.fire('Gagal!', res.message, 'error')
    }
  }

  // Buka Modal Edit
  const handleOpenEdit = (row) => {
    setSelectedRow(row)
    setEditMulai(row.mulai)
    setEditSampai(row.sampai)
    setEditLama(row.lama)
    setEditAlasan(row.alasan || '')
    setModalEdit(true)
  }

  const handleSimpanEdit = async (e) => {
    e.preventDefault()
    if (!selectedRow) return

    setLoading(true)
    const res = await editPengajuanCuti(
      selectedRow.id,
      editMulai,
      editSampai,
      editLama,
      editAlasan
    )
    setLoading(false)

    if (res.success) {
      setModalEdit(false)
      Swal.fire('Berhasil Diperbarui', res.message, 'success')
      loadData()
    } else {
      Swal.fire('Gagal!', res.message, 'error')
    }
  }

  // Konfirmasi Hapus
  const handleHapus = (row) => {
    Swal.fire({
      title: 'Hapus Pengajuan Cuti?',
      text: `Yakin ingin menghapus pengajuan atas nama ${row.nama}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      confirmButtonText: 'Ya, Hapus!',
      cancelButtonText: 'Batal'
    }).then(async (result) => {
      if (result.isConfirmed) {
        setLoading(true)
        const res = await hapusPengajuanCuti(row.id)
        setLoading(false)
        if (res.success) {
          Swal.fire('Terhapus!', res.message, 'success')
          loadData()
        } else {
          Swal.fire('Gagal!', res.message, 'error')
        }
      }
    })
  }

  // Filter Data
  const filteredData = dataList.filter((r) => {
    const cocokNama =
      r.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.nip.toLowerCase().includes(searchTerm.toLowerCase())
    if (filterStatus === 'Semua') return cocokNama
    return cocokNama && (r.statusApproval || '').toLowerCase() === filterStatus.toLowerCase()
  })

  return (
    <div className="space-y-4 max-w-5xl mx-auto animate-fade-in">
      {/* Header & Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-200 pb-3">
        <div>
          <h2 className="text-base md:text-lg font-black text-gray-800">Antrean Persetujuan Cuti</h2>
          <p className="text-xs text-gray-500">Verifikasi, berikan nomor surat, edit, atau hapus pengajuan cuti pegawai</p>
        </div>
        <button
          type="button"
          onClick={loadData}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-50 active:scale-95 transition shadow-xs cursor-pointer w-max"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Segarkan Antrean</span>
        </button>
      </div>

      {/* Bar Pencarian & Filter */}
      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari nama pegawai atau NIP..."
            className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-gray-300 bg-white text-xs focus:ring-2 focus:ring-[#B55A30]"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="p-2 rounded-xl border border-gray-300 bg-white text-xs font-bold text-gray-700 focus:ring-2 focus:ring-[#B55A30]"
        >
          <option value="Semua">Semua Status</option>
          <option value="Menunggu">Menunggu</option>
          <option value="Disetujui">Disetujui</option>
          <option value="Ada Perubahan">Ada Perubahan</option>
          <option value="Ditangguhkan">Ditangguhkan</option>
          <option value="Ditolak">Ditolak</option>
        </select>
      </div>

      {/* Daftar Pengajuan */}
      {loading ? (
        <div className="bg-white p-8 rounded-2xl text-center text-xs text-gray-400 border border-gray-100 shadow-xs">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#B55A30] mb-2" />
          Memuat daftar antrean persetujuan...
        </div>
      ) : filteredData.length === 0 ? (
        <div className="bg-white p-8 rounded-2xl text-center border border-gray-100 text-xs text-gray-400 shadow-xs">
          Tidak ada pengajuan cuti yang sesuai dengan kriteria.
        </div>
      ) : (
        <div className="space-y-3">
          {filteredData.map((row) => (
            <div
              key={row.id}
              className="bg-white p-4 md:p-5 rounded-2xl shadow-xs border border-gray-100 space-y-3 hover:shadow-md transition"
            >
              <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-2">
                <div>
                  <span className="text-[10px] font-mono text-gray-400 block leading-tight">{row.nip}</span>
                  <h4 className="text-sm font-black text-gray-800">{row.nama}</h4>
                  <span className="inline-block mt-0.5 text-xs font-extrabold text-[#B55A30]">
                    Cuti {row.jenis} ({row.lama} Hari Kerja) • Formulir {row.form}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${
                      (row.statusApproval || '').toLowerCase() === 'disetujui'
                        ? 'bg-green-50 text-green-700 border-green-200'
                        : (row.statusApproval || '').toLowerCase().includes('tolak')
                        ? 'bg-red-50 text-red-700 border-red-200'
                        : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}
                  >
                    {row.statusApproval}
                  </span>
                  {row.tglApproval && (
                    <span className="text-[10px] text-gray-400">({row.tglApproval})</span>
                  )}
                </div>
              </div>

              {/* Rincian Tanggal & Alasan */}
              <div className="bg-gray-50/80 p-3 rounded-xl border border-gray-100 text-xs space-y-1">
                <div className="flex flex-wrap justify-between text-gray-700">
                  <span>📅 Pelaksanaan: <strong>{formatStrDate(row.mulai)} s/d {formatStrDate(row.sampai)}</strong></span>
                  {row.noSurat && <span className="font-mono text-[11px] text-blue-700">No. Surat: {row.noSurat}</span>}
                </div>
                {row.alasan && (
                  <p className="text-gray-600 text-[11px]">
                    <strong>Alasan:</strong> {row.alasan}
                  </p>
                )}
                {row.catatanApproval && (
                  <p className="text-amber-800 text-[11px] italic bg-amber-50 p-1.5 rounded border border-amber-200/50">
                    <strong>Catatan:</strong> {row.catatanApproval}
                  </p>
                )}
                {row.lampiran && (
                  <div className="pt-1">
                    <span className="inline-flex items-center gap-1 text-blue-600 font-bold text-[11px]">
                      <Paperclip className="w-3.5 h-3.5" /> Ada Berkas Lampiran
                    </span>
                  </div>
                )}
              </div>

              {/* Tombol Aksi Admin */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleOpenKeputusan(row)}
                  className="bg-[#1A3B2B] hover:bg-[#25523d] active:scale-95 text-white py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-xs cursor-pointer border border-[#143023]"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Keputusan</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleOpenEdit(row)}
                  className="bg-[#B55A30] hover:bg-[#9E4C27] active:scale-95 text-white py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-xs cursor-pointer border border-[#9E4C27]"
                >
                  <Edit className="w-3.5 h-3.5 text-orange-200" />
                  <span>Edit Data</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleHapus(row)}
                  className="bg-[#992B2B] hover:bg-[#802222] active:scale-95 text-white py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-xs cursor-pointer border border-[#802222]"
                >
                  <Trash2 className="w-3.5 h-3.5 text-red-200" />
                  <span>Hapus</span>
                </button>

                {onNavigateToCetak && (
                  <button
                    type="button"
                    onClick={() => onNavigateToCetak(row.id)}
                    className="bg-[#2D5A46] hover:bg-[#234837] active:scale-95 text-white py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-xs cursor-pointer border border-[#1f3f30]"
                  >
                    <FileCheck2 className="w-3.5 h-3.5 text-emerald-200" />
                    <span>Cetak Form</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL KEPUTUSAN APPROVAL */}
      {modalKeputusan && selectedRow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 border border-gray-100 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="text-base font-black text-gray-800">Proses Keputusan Cuti</h3>
              <button
                type="button"
                onClick={() => setModalKeputusan(false)}
                className="p-1 rounded-lg hover:bg-gray-100 text-gray-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-200 text-xs">
              <p className="font-bold text-emerald-950">{selectedRow.nama} ({selectedRow.nip})</p>
              <p className="text-emerald-800">Cuti {selectedRow.jenis} • {selectedRow.lama} Hari Kerja</p>
            </div>

            <form onSubmit={handleSimpanKeputusan} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Status Keputusan *</label>
                <select
                  value={statusVal}
                  onChange={(e) => setStatusVal(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-gray-300 font-bold bg-white text-xs focus:ring-2 focus:ring-[#B55A30]"
                  required
                >
                  <option value="Disetujui">Disetujui</option>
                  <option value="Ada Perubahan">Ada Perubahan</option>
                  <option value="Ditangguhkan">Ditangguhkan</option>
                  <option value="Ditolak">Ditolak</option>
                </select>
              </div>

              {/* Nomor Surat Cuti */}
              <div className="bg-green-50/70 p-3 rounded-xl border border-green-200 space-y-2">
                <label className="block font-bold text-green-900">Nomor Surat Cuti</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const romawi = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII']
                      const d = new Date()
                      setNoSuratVal(`xxxx/KPA.W13-A8/KP5.3/${romawi[d.getMonth()]}/${d.getFullYear()}`)
                    }}
                    className="px-2.5 py-1 bg-white border border-green-300 text-green-800 rounded-lg text-[10px] font-bold"
                  >
                    Format KPA
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const romawi = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII']
                      const d = new Date()
                      setNoSuratVal(`xxxx/SEK.W13-A8/KP5.3/${romawi[d.getMonth()]}/${d.getFullYear()}`)
                    }}
                    className="px-2.5 py-1 bg-white border border-green-300 text-green-800 rounded-lg text-[10px] font-bold"
                  >
                    Format SEK
                  </button>
                </div>
                <input
                  type="text"
                  value={noSuratVal}
                  onChange={(e) => setNoSuratVal(e.target.value)}
                  className="w-full p-2 rounded-lg border border-gray-300 font-mono text-xs bg-white"
                  placeholder="Ketik atau pilih format di atas..."
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Tgl Keputusan</label>
                  <input
                    type="date"
                    value={tglAksiVal}
                    onChange={(e) => setTglAksiVal(e.target.value)}
                    className="w-full p-2 rounded-xl border border-gray-300 text-xs bg-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Tgl Atasan</label>
                  <input
                    type="date"
                    value={tglAtasanVal}
                    onChange={(e) => setTglAtasanVal(e.target.value)}
                    className="w-full p-2 rounded-xl border border-gray-300 text-xs bg-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Tgl Pejabat</label>
                  <input
                    type="date"
                    value={tglPejabatVal}
                    onChange={(e) => setTglPejabatVal(e.target.value)}
                    className="w-full p-2 rounded-xl border border-gray-300 text-xs bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Catatan Tambahan (Opsional)</label>
                <textarea
                  rows={2}
                  value={catatanVal}
                  onChange={(e) => setCatatanVal(e.target.value)}
                  placeholder="Catatan untuk pegawai pemohon..."
                  className="w-full p-2 rounded-xl border border-gray-300 text-xs bg-white"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 bg-[#1A3B2B] hover:bg-[#2D5A46] text-white py-3 rounded-xl font-bold text-xs shadow-md transition active:scale-95 cursor-pointer"
                >
                  Simpan Keputusan & Update Kuota
                </button>
                <button
                  type="button"
                  onClick={() => setModalKeputusan(false)}
                  className="px-4 py-3 rounded-xl border border-gray-300 text-gray-600 font-bold text-xs hover:bg-gray-100 transition cursor-pointer"
                >
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL EDIT DATA PENGAJUAN */}
      {modalEdit && selectedRow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-gray-100">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="text-base font-black text-gray-800">Edit Pengajuan Cuti</h3>
              <button
                type="button"
                onClick={() => setModalEdit(false)}
                className="p-1 rounded-lg hover:bg-gray-100 text-gray-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSimpanEdit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Mulai</label>
                  <input
                    type="date"
                    value={editMulai}
                    onChange={async (e) => {
                      const v = e.target.value
                      setEditMulai(v)
                      if (v && editSampai) {
                        const h = await hitungLamaCuti(v, editSampai)
                        if (h > 0) setEditLama(h)
                      }
                    }}
                    className="w-full p-2 rounded-xl border border-gray-300 text-xs bg-white"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Sampai</label>
                  <input
                    type="date"
                    value={editSampai}
                    onChange={async (e) => {
                      const v = e.target.value
                      setEditSampai(v)
                      if (editMulai && v) {
                        const h = await hitungLamaCuti(editMulai, v)
                        if (h > 0) setEditLama(h)
                      }
                    }}
                    className="w-full p-2 rounded-xl border border-gray-300 text-xs bg-white"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Lama Hari Kerja</label>
                <input
                  type="number"
                  min="0"
                  value={editLama}
                  onChange={(e) => setEditLama(parseInt(e.target.value, 10) || 0)}
                  className="w-full p-2 rounded-xl border border-gray-300 text-xs font-bold bg-white"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Alasan Cuti</label>
                <textarea
                  rows={2}
                  value={editAlasan}
                  onChange={(e) => setEditAlasan(e.target.value)}
                  className="w-full p-2 rounded-xl border border-gray-300 text-xs bg-white"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 bg-[#B55A30] hover:bg-[#9E4C27] text-white py-3 rounded-xl font-bold text-xs shadow-md transition active:scale-95 cursor-pointer"
                >
                  Simpan Perubahan
                </button>
                <button
                  type="button"
                  onClick={() => setModalEdit(false)}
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
