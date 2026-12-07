import React from 'react'
import {
  LayoutDashboard,
  CalendarDays,
  FileEdit,
  History,
  ShieldCheck,
  User
} from 'lucide-react'

export default function BottomNav({ activeTab, onSelectTab, user }) {
  const isAdmin = user?.role === 'admin'

  const navItems = [
    { id: 'beranda', label: 'Beranda', icon: LayoutDashboard },
    { id: 'kuota', label: 'Kuota', icon: CalendarDays },
    { id: 'pengajuan', label: 'Ajukan', icon: FileEdit },
    { id: 'riwayat', label: 'Riwayat', icon: History }
  ]

  if (isAdmin) {
    navItems.push({ id: 'persetujuan', label: 'Admin', icon: ShieldCheck })
  }

  navItems.push({ id: 'profil', label: 'Profil', icon: User })

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-200/80 px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-4px_20px_rgba(0,0,0,0.06)] flex justify-around items-center">
      {navItems.map((item) => {
        const Icon = item.icon
        const isActive =
          activeTab === item.id ||
          (item.id === 'persetujuan' &&
            (activeTab === 'persetujuan-izin-keluar' || activeTab === 'cetak' || activeTab === 'cetak-cuti' || activeTab === 'cetak-izin-keluar' || activeTab === 'master' || activeTab === 'rekapitulasi' || activeTab === 'kop-surat' || activeTab === 'notifikasi'))
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectTab(item.id)}
            className={`flex flex-col items-center justify-center flex-1 py-1 transition-all active:scale-95 cursor-pointer ${
              isActive ? 'text-[#B55A30] font-black' : 'text-gray-400 hover:text-gray-600 font-medium'
            }`}
          >
            <div className={`p-1 rounded-xl transition ${isActive ? 'bg-orange-50' : ''}`}>
              <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5px]' : 'stroke-2'}`} />
            </div>
            <span className="text-[10px] mt-0.5 leading-none">{item.label}</span>
          </button>
        )
      })}
    </nav>
  )
}
