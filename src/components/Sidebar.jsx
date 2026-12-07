import React, { useState, useEffect } from 'react'
import logoKlikCuti from '../assets/logo-klikcuti.png'
import {
  LayoutDashboard,
  CalendarDays,
  FileEdit,
  History,
  CheckCircle2,
  Printer,
  Users,
  UserSquare2,
  Hourglass,
  CalendarRange,
  Palmtree,
  PenTool,
  UserCheck,
  UserPlus,
  Building2,
  X,
  User,
  BarChart3,
  BellRing,
  Calculator,
  DoorOpen,
  Scale,
  Briefcase,
  ChevronDown,
  ChevronRight,
  Sparkles
} from 'lucide-react'

export default function Sidebar({
  activeTab,
  onSelectTab,
  user,
  isOpen,
  onClose,
  activeCrudSheet,
  onSelectCrudSheet,
  onLogout,
  appSettings
}) {
  const isAdmin = user?.role === 'admin'
  const logoSrc = appSettings?.logoAplikasi || logoKlikCuti
  const isIzinKeluarActive = activeTab === 'izin-keluar-hakim' || activeTab === 'izin-keluar-asn'
  const isCetakActive = activeTab === 'cetak' || activeTab === 'cetak-cuti' || activeTab === 'cetak-izin-keluar'
  const [izinKeluarOpen, setIzinKeluarOpen] = useState(isIzinKeluarActive)
  const [cetakOpen, setCetakOpen] = useState(isCetakActive)

  useEffect(() => {
    if (isIzinKeluarActive) {
      setIzinKeluarOpen(true)
    }
  }, [isIzinKeluarActive])

  useEffect(() => {
    if (isCetakActive) {
      setCetakOpen(true)
    }
  }, [isCetakActive])

  const handleNav = (tab) => {
    onSelectTab(tab)
    if (window.innerWidth < 768) {
      onClose()
    }
  }

  const handleMasterNav = (sheetName) => {
    onSelectTab('master')
    if (onSelectCrudSheet) onSelectCrudSheet(sheetName)
    if (window.innerWidth < 768) {
      onClose()
    }
  }

  return (
    <>
      {/* Overlay Backdrop untuk Mobile */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 md:hidden transition-opacity"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed md:static inset-y-0 left-0 z-50 w-72 bg-[#1A3B2B] text-white flex flex-col shadow-2xl md:shadow-none border-r border-green-900/60 transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Header Drawer Mobile */}
        <div className="p-4 pt-[max(1rem,env(safe-area-inset-top))] flex justify-between items-center border-b border-green-900/60 md:hidden bg-[#0d1e16]">
          <div className="flex items-center gap-2.5">
            <img
              src={logoSrc}
              alt="Logo KlikCuti"
              className="w-7 h-7 object-contain rounded-lg"
              onError={(e) => {
                e.target.src = '/logo-klikcuti.png'
              }}
            />
            <span className="font-extrabold text-white text-base">KlikCuti</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 text-white hover:bg-white/20 active:scale-95 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* List Menu */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-6">
          {/* MENU UTAMA */}
          <div>
            <div className="text-[10px] font-extrabold uppercase tracking-widest text-[#8ea58c] px-3 mb-2">
              Menu Utama
            </div>
            <nav className="space-y-1">
              <button
                type="button"
                onClick={() => handleNav('beranda')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition text-left cursor-pointer ${
                  activeTab === 'beranda'
                    ? 'bg-[#B55A30] text-white shadow-md'
                    : 'text-gray-200 hover:bg-[#2D5A46]'
                }`}
              >
                <LayoutDashboard className="w-4 h-4 text-orange-200" />
                <span>Dashboard</span>
              </button>

              <button
                type="button"
                onClick={() => handleNav('ketentuan')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition text-left cursor-pointer ${
                  activeTab === 'ketentuan'
                    ? 'bg-[#B55A30] text-white shadow-md'
                    : 'text-gray-200 hover:bg-[#2D5A46]'
                }`}
              >
                <Calculator className="w-4 h-4 text-orange-200" />
                <span>Perhitungan Cuti Tahunan</span>
              </button>

              <button
                type="button"
                onClick={() => handleNav('kuota')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition text-left cursor-pointer ${
                  activeTab === 'kuota'
                    ? 'bg-[#B55A30] text-white shadow-md'
                    : 'text-gray-200 hover:bg-[#2D5A46]'
                }`}
              >
                <CalendarDays className="w-4 h-4 text-orange-200" />
                <span>Informasi Kuota Cuti</span>
              </button>

              <button
                type="button"
                onClick={() => handleNav('pengajuan')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition text-left cursor-pointer ${
                  activeTab === 'pengajuan'
                    ? 'bg-[#B55A30] text-white shadow-md'
                    : 'text-gray-200 hover:bg-[#2D5A46]'
                }`}
              >
                <FileEdit className="w-4 h-4 text-orange-200" />
                <span>Ajukan Permohonan Cuti</span>
              </button>

              <button
                type="button"
                onClick={() => handleNav('riwayat')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition text-left cursor-pointer ${
                  activeTab === 'riwayat'
                    ? 'bg-[#B55A30] text-white shadow-md'
                    : 'text-gray-200 hover:bg-[#2D5A46]'
                }`}
              >
                <History className="w-4 h-4 text-orange-200" />
                <span>Riwayat Pengajuan Cuti</span>
              </button>

              {/* Expandable Menu: Izin Keluar (Hakim & ASN) */}
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => setIzinKeluarOpen((prev) => !prev)}
                  aria-expanded={izinKeluarOpen}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition text-left cursor-pointer ${
                    isIzinKeluarActive
                      ? 'bg-[#2D5A46] text-white border border-orange-300/40 shadow-xs'
                      : 'text-gray-200 hover:bg-[#2D5A46]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <DoorOpen className="w-4 h-4 text-orange-200" />
                    <span>Izin Keluar</span>
                  </div>
                  {izinKeluarOpen ? (
                    <ChevronDown className="w-3.5 h-3.5 text-orange-200" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 text-orange-200" />
                  )}
                </button>

                {izinKeluarOpen && (
                  <div className="pl-4 ml-3 border-l border-emerald-700/70 space-y-1">
                    <button
                      type="button"
                      onClick={() => handleNav('izin-keluar-hakim')}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[11.5px] font-bold transition text-left cursor-pointer ${
                        activeTab === 'izin-keluar-hakim'
                          ? 'bg-[#B55A30] text-white shadow-md'
                          : 'text-gray-200 hover:bg-[#2D5A46]'
                      }`}
                    >
                      <Scale className="w-3.5 h-3.5 text-amber-200 shrink-0" />
                      <span>Izin Keluar Hakim</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNav('izin-keluar-asn')}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[11.5px] font-bold transition text-left cursor-pointer ${
                        activeTab === 'izin-keluar-asn'
                          ? 'bg-[#B55A30] text-white shadow-md'
                          : 'text-gray-200 hover:bg-[#2D5A46]'
                      }`}
                    >
                      <Briefcase className="w-3.5 h-3.5 text-emerald-200 shrink-0" />
                      <span>Izin Keluar ASN</span>
                    </button>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => handleNav('profil')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition text-left cursor-pointer ${
                  activeTab === 'profil'
                    ? 'bg-[#B55A30] text-white shadow-md'
                    : 'text-gray-200 hover:bg-[#2D5A46]'
                }`}
              >
                <User className="w-4 h-4 text-orange-200" />
                <span>Profil & TTE Digital</span>
              </button>

              <button
                type="button"
                onClick={() => handleNav('pencipta')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition text-left cursor-pointer ${
                  activeTab === 'pencipta'
                    ? 'bg-[#B55A30] text-white shadow-md'
                    : 'text-gray-200 hover:bg-[#2D5A46]'
                }`}
              >
                <Sparkles className="w-4 h-4 text-amber-200" />
                <span>Informasi Pencipta</span>
              </button>
            </nav>
          </div>

          {/* MENU KHUSUS ADMIN */}
          {isAdmin && (
            <div className="pt-2 border-t border-green-900/60">
              <div className="text-[10px] font-extrabold uppercase tracking-widest text-[#8ea58c] px-3 mb-2 flex items-center justify-between">
                <span>Panel Admin</span>
                <span className="bg-[#B55A30] text-white px-1.5 py-0.2 rounded text-[9px]">KHUSUS</span>
              </div>
              <nav className="space-y-1">
                <button
                  type="button"
                  onClick={() => handleNav('persetujuan')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition text-left cursor-pointer ${
                    activeTab === 'persetujuan' || activeTab === 'persetujuan-izin-keluar'
                      ? 'bg-[#B55A30] text-white shadow-md'
                      : 'text-gray-200 hover:bg-[#2D5A46]'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4 text-green-300" />
                  <span>Verifikasi & Persetujuan</span>
                </button>

                {/* Expandable Menu: Cetak Formulir (Cuti & Izin Keluar) */}
                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => setCetakOpen((prev) => !prev)}
                    aria-expanded={cetakOpen}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition text-left cursor-pointer ${
                      isCetakActive
                        ? 'bg-[#2D5A46] text-white border border-blue-300/40 shadow-xs'
                        : 'text-gray-200 hover:bg-[#2D5A46]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Printer className="w-4 h-4 text-blue-300" />
                      <span>Cetak Formulir</span>
                    </div>
                    {cetakOpen ? (
                      <ChevronDown className="w-3.5 h-3.5 text-blue-200" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 text-blue-200" />
                    )}
                  </button>

                  {cetakOpen && (
                    <div className="pl-4 ml-3 border-l border-emerald-700/70 space-y-1">
                      <button
                        type="button"
                        onClick={() => handleNav('cetak-cuti')}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[11.5px] font-bold transition text-left cursor-pointer ${
                          activeTab === 'cetak' || activeTab === 'cetak-cuti'
                            ? 'bg-[#B55A30] text-white shadow-md'
                            : 'text-gray-200 hover:bg-[#2D5A46]'
                        }`}
                      >
                        <CalendarRange className="w-3.5 h-3.5 text-blue-200 shrink-0" />
                        <span>Formulir Cuti</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleNav('cetak-izin-keluar')}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[11.5px] font-bold transition text-left cursor-pointer ${
                          activeTab === 'cetak-izin-keluar'
                            ? 'bg-[#B55A30] text-white shadow-md'
                            : 'text-gray-200 hover:bg-[#2D5A46]'
                        }`}
                      >
                        <DoorOpen className="w-3.5 h-3.5 text-amber-200 shrink-0" />
                        <span>Formulir Izin Keluar</span>
                      </button>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleNav('rekapitulasi')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition text-left cursor-pointer ${
                    activeTab === 'rekapitulasi'
                      ? 'bg-[#B55A30] text-white shadow-md'
                      : 'text-gray-200 hover:bg-[#2D5A46]'
                  }`}
                >
                  <BarChart3 className="w-4 h-4 text-amber-300" />
                  <span>Rekapitulasi Cuti</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleNav('notifikasi')}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition text-left cursor-pointer ${
                    activeTab === 'notifikasi'
                      ? 'bg-[#B55A30] text-white shadow-md'
                      : 'text-gray-200 hover:bg-[#2D5A46]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <BellRing className="w-4 h-4 text-orange-300" />
                    <span>Pengaturan Notifikasi</span>
                  </div>
                  <span className="bg-emerald-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full uppercase">
                    WA
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleNav('kop-surat')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition text-left cursor-pointer ${
                    activeTab === 'kop-surat'
                      ? 'bg-[#B55A30] text-white shadow-md'
                      : 'text-gray-200 hover:bg-[#2D5A46]'
                  }`}
                >
                  <Building2 className="w-4 h-4 text-sky-300" />
                  <span>Pengaturan Kop Surat</span>
                </button>
              </nav>

              {/* MASTER DATA */}
              <div className="mt-4 pt-3 border-t border-green-900/40">
                <div className="text-[10px] font-extrabold uppercase tracking-widest text-orange-300/80 px-3 mb-1.5">
                  Kelola 9 Master Data
                </div>
                <div className="space-y-0.5">
                  {[
                    { id: 'Users', label: 'Akun Login (Users)', icon: Users },
                    { id: 'Pegawai', label: 'Master Data Pegawai', icon: UserSquare2 },
                    { id: 'Masa_Kerja', label: 'Masa Kerja Pegawai', icon: Hourglass },
                    { id: 'Master_Cuti', label: 'Kuota Cuti Pegawai', icon: CalendarRange },
                    { id: 'Master_Libur', label: 'Hari Libur Nasional', icon: Palmtree },
                    { id: 'Petugas_Cuti', label: 'Petugas Cuti (Paraf)', icon: PenTool },
                    { id: 'Atasan_PNS', label: 'Atasan PNS', icon: UserCheck },
                    { id: 'Atasan_PPPK', label: 'Atasan PPPK', icon: UserPlus },
                    { id: 'Pemberi_Cuti', label: 'Pejabat Pemberi Cuti', icon: Building2 }
                  ].map((m) => {
                    const Icon = m.icon
                    const isCurrent = activeTab === 'master' && activeCrudSheet === m.id
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => handleMasterNav(m.id)}
                        className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold transition text-left cursor-pointer ${
                          isCurrent
                            ? 'bg-[#cf6a3b] text-white font-bold'
                            : 'text-gray-300 hover:bg-[#2D5A46] hover:text-white'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 text-orange-200" />
                        <span className="truncate">{m.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Sidebar */}
        <div className="py-3 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-green-900/60 bg-[#0d1e16] text-center">
          <p className="text-[11px] font-bold text-gray-300 tracking-wide">
            KlikCuti &copy; bangQo-2026. Hak Cipta Dilindungi.
          </p>
        </div>
      </aside>
    </>
  )
}
