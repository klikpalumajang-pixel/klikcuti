import React, { useState, useEffect } from 'react'
import {
  History,
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  RefreshCw,
  FileText,
  Paperclip,
  Eye
} from 'lucide-react'
import { getRiwayatCutiUser, isJenisCutiHariKalender } from '../services/api'
import { formatStrDate } from '../lib/utils'
import LampiranPreviewModal from './LampiranPreviewModal'

export default function RiwayatTab({ user, onNavigate }) {
  const [riwayat, setRiwayat] = useState([])
  const [loading, setLoading] = useState(true)
  const [previewRow, setPreviewRow] = useState(null)

  const loadData = async () => {
    setLoading(true)
    const list = await getRiwayatCutiUser(user?.username)
    setRiwayat(list || [])
    setLoading(false)
  }

  useEffect(() => {
    if (user?.username) {
      loadData()
    }
  }, [user])

  const getStatusBadge = (status) => {
    const s = (status || 'Menunggu').toLowerCase()
    if (s === 'disetujui') {
      return (
        <span className="inline-flex items-center gap-1 bg-green-50 text-green-700 border border-green-200 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">
          <CheckCircle className="w-3 h-3 text-green-600" />
          Disetujui
        </span>
      )
    }
    if (s.includes('tolak') || s.includes('tidak')) {
      return (
        <span className="inline-flex items-center gap-1 bg-red-50 text-red-700 border border-red-200 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">
          <XCircle className="w-3 h-3 text-red-600" />
          Ditolak
        </span>
      )
    }
    if (s.includes('perubahan') || s.includes('tangguh')) {
      return (
        <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">
          <AlertTriangle className="w-3 h-3 text-amber-600" />
          {status}
        </span>
      )
    }
    return (
      <span className="inline-flex items-center gap-1 bg-yellow-50 text-yellow-800 border border-yellow-200 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">
        <Clock className="w-3 h-3 text-yellow-600" />
        Menunggu
      </span>
    )
  }

  return (
    <div className="space-y-4 max-w-3xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 pb-3">
        <div>
          <h2 className="text-base md:text-lg font-black text-gray-800">Riwayat Pengajuan Cuti</h2>
          <p className="text-xs text-gray-500">
            Daftar permohonan cuti pribadi NIP: <strong className="text-[#1A3B2B] font-mono">{user?.username}</strong>
          </p>
        </div>
        <button
          type="button"
          onClick={loadData}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-50 active:scale-95 transition shadow-xs cursor-pointer"
          title="Segarkan Riwayat"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">Segarkan</span>
        </button>
      </div>

      {/* Konten Riwayat */}
      {loading ? (
        <div className="bg-white p-8 rounded-2xl text-center text-xs text-gray-400 border border-gray-100 shadow-xs">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#B55A30] mb-2" />
          Memuat riwayat pengajuan cuti...
        </div>
      ) : riwayat.length === 0 ? (
        <div className="bg-white p-10 rounded-2xl text-center border border-gray-100 shadow-xs space-y-3">
          <div className="w-12 h-12 bg-orange-50 text-[#B55A30] rounded-2xl flex items-center justify-center mx-auto">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-gray-700">Belum Ada Riwayat Cuti</h3>
            <p className="text-xs text-gray-400 mt-1">Anda belum pernah mengajukan permohonan cuti.</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('pengajuan')}
            className="px-4 py-2 bg-[#B55A30] text-white rounded-xl text-xs font-bold shadow-md hover:bg-[#cf6a3b] transition active:scale-95 cursor-pointer"
          >
            Buat Pengajuan Sekarang
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {riwayat.map((row) => (
            <div
              key={row.id}
              className="bg-white p-4 md:p-5 rounded-2xl shadow-xs border border-gray-100 space-y-2.5 hover:shadow-md transition"
            >
              <div className="flex justify-between items-start gap-2">
                <div>
                  <span className="text-xs font-black text-[#1A3B2B] block">
                    Cuti {row.jenis || 'Tahunan'}
                  </span>
                  <span className="text-[10px] text-gray-400">Diajukan: {row.tgl || '-'}</span>
                </div>
                <div>{getStatusBadge(row.statusApproval)}</div>
              </div>

              <div className="text-xs text-gray-700 bg-gray-50/80 p-3 rounded-xl flex justify-between items-center border border-gray-100">
                <div className="flex items-center gap-1.5 font-medium">
                  <Calendar className="w-4 h-4 text-gray-400 shrink-0" />
                  <span>
                    {formatStrDate(row.mulai)} s/d {formatStrDate(row.sampai)}
                  </span>
                </div>
                <span className="font-extrabold text-[#B55A30] bg-orange-50 border border-orange-200/60 px-2.5 py-0.5 rounded-lg">
                  {row.lama} {isJenisCutiHariKalender(row.jenis) ? 'Hari Kalender' : 'Hari Kerja'}
                </span>
              </div>

              {row.lampiran && (
                <div className="pt-0.5">
                  <button
                    type="button"
                    onClick={() => setPreviewRow(row)}
                    className="inline-flex items-center gap-1.5 text-[11px] font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-2.5 py-1 rounded-lg transition cursor-pointer"
                  >
                    <Paperclip className="w-3.5 h-3.5" />
                    <Eye className="w-3.5 h-3.5" />
                    <span>Preview Berkas Lampiran</span>
                  </button>
                </div>
              )}

              {row.catatanApproval && (
                <div className="text-[11px] text-gray-600 bg-amber-50/60 border border-amber-200/60 p-2.5 rounded-xl italic">
                  💬 <strong>Catatan Pimpinan:</strong> {row.catatanApproval}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <LampiranPreviewModal
        isOpen={Boolean(previewRow)}
        onClose={() => setPreviewRow(null)}
        lampiranRaw={previewRow?.lampiran || ''}
        title={previewRow ? `Lampiran Cuti ${previewRow.jenis}` : 'Preview Berkas Lampiran'}
        subtitle={previewRow ? `Diajukan ${previewRow.tgl || '-'}` : ''}
        canEdit={false}
      />
    </div>
  )
}
