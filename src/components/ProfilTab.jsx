import React, { useState, useEffect } from 'react'
import {
  User,
  QrCode,
  ShieldCheck,
  Building,
  Briefcase,
  Phone,
  RefreshCw,
  LogOut,
  Download
} from 'lucide-react'
import { createQRCodeDataUrl, getNamaSingkatInstansi } from '../lib/utils'

export default function ProfilTab({ user, kuota, onSyncDb, onLogout, appSettings }) {
  const shortInstansi = getNamaSingkatInstansi(appSettings?.namaInstansi)
  const isAdmin = user?.role === 'admin'
  const inisial = (user?.nama || 'P').charAt(0).toUpperCase()
  const [qrUrl, setQrUrl] = useState('')

  useEffect(() => {
    let isMounted = true
    const gen = async () => {
      const text = `TTE Resmi: ${user?.nama} | NIP: ${user?.username} | ${shortInstansi} | KlikCuti`
      const url = await createQRCodeDataUrl(text, { width: 180 })
      if (isMounted) setQrUrl(url)
    }
    gen()
    return () => { isMounted = false }
  }, [user, shortInstansi])

  const handleDownloadQr = () => {
    if (!qrUrl) return
    const a = document.createElement('a')
    a.href = qrUrl
    a.download = `QR_TTE_${user?.username || 'Pegawai'}.png`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  }

  return (
    <div className="space-y-4 max-w-xl mx-auto animate-fade-in">
      {/* Kartu Profil Pegawai */}
      <div className="bg-white p-6 rounded-3xl shadow-xs border border-gray-100 text-center space-y-4">
        {/* Avatar Besar */}
        <div className="relative inline-block">
          <div className="w-20 h-20 rounded-full bg-[#1A3B2B] text-white flex items-center justify-center text-3xl font-black mx-auto shadow-lg border-4 border-orange-200">
            {inisial}
          </div>
          {isAdmin && (
            <span className="absolute -bottom-1 -right-1 bg-[#B55A30] text-white p-1 rounded-full shadow-md">
              <ShieldCheck className="w-4 h-4" />
            </span>
          )}
        </div>

        <div>
          <h2 className="text-lg font-black text-gray-800 leading-tight">{user?.nama || 'Pegawai'}</h2>
          <p className="text-xs text-gray-500 mt-1">{user?.jabatan || 'Aparatur Sipil Negara'}</p>
          <span className="inline-block mt-2 bg-gray-100 text-gray-700 text-xs font-mono px-3 py-1 rounded-full font-bold">
            {isAdmin ? 'Role: Super Administrator' : `NIP. ${user?.username}`}
          </span>
        </div>

        {/* QR Tanda Tangan Digital */}
        <div className="pt-4 border-t border-gray-100">
          <p className="text-xs font-black text-gray-700 mb-3 uppercase tracking-wider flex items-center justify-center gap-1.5">
            <QrCode className="w-4 h-4 text-[#B55A30]" />
            <span>Tanda Tangan Digital (TTE Barcode)</span>
          </p>

          <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200 inline-block shadow-inner">
            {user?.linkBarcode && user.linkBarcode.startsWith('http') ? (
              <img
                src={user.linkBarcode}
                alt="Barcode"
                className="w-36 h-36 object-contain mx-auto"
                onError={(e) => {
                  if (qrUrl) e.target.src = qrUrl
                }}
              />
            ) : qrUrl ? (
              <img src={qrUrl} alt="QR TTE" className="w-36 h-36 object-contain mx-auto" />
            ) : (
              <div className="w-36 h-36 flex items-center justify-center text-gray-400 text-xs">Menyiapkan QR...</div>
            )}
          </div>

          <p className="text-[10px] text-gray-400 mt-2">
            Otomatis disematkan pada Formulir Cuti saat Anda mengajukan permohonan
          </p>

          {qrUrl && (
            <button
              type="button"
              onClick={handleDownloadQr}
              className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold transition active:scale-95 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Unduh Gambar QR</span>
            </button>
          )}
        </div>
      </div>

      {/* Menu Aksi Profil */}
      <div className="bg-white rounded-2xl shadow-xs border border-gray-100 overflow-hidden divide-y divide-gray-100 text-xs font-semibold">
        {isAdmin && (
          <button
            type="button"
            onClick={onSyncDb}
            className="w-full p-4 text-left flex justify-between items-center text-[#1A3B2B] hover:bg-green-50/50 active:bg-green-50 font-bold transition cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <RefreshCw className="w-4 h-4 text-[#B55A30]" />
              <span>Sinkronisasi Database (Sync DB)</span>
            </div>
            <span>→</span>
          </button>
        )}

        <button
          type="button"
          onClick={onLogout}
          className="w-full p-4 text-left flex justify-between items-center text-red-600 hover:bg-red-50/50 active:bg-red-50 font-bold transition cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <LogOut className="w-4 h-4" />
            <span>Keluar Akun (Logout)</span>
          </div>
          <span>→</span>
        </button>
      </div>
    </div>
  )
}
