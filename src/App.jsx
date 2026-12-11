import React, { useState, useEffect } from 'react'
import Swal from 'sweetalert2'
import { ShieldAlert } from 'lucide-react'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import BottomNav from './components/BottomNav'
import DashboardTab from './components/DashboardTab'
import KetentuanCutiTab from './components/KetentuanCutiTab'
import KuotaTab from './components/KuotaTab'
import PengajuanTab from './components/PengajuanTab'
import RiwayatTab from './components/RiwayatTab'
import AdminPersetujuan from './components/AdminPersetujuan'
import AdminCetak from './components/AdminCetak'
import AdminMasterCrud from './components/AdminMasterCrud'
import AdminRekapitulasi from './components/AdminRekapitulasi'
import PengaturanNotifikasiTab from './components/PengaturanNotifikasiTab'
import AdminKopSuratTab from './components/AdminKopSuratTab'
import ProfilTab from './components/ProfilTab'
import KgbTab from './components/KgbTab'
import IzinKeluarTab from './components/IzinKeluarTab'
import InformasiPenciptaTab from './components/InformasiPenciptaTab'
import LoginView from './components/LoginView'
import ErrorBoundary from './components/ErrorBoundary'
import {
  checkDatabaseConnection,
  getInfoCuti,
  syncDatabaseFromCloud,
  getAppSettingsSync,
  getAppSettings,
  saveAppSettings,
  verifyUserSession,
  logoutUser,
  resetDemoDatabase,
  SESSION_STORAGE_KEY
} from './services/api'
import { isSupabaseConfigured, isDemoMode } from './lib/supabase'

