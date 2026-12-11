import React, { useState, useEffect, useMemo } from 'react'
import { createPortal } from 'react-dom'
import {
  X,
  Paperclip,
  Download,
  ExternalLink,
  UploadCloud,
  FileText,
  Image as ImageIcon,
  AlertTriangle,
  Link2,
  Check,
  RefreshCw,
  Trash2
} from 'lucide-react'
import Swal from 'sweetalert2'
import { parseLampiranFile } from '../lib/utils'

export default function LampiranPreviewModal({
  isOpen,
  onClose,
  lampiranRaw,
  title = 'Preview Berkas Lampiran',
  subtitle = '',
  canEdit = false,
  onSaveLampiran = null
}) {
  const parsed = useMemo(() => parseLampiranFile(lampiranRaw), [lampiranRaw])
  const [objectUrl, setObjectUrl] = useState('')
  const [showUploadBox, setShowUploadBox] = useState(false)
  const [uploadMode, setUploadMode] = useState('file') // 'file' | 'url'
  const [fileBase64, setFileBase64] = useState('')
  const [fileName, setFileName] = useState('')
  const [fileMime, setFileMime] = useState('')
  const [urlInput, setUrlInput] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    setShowUploadBox(parsed.kind === 'legacy_placeholder' || !parsed.hasAttachment)
    setUploadMode('file')
    setFileBase64('')
    setFileName('')
    setFileMime('')
    setUrlInput(parsed.externalUrl || '')
  }, [isOpen, parsed.kind, parsed.hasAttachment, parsed.externalUrl])

  // Konversi data URL (PDF / gambar besar) ke Blob Object URL agar iframe & tab baru bekerja mulus di semua browser
  useEffect(() => {
    if (!isOpen || parsed.kind !== 'data_url' || !parsed.previewUrl) {
      setObjectUrl('')
      return
    }
    let active = true
    let createdUrl = ''
    fetch(parsed.previewUrl)
      .then((res) => res.blob())
      .then((blob) => {
        if (!active) return
        createdUrl = URL.createObjectURL(blob)
        setObjectUrl(createdUrl)
      })
      .catch(() => {
        if (active) setObjectUrl('')
      })
    return () => {
      active = false
      if (createdUrl) {
        try {
          URL.revokeObjectURL(createdUrl)
        } catch {}
      }
    }
  }, [isOpen, parsed.kind, parsed.previewUrl])

  useEffect(() => {
    if (!isOpen) return
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose && onClose()
    }
    window.addEventListener('keydown', handleEsc)
    return () => window.removeEventListener('keydown', handleEsc)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const activePreviewUrl =
    parsed.kind === 'data_url'
      ? (objectUrl || parsed.previewUrl)
      : parsed.previewUrl

  const activeDownloadUrl =
    parsed.kind === 'data_url'
      ? (objectUrl || parsed.downloadUrl)
      : (parsed.downloadUrl || parsed.externalUrl)

  const handleSelectNewFile = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png', 'image/webp']
    const ext = (file.name.split('.').pop() || '').toLowerCase()
    const allowedExts = ['pdf', 'jpg', 'jpeg', 'png', 'webp']
    if (!allowedTypes.includes(file.type) && !allowedExts.includes(ext)) {
      Swal.fire('Format Tidak Didukung', 'Lampiran hanya boleh berupa PDF atau gambar (JPG, PNG, WEBP).', 'warning')
      e.target.value = ''
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      Swal.fire('Ukuran Terlalu Besar', 'Maksimal ukuran lampiran adalah 2MB.', 'warning')
      e.target.value = ''
      return
    }
    const reader = new FileReader()
    reader.onload = (ev) => {
      setFileBase64(String(ev.target?.result || ''))
      setFileName(file.name)
      setFileMime(file.type || (ext === 'pdf' ? 'application/pdf' : 'image/jpeg'))
    }
    reader.readAsDataURL(file)
  }

  const handleSubmitSave = async (e) => {
    e.preventDefault()
    if (!onSaveLampiran) return
    if (uploadMode === 'file' && !fileBase64) {
      return Swal.fire('Perhatian', 'Pilih berkas PDF atau gambar terlebih dahulu.', 'warning')
    }
    if (uploadMode === 'url' && !/^https?:\/\//i.test(urlInput.trim())) {
      return Swal.fire('Perhatian', 'Masukkan URL tautan yang valid (diawali http:// atau https://).', 'warning')
    }
    setSaving(true)
    const res = await onSaveLampiran(
      uploadMode === 'url'
        ? { externalUrl: urlInput.trim() }
        : { fileName, fileBase64, fileMime }
    )
    setSaving(false)
    if (res?.success) {
      setShowUploadBox(false)
      Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'success',
        title: res.message || 'Berkas lampiran berhasil diperbarui',
        showConfirmButton: false,
        timer: 1800
      })
    } else {
      Swal.fire('Gagal', res?.message || 'Gagal menyimpan berkas lampiran.', 'error')
    }
  }

  const handleRemove = async () => {
    if (!onSaveLampiran) return
    const ok = await Swal.fire({
      title: 'Hapus Berkas Lampiran?',
      text: 'Lampiran pada pengajuan ini akan dikosongkan.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#992B2B',
      confirmButtonText: 'Ya, Hapus',
      cancelButtonText: 'Batal'
    })
    if (!ok.isConfirmed) return
    setSaving(true)
    const res = await onSaveLampiran({ remove: true })
    setSaving(false)
    if (res?.success) {
      onClose && onClose()
    } else {
      Swal.fire('Gagal', res?.message || 'Gagal menghapus lampiran.', 'error')
    }
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 backdrop-blur-xs p-3 sm:p-4 animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose && onClose()
      }}
    >
      <div
        className="bg-white rounded-3xl max-w-4xl w-full shadow-2xl border border-gray-200 flex flex-col max-h-[92vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between gap-3 bg-gradient-to-r from-[#1A3B2B] to-[#28543e] text-white shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              {parsed.isImage ? (
                <ImageIcon className="w-4 h-4 text-orange-200" />
              ) : parsed.isPdf ? (
                <FileText className="w-4 h-4 text-orange-200" />
              ) : (
                <Paperclip className="w-4 h-4 text-orange-200" />
              )}
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-black truncate">{title}</h3>
              <p className="text-[11px] text-green-100 truncate">
                {subtitle || parsed.name || 'Pratinjau Berkas Lampiran'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer shrink-0"
            title="Tutup Preview"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Preview */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 bg-gray-50 space-y-4 custom-scrollbar">
          {parsed.kind === 'legacy_placeholder' && (
            <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 space-y-2 text-xs text-amber-950">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="font-extrabold">
                    Berkas Lampiran Lama Belum Tersimpan Isinya ({parsed.label})
                  </div>
                  <p className="text-[11px] leading-relaxed text-amber-900">
                    Pengajuan ini dibuat sebelum pembaruan penyimpanan berkas diaktifkan sehingga sistem hanya mencatat
                    penanda lampiran. {canEdit ? 'Anda dapat melengkapi/mengunggah ulang berkas PDF, foto, atau tautan Google Drive di bawah ini agar dapat langsung dipreview.' : 'Silakan hubungi Admin Kepegawaian untuk melengkapi unggahan berkas pada data ini.'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {parsed.hasAttachment && parsed.kind !== 'legacy_placeholder' && (
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-xs">
              {parsed.isImage ? (
                <div className="p-4 bg-stone-900/5 flex items-center justify-center min-h-[260px]">
                  <img
                    src={activePreviewUrl}
                    alt={parsed.name || 'Lampiran'}
                    className="max-h-[65vh] w-auto object-contain rounded-xl shadow-md bg-white"
                  />
                </div>
              ) : (
                <div className="space-y-0">
                  {parsed.isGoogleDrive && (
                    <div className="px-4 py-2 bg-blue-50 border-b border-blue-200 text-[11px] text-blue-900 flex items-center justify-between gap-2">
                      <span>
                        Pratinjau langsung dokumen <strong>Google Drive</strong>. Bila halaman Google Drive meminta login, gunakan tombol <strong>Buka di Tab Baru</strong>.
                      </span>
                    </div>
                  )}
                  <iframe
                    src={activePreviewUrl}
                    title={parsed.name || 'Preview Dokumen Lampiran'}
                    referrerPolicy="no-referrer"
                    className="w-full h-[64vh] bg-white border-0"
                  />
                </div>
              )}
            </div>
          )}

          {canEdit && onSaveLampiran && showUploadBox && (
            <form
              onSubmit={handleSubmitSave}
              className="bg-white rounded-2xl border border-blue-200 p-4 space-y-3 text-xs shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-2">
                <div className="font-extrabold text-[#1A3B2B] flex items-center gap-1.5">
                  <UploadCloud className="w-4 h-4 text-[#B55A30]" />
                  <span>
                    {parsed.kind === 'legacy_placeholder'
                      ? 'Unggah / Lengkapi Berkas Lampiran'
                      : 'Ganti / Perbarui Berkas Lampiran'}
                  </span>
                </div>
                <div className="inline-flex rounded-xl bg-gray-100 p-0.5 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setUploadMode('file')}
                    className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                      uploadMode === 'file' ? 'bg-white text-gray-800 shadow-2xs' : 'text-gray-500'
                    }`}
                  >
                    Upload File (PDF/Foto)
                  </button>
                  <button
                    type="button"
                    onClick={() => setUploadMode('url')}
                    className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                      uploadMode === 'url' ? 'bg-white text-gray-800 shadow-2xs' : 'text-gray-500'
                    }`}
                  >
                    Tautan / Google Drive
                  </button>
                </div>
              </div>

              {uploadMode === 'file' ? (
                <div className="space-y-2">
                  <input
                    type="file"
                    accept=".pdf,image/png,image/jpeg,image/jpg,image/webp"
                    onChange={handleSelectNewFile}
                    className="w-full text-xs text-gray-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-[#1A3B2B] file:text-white hover:file:bg-[#2D5A46] cursor-pointer"
                  />
                  {fileName && (
                    <div className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
                      ✓ Siap disimpan: {fileName}
                    </div>
                  )}
                </div>
              ) : (
                <div className="relative">
                  <Link2 className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                  <input
                    type="url"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="https://drive.google.com/file/d/.../view"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-[#1A3B2B] text-xs"
                  />
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-xl bg-[#B55A30] hover:bg-[#9E4C27] text-white font-bold text-xs flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
                >
                  {saving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                  <span>Simpan Berkas Lampiran</span>
                </button>
                {parsed.kind !== 'legacy_placeholder' && parsed.hasAttachment && (
                  <button
                    type="button"
                    onClick={() => setShowUploadBox(false)}
                    className="px-3 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold text-xs cursor-pointer"
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>
          )}
        </div>

        {/* Footer Modal */}
        <div className="px-5 py-3.5 border-t border-gray-100 bg-white flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            {parsed.hasAttachment && parsed.kind !== 'legacy_placeholder' && (
              <>
                <a
                  href={activeDownloadUrl}
                  download={parsed.name || 'lampiran'}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1A3B2B] hover:bg-[#2D5A46] text-white text-xs font-bold transition shadow-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Unduh Berkas</span>
                </a>
                <a
                  href={parsed.externalUrl || activePreviewUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-bold transition"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Buka di Tab Baru</span>
                </a>
              </>
            )}

            {canEdit && onSaveLampiran && parsed.kind !== 'legacy_placeholder' && (
              <button
                type="button"
                onClick={() => setShowUploadBox((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold transition cursor-pointer"
              >
                <UploadCloud className="w-3.5 h-3.5" />
                <span>{showUploadBox ? 'Tutup Form Unggah' : 'Ganti Berkas'}</span>
              </button>
            )}

            {canEdit && onSaveLampiran && parsed.hasAttachment && (
              <button
                type="button"
                onClick={handleRemove}
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold transition cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Hapus</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold transition cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}
