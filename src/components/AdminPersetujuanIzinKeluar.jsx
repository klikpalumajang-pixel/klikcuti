import React, { useState, useEffect, useMemo } from 'react'
import { createPortal } from 'react-dom'
import {
  CheckCircle2,
  XCircle,
  Clock,
  Trash2,
  RefreshCw,
  Search,
  Printer,
  Phone,
  Send,
  X,
  Check,
  Scale,
  Briefcase,
  Calendar,
  Edit
} from 'lucide-react'
import Swal from 'sweetalert2'
import {
  getIzinKeluarList,
  getPejabatKetuaWakil,
  getKontakPenerimaIzinKeluar,
  ubahStatusIzinKeluar,
  editIzinKeluar,
  deleteIzinKeluar
} from '../services/api'
import { toInputDate, getNamaSingkatInstansi } from '../lib/utils'
import CetakIzinKeluar from './CetakIzinKeluar'

const NAMA_HARI_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
function getHariLabel(dateStr) {
  const iso = toInputDate(dateStr)
  if (!iso) return ''
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return ''
  return NAMA_HARI_ID[new Date(y, m - 1, d).getDay()] || ''
}

export default function AdminPersetujuanIzinKeluar({ user, appSettings }) {
  const isUnauthorized = Boolean(user && user.role !== 'admin')
  const shortInstansi = getNamaSingkatInstansi(appSettings?.namaInstansi)

  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterKategori, setFilterKategori] = useState('Semua')
  const [filterStatus, setFilterStatus] = useState('Semua')
  const [printItem, setPrintItem] = useState(null)

  // Modal Persetujuan
  const [selectedRow, setSelectedRow] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [statusVal, setStatusVal] = useState('Disetujui')
  const [tglApprovalVal, setTglApprovalVal] = useState(toInputDate(new Date()))
  const [namaPejabatVal, setNamaPejabatVal] = useState('')
  const [jabatanPejabatVal, setJabatanPejabatVal] = useState('')
  const [nipPejabatVal, setNipPejabatVal] = useState('')
  const [catatanVal, setCatatanVal] = useState('')
  const [noHpVal, setNoHpVal] = useState('')
  const [kirimWaVal, setKirimWaVal] = useState(true)
  const [penerimaPersetujuanPreview, setPenerimaPersetujuanPreview] = useState([])
  const [saving, setSaving] = useState(false)

  // Modal Edit Data
  const [listKetuaWakil, setListKetuaWakil] = useState([])
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [editRow, setEditRow] = useState(null)
  const [editTanggal, setEditTanggal] = useState('')
  const [editJamKeluar, setEditJamKeluar] = useState('10:00')
  const [editJamKembali, setEditJamKembali] = useState('12:00')
  const [editKeperluan, setEditKeperluan] = useState('')
  const [editNamaPejabat, setEditNamaPejabat] = useState('')
  const [editJabatanPejabat, setEditJabatanPejabat] = useState('')
  const [editNipPejabat, setEditNipPejabat] = useState('')
  const [editNoHp, setEditNoHp] = useState('')
  const [savingEdit, setSavingEdit] = useState(false)

  const loadData = async () => {
    setLoading(true)
    const [res, kwList] = await Promise.all([
      getIzinKeluarList(''),
      getPejabatKetuaWakil()
    ])
    setList(res?.items || [])
    setListKetuaWakil(kwList || [])
    setLoading(false)
  }

  useEffect(() => {
    if (isUnauthorized) return
    loadData()
  }, [isUnauthorized])

  const handleOpenModal = (row) => {
    setSelectedRow(row)
    setStatusVal(row.statusApproval === 'Ditolak' ? 'Ditolak' : 'Disetujui')
    setTglApprovalVal(row.tglApproval || toInputDate(new Date()))
    setNamaPejabatVal(row.namaPejabat || '')
    setJabatanPejabatVal(row.jabatanPejabat || '')
    setNipPejabatVal(row.nipPejabat || '')
    setCatatanVal(row.catatanApproval || '')
    setNoHpVal(row.noHp || '')
    setKirimWaVal(true)
    setPenerimaPersetujuanPreview([])
    getKontakPenerimaIzinKeluar(row.kategori || 'Hakim', 'persetujuan')
      .then((res) => setPenerimaPersetujuanPreview(res?.contacts || []))
      .catch(() => setPenerimaPersetujuanPreview([]))
    setModalOpen(true)
  }

  const handleOpenEdit = (row) => {
    setEditRow(row)
    setEditTanggal(toInputDate(row.tanggalIzin))
    setEditJamKeluar(row.jamKeluar || '10:00')
    setEditJamKembali(row.jamKembali || '12:00')
    setEditKeperluan(row.keperluan || '')
    setEditNamaPejabat(row.namaPejabat || '')
    setEditJabatanPejabat(row.jabatanPejabat || '')
    setEditNipPejabat(row.nipPejabat || '')
    setEditNoHp(row.noHp || '')
    setEditModalOpen(true)
  }

  const handleSelectEditPejabat = (selectedNama) => {
    setEditNamaPejabat(selectedNama)
    const found = (listKetuaWakil || []).find((o) => o.nama === selectedNama)
    if (found) {
      setEditJabatanPejabat(found.jabatan || '')
      setEditNipPejabat(found.nip || '')
    }
  }

  const handleSimpanEdit = async (e) => {
    e.preventDefault()
    if (!editRow) return

    setSavingEdit(true)
    const res = await editIzinKeluar(editRow.id_izin, {
      tanggalIzin: editTanggal,
      jamKeluar: editJamKeluar,
      jamKembali: editJamKembali,
      keperluan: editKeperluan,
      namaPejabat: editNamaPejabat,
      jabatanPejabat: editJabatanPejabat,
      nipPejabat: editNipPejabat,
      noHp: editNoHp
    })
    setSavingEdit(false)

    if (res.success) {
      setEditModalOpen(false)
      await loadData()
      Swal.fire({
        title: 'Berhasil Diperbarui!',
        text: res.message,
        icon: 'success',
        confirmButtonColor: '#1A3B2B',
        timer: 1800
      })
    } else {
      Swal.fire('Gagal Memperbarui', res.message || 'Periksa kembali isian data.', 'error')
    }
  }

  const handleSimpanKeputusan = async (e) => {
    e.preventDefault()
    if (!selectedRow) return

    setSaving(true)
    const res = await ubahStatusIzinKeluar(selectedRow.id_izin, {
      status: statusVal,
      tglApproval: tglApprovalVal,
      catatan: catatanVal,
      namaPejabat: namaPejabatVal,
      jabatanPejabat: jabatanPejabatVal,
      nipPejabat: nipPejabatVal,
      manualPhone: noHpVal,
      kirimWa: kirimWaVal
    })
    setSaving(false)

    if (res.success) {
      setModalOpen(false)
      await loadData()

      const canPrintNow = statusVal === 'Disetujui' && res.item
      const penerimaTambahan = Array.isArray(res.penerimaPersetujuan) ? res.penerimaPersetujuan : []
      Swal.fire({
        title: `Permohonan ${statusVal}!`,
        html: `<div class="text-xs text-gray-600 space-y-1.5">
          <p>Izin Keluar <strong>${selectedRow.kategori}</strong> atas nama <strong>${selectedRow.nama}</strong> telah <strong>${statusVal}</strong>.</p>
          ${
            kirimWaVal
              ? res.fonnteSuccess
                ? '<p class="text-emerald-700 font-bold">Notifikasi WhatsApp otomatis terkirim ke pemohon via Fonnte.</p>'
                : `<p class="text-amber-700">Fonnte tidak mengirim otomatis ke pemohon (${res.fonnteReason || 'perangkat belum terhubung'}). Anda dapat mengirim lewat tombol WhatsApp manual.</p>`
              : ''
          }
          ${
            penerimaTambahan.length > 0
              ? `<p class="text-teal-700 font-semibold">Pemberitahuan otomatis diproses ke ${penerimaTambahan.length} penerima notifikasi Izin Keluar terdaftar.</p>`
              : ''
          }
        </div>`,
        icon: 'success',
        showDenyButton: Boolean(canPrintNow),
        denyButtonText: 'Cetak Formulir (A4)',
        denyButtonColor: '#1A3B2B',
        showCancelButton: Boolean(kirimWaVal && !res.fonnteSuccess && res.waUrl),
        cancelButtonText: 'Kirim WA Manual',
        confirmButtonText: 'Tutup',
        confirmButtonColor: '#B55A30'
      }).then((result) => {
        if (result.isDenied && canPrintNow) {
          setPrintItem(res.item)
        } else if (result.dismiss === Swal.DismissReason.cancel && res.waUrl) {
          window.open(res.waUrl, '_blank')
        }
      })
    } else {
      Swal.fire('Gagal', res.message || 'Gagal memperbarui status izin keluar.', 'error')
    }
  }

  const handleHapus = (row) => {
    Swal.fire({
      title: 'Hapus Pengajuan Izin Keluar?',
      text: `Yakin menghapus permohonan ${row.kategori} atas nama ${row.nama}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      confirmButtonText: 'Ya, Hapus',
      cancelButtonText: 'Batal'
    }).then(async (r) => {
      if (r.isConfirmed) {
        const res = await deleteIzinKeluar(row.id_izin)
        if (res.success) {
          await loadData()
          Swal.fire({ title: 'Terhapus', text: res.message, icon: 'success', timer: 1500, showConfirmButton: false })
        } else {
          Swal.fire('Gagal', res.message || 'Tidak dapat menghapus data.', 'error')
        }
      }
    })
  }

  const counts = useMemo(() => {
    let menunggu = 0
    let disetujui = 0
    let ditolak = 0
    for (const r of list) {
      const s = (r.statusApproval || 'Menunggu').toLowerCase()
      if (s === 'disetujui') disetujui++
      else if (s.includes('tolak')) ditolak++
      else menunggu++
    }
    return { menunggu, disetujui, ditolak }
  }, [list])

  const filteredList = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    return list
      .filter((r) => {
        if (filterKategori !== 'Semua' && r.kategori !== filterKategori) return false
        if (filterStatus !== 'Semua' && (r.statusApproval || 'Menunggu').toLowerCase() !== filterStatus.toLowerCase()) {
          return false
        }
        if (!q) return true
        return (
          String(r.nama || '').toLowerCase().includes(q) ||
          String(r.nip || '').toLowerCase().includes(q) ||
          String(r.keperluan || '').toLowerCase().includes(q)
        )
      })
      .sort((a, b) => {
        const aPending = (a.statusApproval || 'Menunggu').toLowerCase() === 'menunggu' ? 0 : 1
        const bPending = (b.statusApproval || 'Menunggu').toLowerCase() === 'menunggu' ? 0 : 1
        return aPending - bPending
      })
  }, [list, filterKategori, filterStatus, searchTerm])

  if (isUnauthorized) return null

  if (printItem) {
    return (
      <CetakIzinKeluar
        dataIzin={printItem}
        appSettings={appSettings}
        onBack={() => setPrintItem(null)}
      />
    )
  }

  return (
    <div className="space-y-4">
      {/* Header & Ringkasan */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-200 pb-3">
        <div>
          <h3 className="text-base md:text-lg font-black text-gray-800">
            Persetujuan Izin Keluar Kantor (Hakim & ASN)
          </h3>
          <p className="text-xs text-gray-500">
            Verifikasi permohonan izin keluar Hakim (PERMA 7/2016) dan ASN, lalu kirim notifikasi WhatsApp otomatis
          </p>
        </div>
        <button
          type="button"
          onClick={loadData}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-50 active:scale-95 transition shadow-xs cursor-pointer w-max"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Segarkan</span>
        </button>
      </div>

      {/* Ringkasan Status */}
      <div className="grid grid-cols-3 gap-2.5 text-center">
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3">
          <span className="text-[10px] font-black uppercase text-amber-800 block">Menunggu Approval</span>
          <span className="text-xl font-black text-amber-950">{counts.menunggu}</span>
        </div>
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3">
          <span className="text-[10px] font-black uppercase text-emerald-800 block">Disetujui (Siap Cetak)</span>
          <span className="text-xl font-black text-emerald-950">{counts.disetujui}</span>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-2xl p-3">
          <span className="text-[10px] font-black uppercase text-red-800 block">Ditolak</span>
          <span className="text-xl font-black text-red-950">{counts.ditolak}</span>
        </div>
      </div>

      {/* Pencarian & Filter */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari nama Hakim/ASN, NIP, atau keperluan..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-300 bg-white text-xs focus:ring-2 focus:ring-[#B55A30]"
          />
        </div>
        <select
          value={filterKategori}
          onChange={(e) => setFilterKategori(e.target.value)}
          className="p-2 rounded-xl border border-gray-300 bg-white text-xs font-bold text-gray-700"
        >
          <option value="Semua">Semua Kategori</option>
          <option value="Hakim">Hakim</option>
          <option value="ASN">ASN</option>
        </select>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="p-2 rounded-xl border border-gray-300 bg-white text-xs font-bold text-gray-700"
        >
          <option value="Semua">Semua Status</option>
          <option value="Menunggu">Menunggu</option>
          <option value="Disetujui">Disetujui</option>
          <option value="Ditolak">Ditolak</option>
        </select>
      </div>

      {/* Daftar Antrean Izin Keluar */}
      {loading ? (
        <div className="bg-white p-8 rounded-2xl text-center text-xs text-gray-400 border border-gray-100">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#B55A30] mb-2" />
          Memuat antrean izin keluar...
        </div>
      ) : filteredList.length === 0 ? (
        <div className="bg-white p-8 rounded-2xl text-center border border-gray-100 text-xs text-gray-400">
          Tidak ada permohonan izin keluar yang sesuai filter.
        </div>
      ) : (
        <div className="space-y-3">
          {filteredList.map((row) => {
            const isApproved = (row.statusApproval || '').toLowerCase() === 'disetujui'
            const isRejected = (row.statusApproval || '').toLowerCase().includes('tolak')
            return (
              <div
                key={row.id_izin}
                className="bg-white p-4 md:p-5 rounded-2xl shadow-xs border border-gray-100 space-y-3 hover:shadow-md transition"
              >
                <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-0.5">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                          row.kategori === 'Hakim'
                            ? 'bg-amber-100 text-amber-900 border border-amber-300'
                            : 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                        }`}
                      >
                        {row.kategori === 'Hakim' ? <Scale className="w-2.5 h-2.5" /> : <Briefcase className="w-2.5 h-2.5" />}
                        <span>{row.kategori}</span>
                      </span>
                      <span className="text-[10px] font-mono text-gray-400">{row.nip}</span>
                      {row.noHp && row.noHp !== '-' && (
                        <a
                          href={`https://wa.me/${row.noHp.replace(/\D/g, '').replace(/^0/, '62')}?text=${encodeURIComponent(
                            `Halo Bapak/Ibu ${row.nama}, informasi dari Kepegawaian ${shortInstansi} terkait permohonan Izin Keluar ${row.kategori} Anda.`
                          )}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 hover:bg-emerald-100"
                        >
                          <Phone className="w-2.5 h-2.5" />
                          <span>{row.noHp}</span>
                        </a>
                      )}
                    </div>
                    <h4 className="text-sm font-black text-gray-800">{row.nama}</h4>
                    <p className="text-[11px] text-gray-500">
                      {row.jabatan} • {row.unit}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${
                        isApproved
                          ? 'bg-green-50 text-green-700 border-green-200'
                          : isRejected
                          ? 'bg-red-50 text-red-700 border-red-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}
                    >
                      {isApproved ? (
                        <CheckCircle2 className="w-3 h-3" />
                      ) : isRejected ? (
                        <XCircle className="w-3 h-3" />
                      ) : (
                        <Clock className="w-3 h-3" />
                      )}
                      <span>{row.statusApproval || 'Menunggu'}</span>
                    </span>
                    {row.tglApprovalDisplay && (
                      <span className="text-[10px] text-gray-400">({row.tglApprovalDisplay})</span>
                    )}
                  </div>
                </div>

                <div className="bg-gray-50/80 p-3 rounded-xl border border-gray-100 text-xs space-y-1">
                  <div className="flex flex-wrap justify-between gap-2 text-gray-700">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#B55A30]" />
                      <strong>{row.tanggalDisplay}</strong>
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-extrabold text-[#1A3B2B]">
                      <Clock className="w-3.5 h-3.5" />
                      Pukul {row.jamKeluar} s.d. {row.jamKembali} WIB
                    </span>
                  </div>
                  <p className="text-gray-700">
                    <strong>Untuk Keperluan:</strong> {row.keperluan}
                  </p>
                  <p className="text-[11px] text-gray-500">
                    Pejabat Pemberi Izin: <strong className="text-gray-700">{row.namaPejabat}</strong> ({row.jabatanPejabat})
                  </p>
                  {row.catatanApproval && (
                    <p className="text-[11px] text-amber-900 bg-amber-50 border border-amber-200/60 px-2 py-1 rounded-lg italic">
                      Catatan: {row.catatanApproval}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => handleOpenModal(row)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#B55A30] hover:bg-[#9E4C27] text-white text-xs font-extrabold shadow-xs transition active:scale-95 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Proses Persetujuan</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenEdit(row)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-extrabold border border-amber-300 transition active:scale-95 cursor-pointer"
                  >
                    <Edit className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>

                  {isApproved && (
                    <button
                      type="button"
                      onClick={() => setPrintItem(row)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1A3B2B] hover:bg-[#2D5A46] text-white text-xs font-extrabold shadow-xs transition active:scale-95 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5 text-orange-200" />
                      <span>Cetak Formulir (A4)</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleHapus(row)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold border border-red-200 transition cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* MODAL APPROVAL IZIN KELUAR */}
      {modalOpen &&
        selectedRow &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fade-in"
            onClick={(e) => {
              if (e.target === e.currentTarget) setModalOpen(false)
            }}
          >
            <div
              className="bg-white rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl border border-gray-100 max-h-[90vh] overflow-y-auto space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center border-b pb-3">
                <div>
                  <h3 className="text-base font-black text-[#1A3B2B]">
                    Approval Izin Keluar ({selectedRow.kategori})
                  </h3>
                  <p className="text-[11px] text-gray-500">
                    {selectedRow.nama} • NIP. {selectedRow.nip}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="p-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSimpanKeputusan} className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setStatusVal('Disetujui')}
                    className={`py-2.5 px-3 rounded-xl font-black border flex items-center justify-center gap-1.5 cursor-pointer transition ${
                      statusVal === 'Disetujui'
                        ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm'
                        : 'bg-gray-50 text-gray-700 border-gray-200'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Disetujui</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatusVal('Ditolak')}
                    className={`py-2.5 px-3 rounded-xl font-black border flex items-center justify-center gap-1.5 cursor-pointer transition ${
                      statusVal === 'Ditolak'
                        ? 'bg-red-600 text-white border-red-700 shadow-sm'
                        : 'bg-gray-50 text-gray-700 border-gray-200'
                    }`}
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Ditolak</span>
                  </button>
                </div>

                <div>
                  <label className="block font-bold text-gray-700 mb-1">
                    Tanggal Persetujuan / Tanda Tangan Surat *
                  </label>
                  <input
                    type="date"
                    value={tglApprovalVal}
                    onChange={(e) => setTglApprovalVal(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-gray-300 font-bold"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Pejabat Pemberi Izin</label>
                    <input
                      type="text"
                      value={namaPejabatVal}
                      onChange={(e) => setNamaPejabatVal(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-gray-300 font-semibold"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Jabatan Pejabat</label>
                    <input
                      type="text"
                      value={jabatanPejabatVal}
                      onChange={(e) => setJabatanPejabatVal(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-gray-300"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-gray-700 mb-1">Catatan Persetujuan</label>
                  <textarea
                    rows={2}
                    value={catatanVal}
                    onChange={(e) => setCatatanVal(e.target.value)}
                    placeholder="Contoh: Disetujui, harap kembali tepat waktu..."
                    className="w-full p-2.5 rounded-xl border border-gray-300"
                  />
                </div>

                <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3 space-y-2">
                  <label className="flex items-start gap-2 font-bold text-emerald-950 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={kirimWaVal}
                      onChange={(e) => setKirimWaVal(e.target.checked)}
                      className="mt-0.5 rounded border-emerald-400 text-emerald-600"
                    />
                    <span className="flex-1 text-xs">
                      <span className="block">Kirim Notifikasi WhatsApp Otomatis (Fonnte)</span>
                      <span className="block text-[11px] font-normal text-emerald-800 mt-0.5">
                        Pemohon (<strong>{selectedRow.nama}</strong>) akan menerima pesan keputusan ({statusVal}).
                      </span>
                      {statusVal === 'Disetujui' && (
                        <span className="block text-[11px] font-semibold text-teal-800 mt-0.5 leading-tight">
                          {penerimaPersetujuanPreview.length > 0
                            ? `Penerima Notifikasi Persetujuan Izin Keluar: ${penerimaPersetujuanPreview
                                .map((p) => `${p.jabatan || p.nama} (${p.noHp})`)
                                .join(' & ')}`
                            : 'Penerima Notifikasi Persetujuan Izin Keluar: Belum diatur untuk kategori ini di Pengaturan WA.'}
                        </span>
                      )}
                    </span>
                  </label>
                  {kirimWaVal && (
                    <input
                      type="tel"
                      value={noHpVal}
                      onChange={(e) => setNoHpVal(e.target.value)}
                      placeholder="No. WhatsApp Pemohon (08...)"
                      className="w-full p-2 rounded-lg border border-emerald-300 bg-white text-xs font-mono"
                    />
                  )}
                </div>

                <div className="flex gap-2 pt-2 items-stretch">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-[#1A3B2B] hover:bg-[#2D5A46] text-white font-bold shadow-md flex flex-col items-center justify-center gap-0.5 text-center cursor-pointer"
                  >
                    {saving ? (
                      <span className="flex items-center gap-1.5">
                        <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-300" />
                        <span>Menyimpan &amp; Mengirim WA...</span>
                      </span>
                    ) : kirimWaVal ? (
                      <>
                        <span className="flex items-center gap-1.5">
                          <Send className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                          <span>Simpan Keputusan &amp; Kirim Notifikasi WA</span>
                        </span>
                        <span className="text-[10px] font-normal text-green-200 leading-tight">
                          {statusVal === 'Disetujui' && penerimaPersetujuanPreview.length > 0
                            ? `Otomatis ke Pemohon & ${penerimaPersetujuanPreview.map((p) => `${p.jabatan || p.nama} (${p.noHp})`).join(' & ')}`
                            : `Otomatis ke Pemohon (${selectedRow.nama})`}
                        </span>
                      </>
                    ) : (
                      <span>Simpan Keputusan (Tanpa Notifikasi WA)</span>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}

      {/* MODAL EDIT DATA IZIN KELUAR */}
      {editModalOpen &&
        editRow &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fade-in"
            onClick={(e) => {
              if (e.target === e.currentTarget) setEditModalOpen(false)
            }}
          >
            <div
              className="bg-white rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl border border-gray-100 max-h-[90vh] overflow-y-auto space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center border-b pb-3">
                <div>
                  <h3 className="text-base font-black text-[#1A3B2B]">
                    Edit Data Izin Keluar ({editRow.kategori})
                  </h3>
                  <p className="text-[11px] text-gray-500">
                    {editRow.nama} • NIP. {editRow.nip}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="p-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSimpanEdit} className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">
                    Pejabat Pemberi Izin (Ketua / Wakil Ketua) *
                  </label>
                  <select
                    value={editNamaPejabat}
                    onChange={(e) => handleSelectEditPejabat(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-gray-300 font-bold bg-white"
                    required
                  >
                    <option value="">-- Pilih Ketua atau Wakil Ketua --</option>
                    {listKetuaWakil.map((o) => (
                      <option key={`${o.nip}-${o.nama}`} value={o.nama}>
                        {o.nama}
                      </option>
                    ))}
                    {editNamaPejabat && !listKetuaWakil.some((o) => o.nama === editNamaPejabat) && (
                      <option value={editNamaPejabat}>{editNamaPejabat}</option>
                    )}
                  </select>
                </div>

                <div className={`grid grid-cols-1 ${editRow.kategori === 'ASN' ? 'sm:grid-cols-2' : ''} gap-2.5`}>
                  <div>
                    <label className="block font-bold text-gray-500 mb-1">Jabatan Pejabat</label>
                    <input
                      type="text"
                      value={editJabatanPejabat}
                      onChange={(e) => setEditJabatanPejabat(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-gray-200 bg-gray-50 font-semibold"
                      required
                    />
                  </div>
                  {editRow.kategori === 'ASN' && (
                    <div>
                      <label className="block font-bold text-gray-500 mb-1">NIP Pejabat</label>
                      <input
                        type="text"
                        value={editNipPejabat}
                        onChange={(e) => setEditNipPejabat(e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-gray-200 bg-gray-50 font-mono"
                      />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Hari</label>
                    <input
                      type="text"
                      value={getHariLabel(editTanggal) || '-'}
                      readOnly
                      className="w-full p-2.5 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-950 font-black"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Tanggal Izin *</label>
                    <input
                      type="date"
                      value={editTanggal}
                      onChange={(e) => setEditTanggal(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-gray-300 font-bold"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Pukul Keluar *</label>
                    <input
                      type="time"
                      value={editJamKeluar}
                      onChange={(e) => setEditJamKeluar(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-gray-300 font-bold"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">s.d. Pukul Kembali *</label>
                    <input
                      type="time"
                      value={editJamKembali}
                      onChange={(e) => setEditJamKembali(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-gray-300 font-bold"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-gray-700 mb-1">Untuk Keperluan *</label>
                  <textarea
                    rows={3}
                    value={editKeperluan}
                    onChange={(e) => setEditKeperluan(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-gray-300"
                    required
                  />
                </div>

                {editRow.kategori === 'ASN' && (
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Nomor WhatsApp Pemohon</label>
                    <input
                      type="tel"
                      value={editNoHp}
                      onChange={(e) => setEditNoHp(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-gray-300 font-mono"
                    />
                  </div>
                )}

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditModalOpen(false)}
                    className="flex-1 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={savingEdit}
                    className="flex-1 py-2.5 rounded-xl bg-[#B55A30] hover:bg-[#9E4C27] text-white font-black shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{savingEdit ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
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
