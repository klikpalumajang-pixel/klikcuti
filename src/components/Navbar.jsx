import React from 'react'
import { Menu, RefreshCw, LogOut, BarChart3, RotateCcw } from 'lucide-react'
import logoKlikCuti from '../assets/logo-klikcuti.png'

export default function Navbar({
  user,
  dbStatus,
  onCheckDb,
  onLogout,
  onToggleSidebar,
  onSyncDb,
  onNavigate,
  isDemo,
  onResetDemo
}) {
  const isAdmin = user?.role === 'admin'
  const inisial = (user?.nama || 'P').charAt(0).toUpperCase()

  return (
    <header className="bg-[#B55A30] text-white px-4 py-3 md:py-3.5 pt-[max(0.75rem,env(safe-area-inset-top))] flex justify-between items-center shadow-lg relative z-40 shrink-0 border-b border-[#9E4C27]">
      <div className="flex items-center gap-3 overflow-hidden">
        {/* Tombol Sidebar Desktop & Mobile */}
        <button
          type="button"
          onClick={onToggleSidebar}
          className="p-2 bg-[#9E4C27] hover:bg-[#8A3D1A] active:scale-95 rounded-xl transition text-white shrink-0 border border-white/15 shadow-xs"
          title="Toggle Sidebar Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Logo & Judul */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="w-9 h-9 sm:w-10 sm:h-10 md:w-11 md:h-11 shrink-0 flex items-center justify-center">
            <img
              src={logoKlikCuti}
              alt="Logo KlikCuti"
              className="w-full h-full object-contain drop-shadow"
              onError={(e) => {
                e.target.src = '/logo-klikcuti.png'
              }}
            />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-base sm:text-lg md:text-xl font-black tracking-wide leading-tight text-white drop-shadow-xs">KlikCuti</h1>
              {isDemo && (
                <span className="px-2 py-0.5 rounded-full bg-[#1A3B2B] text-amber-200 border border-amber-300/40 text-[9px] sm:text-[10px] font-black uppercase tracking-wider shadow-xs">
                  Versi Demo
                </span>
              )}
            </div>
            <p className="text-[9px] sm:text-[9.5px] md:text-[10px] text-orange-100/95 font-medium hidden sm:block tracking-wide mt-0.5 leading-tight">
              Kanal Layanan Informasi<br />
              Kepegawaian untuk Cuti
            </p>
          </div>
        </div>
      </div>

      {/* Bagian Kanan Header */}
      <div className="flex items-center gap-2 md:gap-3">
        {/* Status Database Badge */}
        <button
          type="button"
          onClick={onCheckDb}
          className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 border shadow-xs transition active:scale-95 ${
            dbStatus.isSupabase
              ? 'bg-[#7A3215] text-emerald-300 border-white/20'
              : 'bg-amber-950/60 text-amber-200 border-amber-600/50'
          }`}
          title="Status Database (Klik untuk tes ulang)"
        >
          <span className={`w-2 h-2 rounded-full ${dbStatus.connected ? 'bg-green-400' : 'bg-red-400 animate-ping'}`}></span>
          <span className="hidden md:inline">
            {dbStatus.isSupabase ? 'Supabase Cloud' : isDemo ? 'Versi Demo' : 'Demo Local'}
          </span>
        </button>

        {/* Tombol Reset Data Demo (Khusus Versi Demo) */}
        {isDemo && onResetDemo && (
          <button
            type="button"
            onClick={onResetDemo}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 bg-[#1A3B2B] hover:bg-[#244E3A] active:scale-95 text-amber-200 text-xs font-bold rounded-xl shadow-xs transition cursor-pointer border border-amber-300/30"
            title="Kembalikan data demo ke kondisi awal"
          >
            <RotateCcw className="w-3.5 h-3.5 text-amber-300" />
            <span className="text-[10px] sm:text-xs">Reset Demo</span>
          </button>
        )}

        {/* Tombol Rekap Cuti (Khusus Admin) */}
        {isAdmin && (
          <button
            type="button"
            onClick={() => onNavigate && onNavigate('rekapitulasi')}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-[#9E4C27] hover:bg-[#8A3D1A] active:scale-95 text-white text-xs font-bold rounded-xl shadow-xs transition cursor-pointer border border-white/15"
            title="Buka Rekapitulasi Cuti"
          >
            <BarChart3 className="w-3.5 h-3.5 text-amber-300" />
            <span>Rekap Cuti</span>
          </button>
        )}

        {/* Tombol Sync DB (Khusus Admin) */}
        {isAdmin && (
          <button
            type="button"
            onClick={onSyncDb}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-[#9E4C27] hover:bg-[#8A3D1A] active:scale-95 text-white text-xs font-bold rounded-xl shadow-xs transition cursor-pointer border border-white/15"
            title="Sinkronisasi Data"
          >
            <RefreshCw className="w-3.5 h-3.5 text-orange-200" />
            <span>Sync</span>
          </button>
        )}

        {/* Info Pegawai & Avatar */}
        <div className="flex items-center gap-2 pl-2 border-l border-white/20">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-extrabold text-white leading-tight truncate max-w-[160px] drop-shadow-xs">{user?.nama}</p>
            <p className="text-[10px] text-orange-200/90 font-mono leading-none">{isAdmin ? 'Super Admin' : `NIP. ${user?.username}`}</p>
          </div>
          <div className="w-8 h-8 rounded-full bg-white text-[#B55A30] flex items-center justify-center font-black text-xs shadow-md border-2 border-orange-200">
            {inisial}
          </div>
        </div>

        {/* Tombol Logout Pojok Kanan */}
        <button
          type="button"
          onClick={onLogout}
          className="flex p-2 bg-red-600/90 hover:bg-red-700 active:scale-95 text-white rounded-xl transition items-center justify-center shadow-xs cursor-pointer border border-white/15"
          title="Keluar Akun"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  )
}