export default function App() {
  const demoActive = isDemoMode()
  // Sesi User
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(SESSION_STORAGE_KEY)
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })

  // Tab & Navigasi
  const [activeTab, setActiveTab] = useState('beranda')
  const [activeCrudSheet, setActiveCrudSheet] = useState('Users')
  const [cetakInitialId, setCetakInitialId] = useState('')
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [syncVersion, setSyncVersion] = useState(0)

  // Pengalihan & Proteksi Hak Akses Tab Berbasis Peran
  const handleSelectTab = (tab) => {
    const adminTabs = ['persetujuan', 'persetujuan-izin-keluar', 'cetak', 'cetak-cuti', 'cetak-izin-keluar', 'master', 'rekapitulasi', 'notifikasi', 'kop-surat']
    if (adminTabs.includes(tab) && user?.role !== 'admin') {
      Swal.fire({
        title: 'Akses Ditolak',
        text: 'Halaman ini merupakan Panel Khusus Administrator. Pegawai hanya dapat mengakses Menu Utama dan mengajukan cuti.',
        icon: 'warning',
        confirmButtonColor: '#1A3B2B'
      })
      setActiveTab('beranda')
      return
    }
    setActiveTab(tab)
  }

  // Effect untuk memastikan Pegawai tidak berada di Tab Admin
  useEffect(() => {
    const adminTabs = ['persetujuan', 'persetujuan-izin-keluar', 'cetak', 'cetak-cuti', 'cetak-izin-keluar', 'master', 'rekapitulasi', 'notifikasi', 'kop-surat']
    if (user && user.role !== 'admin' && adminTabs.includes(activeTab)) {
      setActiveTab('beranda')
    }
  }, [user, activeTab])

  // Verifikasi ulang session dari localStorage terhadap database saat mount
  useEffect(() => {
    if (!user?.username) return
    let mounted = true
    verifyUserSession(user).then((res) => {
      if (!mounted) return
      if (!res.valid || !res.user) {
        setUser(null)
        try {
          localStorage.removeItem(SESSION_STORAGE_KEY)
        } catch {}
        return
      }
      if (!res.offlineFallback && res.user.role !== user.role) {
        setUser(res.user)
        try {
          localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(res.user))
        } catch {}
      }
    })
    return () => { mounted = false }
  }, [])

  // Data Kuota, Pengaturan Aplikasi & Status Database
  const [kuota, setKuota] = useState(null)
  const [appSettings, setAppSettings] = useState(() => getAppSettingsSync())
  const [dbStatus, setDbStatus] = useState({
    isSupabase: isSupabaseConfigured(),
    connected: false,
    message: 'Memeriksa database...'
  })

  const refreshAppSettings = async () => {
    const s = await getAppSettings()
    setAppSettings(s)
  }

  const handleUpdateAppSettings = async (partialSettings) => {
    const res = await saveAppSettings(partialSettings, user)
    if (res.success && res.settings) {
      setAppSettings(res.settings)
    }
    return res
  }

  // Cek Status Database saat Awal
  const handleCheckDatabase = async (tampilkanAlert = false) => {
    const status = await checkDatabaseConnection()
    setDbStatus(status)
    if (tampilkanAlert) {
      Swal.fire({
        title: status.isSupabase ? 'Status Supabase' : 'Status Database Demo',
        text: String(status.message || ''),
        icon: status.connected ? 'success' : 'info',
        confirmButtonText: 'Tutup'
      })
    }
  }

  useEffect(() => {
    handleCheckDatabase(false)
    refreshAppSettings()
  }, [])

  // Muat Kuota Cuti jika User Login
  const refreshKuota = async () => {
    if (user?.username) {
      const res = await getInfoCuti(user.username)
      setKuota(res)
    }
  }

  useEffect(() => {
    if (user) {
      refreshKuota()
      refreshAppSettings()
    }
  }, [user, activeTab])

  // Login Success Handler
  const handleLoginSuccess = (userData) => {
    setUser(userData)
    try {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(userData))
    } catch (e) {
      console.error(e)
    }
    setActiveTab(userData.role === 'admin' ? 'persetujuan' : 'beranda')
  }

  // Logout Handler
  const handleLogout = () => {
    logoutUser()
    setUser(null)
    setKuota(null)
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY)
    } catch (e) {
      console.error(e)
    }
    setActiveTab('beranda')
  }

  // Reset Data Simulasi Demo
  const handleResetDemo = () => {
    Swal.fire({
      title: 'Reset Data Demo?',
      text: 'Seluruh perubahan di sesi demo (pengajuan, persetujuan, kuota, dan master data) akan dikembalikan ke data contoh awal.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Ya, Reset Data Demo',
      cancelButtonText: 'Batal',
      confirmButtonColor: '#1A3B2B'
    }).then(async (r) => {
      if (r.isConfirmed) {
        resetDemoDatabase()
        await refreshAppSettings()
        await refreshKuota()
        Swal.fire({
          title: 'Data Demo Direset!',
          text: 'Database simulasi telah dikembalikan ke data awal.',
          icon: 'success',
          confirmButtonColor: '#1A3B2B'
        }).then(() => {
          window.location.reload()
        })
      }
    })
  }

  // Sinkronisasi & Segarkan Data Supabase Cloud (Sync DB)
  const handleSyncDatabase = () => {
    Swal.fire({
      title: 'Sinkronisasi Data Cloud?',
      text: 'Sistem akan memeriksa koneksi dan menyegarkan seluruh data terbaru langsung dari database Supabase Cloud.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Ya, Sinkronkan',
      cancelButtonText: 'Batal',
      confirmButtonColor: '#1A3B2B'
    }).then(async (r) => {
      if (r.isConfirmed) {
        Swal.showLoading()
        await handleCheckDatabase(false)
        const syncRes = await syncDatabaseFromCloud()
        await refreshAppSettings()
        await refreshKuota()
        setSyncVersion((v) => v + 1)
        const msg = syncRes && syncRes.message ? syncRes.message : 'Data database telah diperbarui.'
        Swal.fire({
          title: syncRes?.success ? 'Sinkronisasi Selesai!' : 'Sinkronisasi Gagal',
          text: String(msg),
          icon: syncRes?.success ? 'success' : 'warning',
          confirmButtonColor: '#1A3B2B'
        })
      }
    })
  }

  // Jika Belum Login, tampilkan Layar Login
  if (!user) {
    return (
      <LoginView
        onLoginSuccess={handleLoginSuccess}
        dbStatus={dbStatus}
        onCheckDb={() => handleCheckDatabase(true)}
        appSettings={appSettings}
      />
    )
  }

  return (
    <div className="h-[100dvh] flex flex-col overflow-hidden bg-gray-100">
      {/* 1. Header / Navbar Atas */}
      <Navbar
        user={user}
        dbStatus={dbStatus}
        onCheckDb={() => handleCheckDatabase(true)}
        onLogout={handleLogout}
        onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
        onSyncDb={handleSyncDatabase}
        onNavigate={handleSelectTab}
        isDemo={demoActive}
        onResetDemo={handleResetDemo}
      />

      {/* 2. Badan Aplikasi: Sidebar + Area Konten */}
      <div className="flex flex-1 relative overflow-hidden">
        {/* Sidebar Navigasi (Desktop & Mobile Drawer) */}
        <Sidebar
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          user={user}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          activeCrudSheet={activeCrudSheet}
          onSelectCrudSheet={setActiveCrudSheet}
          onLogout={handleLogout}
          isDemo={demoActive}
          onResetDemo={handleResetDemo}
        />

        {/* Konten Utama */}
        <main className="flex-1 overflow-y-auto custom-scrollbar p-3 sm:p-5 md:p-6 pb-[calc(5.5rem+env(safe-area-inset-bottom,0px))] md:pb-6">
          <ErrorBoundary key={syncVersion}>
            {activeTab === 'beranda' && (
              <DashboardTab
                user={user}
                kuota={kuota}
                onNavigate={handleSelectTab}
                appSettings={appSettings}
                onUpdateAppSettings={handleUpdateAppSettings}
                isDemo={demoActive}
              />
            )}

            {activeTab === 'ketentuan' && (
              <KetentuanCutiTab
                kuota={kuota}
                user={user}
                onNavigate={handleSelectTab}
                appSettings={appSettings}
              />
            )}

            {activeTab === 'kuota' && (
              <KuotaTab
                kuota={kuota}
                user={user}
                onNavigate={handleSelectTab}
                appSettings={appSettings}
                onUpdateAppSettings={handleUpdateAppSettings}
              />
            )}

            {activeTab === 'pengajuan' && (
              <PengajuanTab
                user={user}
                onNavigate={handleSelectTab}
                appSettings={appSettings}
              />
            )}

            {activeTab === 'riwayat' && (
              <RiwayatTab
                user={user}
                onNavigate={handleSelectTab}
              />
            )}

            {(activeTab === 'izin-keluar-hakim' || activeTab === 'izin-keluar-asn' || activeTab === 'izin-keluar') && (
              <IzinKeluarTab
                kategori={activeTab === 'izin-keluar-asn' ? 'ASN' : 'Hakim'}
                user={user}
                onNavigate={handleSelectTab}
                appSettings={appSettings}
              />
            )}

            {activeTab === 'kgb' && (
              <KgbTab
                user={user}
                onNavigate={handleSelectTab}
              />
            )}

            {activeTab === 'profil' && (
              <ProfilTab
                user={user}
                kuota={kuota}
                onSyncDb={handleSyncDatabase}
                onLogout={handleLogout}
                appSettings={appSettings}
              />
            )}

            {activeTab === 'pencipta' && (
              <InformasiPenciptaTab onNavigate={handleSelectTab} />
            )}

            {/* TAB KHUSUS ADMIN (Hanya dirender jika user.role === 'admin') */}
            {user?.role === 'admin' && (activeTab === 'persetujuan' || activeTab === 'persetujuan-izin-keluar') && (
              <AdminPersetujuan
                user={user}
                appSettings={appSettings}
                initialMode={activeTab === 'persetujuan-izin-keluar' ? 'izin_keluar' : 'cuti'}
                onNavigateToCetak={(id) => {
                  setCetakInitialId(id)
                  handleSelectTab('cetak')
                }}
              />
            )}

            {user?.role === 'admin' && (activeTab === 'cetak' || activeTab === 'cetak-cuti' || activeTab === 'cetak-izin-keluar') && (
              <AdminCetak
                user={user}
                initialSelectedId={cetakInitialId}
                initialMode={activeTab === 'cetak-izin-keluar' ? 'izin_keluar' : 'cuti'}
                appSettings={appSettings}
              />
            )}

            {user?.role === 'admin' && activeTab === 'rekapitulasi' && (
              <AdminRekapitulasi user={user} appSettings={appSettings} />
            )}

            {user?.role === 'admin' && activeTab === 'master' && (
              <AdminMasterCrud
                user={user}
                initialSheet={activeCrudSheet}
                onDataChange={refreshKuota}
                onNavigate={handleSelectTab}
              />
            )}

            {user?.role === 'admin' && activeTab === 'notifikasi' && (
              <PengaturanNotifikasiTab
                user={user}
                onNavigate={handleSelectTab}
                appSettings={appSettings}
              />
            )}

            {user?.role === 'admin' && activeTab === 'kop-surat' && (
              <AdminKopSuratTab
                appSettings={appSettings}
                onUpdateAppSettings={handleUpdateAppSettings}
              />
            )}

            {/* JIKA PEGAWAI MENCOBA MEMBUKA TAB ADMIN */}
            {user?.role !== 'admin' && ['persetujuan', 'persetujuan-izin-keluar', 'cetak', 'cetak-cuti', 'cetak-izin-keluar', 'master', 'rekapitulasi', 'notifikasi', 'kop-surat'].includes(activeTab) && (
              <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-xl border border-red-200 text-center max-w-md mx-auto my-12 animate-fade-in">
                <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                  <ShieldAlert className="w-8 h-8" />
                </div>
                <h2 className="text-xl font-black text-gray-800 mb-2">Akses Terbatas</h2>
                <p className="text-xs sm:text-sm text-gray-600 mb-6 leading-relaxed">
                  Anda masuk sebagai <strong>Pegawai ({user?.username})</strong>. Menu Panel Admin, Verifikasi & Persetujuan, Rekapitulasi Cuti, serta Kelola 9 Master Data hanya dapat diakses oleh Administrator Sistem.
                </p>
                <button
                  type="button"
                  onClick={() => handleSelectTab('beranda')}
                  className="bg-[#1A3B2B] hover:bg-[#2D5A46] text-white px-6 py-2.5 rounded-xl font-bold text-xs shadow-md transition cursor-pointer"
                >
                  Kembali ke Beranda
                </button>
              </div>
            )}
          </ErrorBoundary>
        </main>
      </div>

      {/* 3. Bottom Navigation Bar untuk Mobile (iOS / Android) */}
      <BottomNav
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        user={user}
      />
    </div>
  )
}
