import React, { useState, useEffect, useMemo } from 'react'
import { createPortal } from 'react-dom'
import {
  BellRing,
  Bell,
  Smartphone,
  Phone,
  MessageSquare,
  Send,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  X,
  Search,
  Plus,
  Edit3,
  Trash2,
  RefreshCw,
  ExternalLink,
  Power,
  ShieldCheck,
  User,
  Users,
  Info,
  Radio,
  Clock,
  Sparkles,
  Zap,
  Check,
  KeyRound,
  Eye,
  EyeOff,
  Lock,
  DoorOpen
} from 'lucide-react'
import Swal from 'sweetalert2'
import {
  getPenerimaNotifikasi,
  savePenerimaNotifikasi,
  toggleStatusPenerimaNotifikasi,
  deletePenerimaNotifikasi,
  kirimUjiNotifikasi,
  cekStatusFonnte,
  getDaftarPegawai,
  getFonnteConfigStatus,
  saveFonnteTokenConfig,
  deleteFonnteTokenConfig
} from '../services/api'
import { formatStrDate } from '../lib/utils'

export default function PengaturanNotifikasiTab({ user, onNavigate, appSettings }) {
  const isUnauthorized = Boolean(user && user.role !== 'admin')
  const namaInstansi = appSettings?.namaInstansi || 'Pengadilan Agama'
  const [penerimaList, setPenerimaList] = useState([])
  const [pegawaiList, setPegawaiList] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('all') // 'all', 'active', 'inactive', 'semua_tipe', 'pns', 'pppk', 'hakim', 'asn'
  const [activeMenu, setActiveMenu] = useState('all') // 'all', 'pengajuan', 'persetujuan', 'izin_keluar'

  // State Status Fonnte Gateway
  const [fonnteStatus, setFonnteStatus] = useState({
    loading: true,
    connected: false,
    device: '-',
    name: '-',
    quota: '-',
    expired: '-'
  })

  // State Modal Tambah / Edit
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalMode, setModalMode] = useState('pilih') // 'pilih' (dari pegawai) atau 'manual'
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState({
    nip: '',
    nama: '',
    jabatan: '',
    no_hp: '',
    is_active: true,
    cuti_enabled: true,
    tahap_notif: 'pengajuan',
    cakupan_pegawai: 'semua',
    izin_keluar_enabled: false,
    izin_keluar_tahap: 'pengajuan',
    izin_keluar_cakupan: 'semua'
  })
  const [saving, setSaving] = useState(false)

  // State Modal Uji Coba WA & Pengaturan Token Gateway
  const [isTestModalOpen, setIsTestModalOpen] = useState(false)
  const [testTarget, setTestTarget] = useState(null)
  const [testingWa, setTestingWa] = useState(false)
  const [testResult, setTestResult] = useState(null)
  const [previewPersetujuanTarget, setPreviewPersetujuanTarget] = useState('pejabat') // 'pejabat' | 'pemohon'
  const [previewIzinMode, setPreviewIzinMode] = useState('pengajuan') // 'pengajuan' | 'persetujuan'
  const [previewTime] = useState(() =>
    new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
  )
  const [tokenConfig, setTokenConfig] = useState({
    loading: true,
    configured: false,
    source: 'none',
    maskedToken: '',
    canManageInPanel: false,
    isDemo: false
  })
  const [isTokenModalOpen, setIsTokenModalOpen] = useState(false)
  const [tokenInput, setTokenInput] = useState('')
  const [showTokenInput, setShowTokenInput] = useState(false)
  const [adminPinInput, setAdminPinInput] = useState('')
  const [savingToken, setSavingToken] = useState(false)
  const [tokenModalError, setTokenModalError] = useState('')

  // Muat data awal
  const loadData = async () => {
    setLoading(true)
    try {
      const [notifs, pegs] = await Promise.all([
        getPenerimaNotifikasi(),
        getDaftarPegawai()
      ])
      setPenerimaList(notifs)
      setPegawaiList(pegs)
    } catch (err) {
      console.error('Error load data notifikasi:', err)
      Swal.fire('Error', 'Gagal memuat data penerima notifikasi.', 'error')
    } finally {
      setLoading(false)
    }
  }

  // Muat status Fonnte
  const loadFonnteStatus = async () => {
    setFonnteStatus(prev => ({ ...prev, loading: true }))
    try {
      const res = await cekStatusFonnte()
      if (res && res.status === true) {
        setFonnteStatus({
          loading: false,
          connected: res.device_status === 'connect',
          device: res.device || '-',
          name: res.name || '-',
          quota: res.quota || '0',
          expired: res.expired || '-'
        })
      } else {
        setFonnteStatus({
          loading: false,
          connected: false,
          device: res.device || '-',
          name: res.name || '-',
          quota: '-',
          expired: '-'
        })
      }
    } catch (err) {
      setFonnteStatus({
        loading: false,
        connected: false,
        device: '-',
        name: '-',
        quota: '-',
        expired: '-'
      })
    }
  }

  const loadFonnteConfig = async () => {
    setTokenConfig(prev => ({ ...prev, loading: true }))
    try {
      const cfg = await getFonnteConfigStatus()
      setTokenConfig({
        loading: false,
        configured: Boolean(cfg?.configured),
        source: cfg?.source || 'none',
        maskedToken: cfg?.maskedToken || '',
        canManageInPanel: Boolean(cfg?.canManageInPanel),
        isDemo: Boolean(cfg?.isDemo)
      })
    } catch {
      setTokenConfig(prev => ({ ...prev, loading: false }))
    }
  }

  const handleOpenTokenModal = () => {
    setTokenInput('')
    setShowTokenInput(false)
    setAdminPinInput('')
    setTokenModalError('')
    setIsTokenModalOpen(true)
  }

  const handleSaveToken = async (e) => {
    e.preventDefault()
    setTokenModalError('')
    setSavingToken(true)
    const res = await saveFonnteTokenConfig({
      token: tokenInput,
      adminUsername: user?.username || 'admin',
      adminPin: adminPinInput
    })
    setSavingToken(false)
    if (!res.success) {
      setTokenModalError(res.message || 'Gagal menyimpan token.')
      return
    }
    setIsTokenModalOpen(false)
    setTokenInput('')
    setAdminPinInput('')
    await Promise.all([loadFonnteConfig(), loadFonnteStatus()])
    Swal.fire({
      icon: 'success',
      title: 'Token Gateway Tersimpan!',
      text: res.message,
      confirmButtonColor: '#1A3B2B'
    })
  }

  const handleDeleteToken = async () => {
    setTokenModalError('')
    if (!adminPinInput.trim()) {
      setTokenModalError('Masukkan PIN Administrator untuk menghapus Token Panel Admin.')
      return
    }
    setSavingToken(true)
    const res = await deleteFonnteTokenConfig({
      adminUsername: user?.username || 'admin',
      adminPin: adminPinInput
    })
    setSavingToken(false)
    if (!res.success) {
      setTokenModalError(res.message || 'Gagal menghapus token.')
      return
    }
    setIsTokenModalOpen(false)
    setAdminPinInput('')
    await Promise.all([loadFonnteConfig(), loadFonnteStatus()])
    Swal.fire({
      icon: 'success',
      title: 'Token Diperbarui',
      text: res.message,
      confirmButtonColor: '#1A3B2B'
    })
  }

  useEffect(() => {
    if (isUnauthorized) return
    loadData()
    loadFonnteStatus()
    loadFonnteConfig()
  }, [isUnauthorized])

  // Statistik KPI
  const stats = useMemo(() => {
    const total = penerimaList.length
    const active = penerimaList.filter(p => p.is_active !== false).length
    const inactive = total - active
    const pnsCount = penerimaList.filter(p => p.cuti_enabled !== false && (p.cakupan_pegawai || 'semua') === 'pns').length
    const pppkCount = penerimaList.filter(p => p.cuti_enabled !== false && (p.cakupan_pegawai || 'semua') === 'pppk').length
    const allCount = penerimaList.filter(p => (p.cakupan_pegawai || 'semua') === 'semua').length
    const pengajuanCount = penerimaList.filter(
      p => p.cuti_enabled !== false && (p.tahap_notif || 'pengajuan') !== 'persetujuan'
    ).length
    const persetujuanCount = penerimaList.filter(
      p => p.cuti_enabled !== false && ['persetujuan', 'keduanya'].includes(p.tahap_notif)
    ).length
    const izinKeluarCount = penerimaList.filter(p => Boolean(p.izin_keluar_enabled)).length
    const izinKeluarActiveCount = penerimaList.filter(
      p => Boolean(p.izin_keluar_enabled) && p.is_active !== false
    ).length
    const hakimCount = penerimaList.filter(
      p => Boolean(p.izin_keluar_enabled) && (p.izin_keluar_cakupan || 'semua') === 'hakim'
    ).length
    const asnCount = penerimaList.filter(
      p => Boolean(p.izin_keluar_enabled) && (p.izin_keluar_cakupan || 'semua') === 'asn'
    ).length
    return {
      total,
      active,
      inactive,
      pnsCount,
      pppkCount,
      allCount,
      pengajuanCount,
      persetujuanCount,
      izinKeluarCount,
      izinKeluarActiveCount,
      hakimCount,
      asnCount
    }
  }, [penerimaList])

  const handleSelectMenu = (menuKey) => {
    setActiveMenu(menuKey)
    if (menuKey === 'izin_keluar' && ['pns', 'pppk', 'semua_tipe'].includes(filterStatus)) {
      setFilterStatus('all')
    } else if (menuKey !== 'izin_keluar' && menuKey !== 'all' && ['hakim', 'asn'].includes(filterStatus)) {
      setFilterStatus('all')
    }
  }

  // Data Terfilter
  const filteredData = useMemo(() => {
    return penerimaList.filter(item => {
      const cutiOn = item.cuti_enabled !== false
      const ikOn = Boolean(item.izin_keluar_enabled)
      const tahap = item.tahap_notif || 'pengajuan'
      if (activeMenu === 'pengajuan' && (!cutiOn || tahap === 'persetujuan')) return false
      if (activeMenu === 'persetujuan' && (!cutiOn || !['persetujuan', 'keduanya'].includes(tahap))) return false
      if (activeMenu === 'izin_keluar' && !ikOn) return false

      const q = search.toLowerCase()
      const matchSearch =
        item.nama?.toLowerCase().includes(q) ||
        item.jabatan?.toLowerCase().includes(q) ||
        item.nip?.includes(q) ||
        item.no_hp?.includes(q)

      if (!matchSearch) return false

      const cakupan = item.cakupan_pegawai || 'semua'
      const ikCakupan = item.izin_keluar_cakupan || 'semua'
      if (filterStatus === 'all') return true
      if (filterStatus === 'active') return item.is_active !== false
      if (filterStatus === 'inactive') return item.is_active === false
      if (filterStatus === 'pns') return cutiOn && cakupan === 'pns'
      if (filterStatus === 'pppk') return cutiOn && cakupan === 'pppk'
      if (filterStatus === 'semua_tipe') return cutiOn && cakupan === 'semua'
      if (filterStatus === 'hakim') return ikOn && ikCakupan === 'hakim'
      if (filterStatus === 'asn') return ikOn && ikCakupan === 'asn'

      return true
    })
  }, [penerimaList, search, filterStatus, activeMenu])

  // Handler Buka Modal Tambah
  const handleOpenAdd = (defaultTahap = null) => {
    setEditingId(null)
    setModalMode('pilih')
    const isIkMode = activeMenu === 'izin_keluar' && !defaultTahap
    const initialTahap = defaultTahap || (activeMenu === 'persetujuan' ? 'persetujuan' : 'pengajuan')
    setFormData({
      nip: '',
      nama: '',
      jabatan: '',
      no_hp: '',
      is_active: true,
      cuti_enabled: !isIkMode,
      tahap_notif: initialTahap,
      cakupan_pegawai: 'semua',
      izin_keluar_enabled: isIkMode,
      izin_keluar_tahap: 'pengajuan',
      izin_keluar_cakupan: 'semua'
    })
    setIsModalOpen(true)
  }

  // Handler Buka Modal Edit
  const handleOpenEdit = (item) => {
    setEditingId(item.id)
    setModalMode(item.nip ? 'pilih' : 'manual')
    setFormData({
      nip: item.nip || '',
      nama: item.nama || '',
      jabatan: item.jabatan || '',
      no_hp: item.no_hp || '',
      is_active: item.is_active !== false,
      cuti_enabled: item.cuti_enabled !== false,
      tahap_notif: item.tahap_notif || 'pengajuan',
      cakupan_pegawai: item.cakupan_pegawai || 'semua',
      izin_keluar_enabled: Boolean(item.izin_keluar_enabled),
      izin_keluar_tahap: item.izin_keluar_tahap || 'pengajuan',
      izin_keluar_cakupan: item.izin_keluar_cakupan || 'semua'
    })
    setIsModalOpen(true)
  }

  // Handler Pilih Pegawai dari Dropdown
  const handleSelectPegawai = (e) => {
    const selectedNip = e.target.value
    if (!selectedNip) {
      setFormData(prev => ({
        ...prev,
        nip: '',
        nama: '',
        jabatan: '',
        no_hp: ''
      }))
      return
    }

    const peg = pegawaiList.find(p => p.nip === selectedNip)
    if (peg) {
      setFormData(prev => ({
        ...prev,
        nip: peg.nip,
        nama: peg.nama_pegawai,
        jabatan: peg.jabatan,
        no_hp: peg.no_wa || prev.no_hp
      }))
    }
  }

  // Handler Simpan Penerima
  const handleSave = async (e) => {
    e.preventDefault()
    if (!formData.nama.trim()) {
      return Swal.fire('Perhatian', 'Nama penerima wajib diisi!', 'warning')
    }
    if (!formData.jabatan.trim()) {
      return Swal.fire('Perhatian', 'Jabatan / peran wajib diisi!', 'warning')
    }
    if (!formData.no_hp.trim()) {
      return Swal.fire('Perhatian', 'Nomor WhatsApp aktif wajib diisi!', 'warning')
    }
    if (!formData.cuti_enabled && !formData.izin_keluar_enabled) {
      return Swal.fire(
        'Perhatian',
        'Pilih minimal satu layanan notifikasi (Notifikasi Cuti dan/atau Notifikasi Izin Keluar Kantor)!',
        'warning'
      )
    }

    setSaving(true)
    try {
      const payload = {
        ...formData,
        id: editingId || Date.now()
      }
      const res = await savePenerimaNotifikasi(payload)
      if (res.success) {
        setIsModalOpen(false)
        Swal.fire({
          title: 'Berhasil!',
          text: res.message,
          icon: 'success',
          timer: 1600,
          showConfirmButton: false
        })
        await loadData()
      } else {
        Swal.fire('Gagal', res.message || 'Terjadi kesalahan saat menyimpan.', 'error')
      }
    } catch (err) {
      Swal.fire('Error', err.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  // Handler Toggle Status Aktif
  const handleToggle = async (item) => {
    const newStatus = !item.is_active
    const res = await toggleStatusPenerimaNotifikasi(item.id, newStatus)
    if (res.success) {
      setPenerimaList(prev =>
        prev.map(p => (p.id === item.id ? { ...p, is_active: newStatus } : p))
      )
      Swal.fire({
        toast: true,
        position: 'top-end',
        icon: newStatus ? 'success' : 'info',
        title: `${item.nama}: Notifikasi ${newStatus ? 'Diaktifkan' : 'Dinonaktifkan'}`,
        showConfirmButton: false,
        timer: 1800
      })
    } else {
      Swal.fire('Gagal', res.message, 'error')
    }
  }

  // Handler Hapus Penerima
  const handleDelete = (item) => {
    Swal.fire({
      title: 'Hapus Penerima Notifikasi?',
      text: `Apakah Anda yakin ingin menghapus ${item.nama} (${item.jabatan}) dari daftar penerima notifikasi pengajuan cuti?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#992B2B',
      cancelButtonColor: '#6B7280',
      confirmButtonText: 'Ya, Hapus!',
      cancelButtonText: 'Batal'
    }).then(async (result) => {
      if (result.isConfirmed) {
        const res = await deletePenerimaNotifikasi(item.id)
        if (res.success) {
          Swal.fire({
            title: 'Terhapus!',
            text: res.message,
            icon: 'success',
            timer: 1500,
            showConfirmButton: false
          })
          await loadData()
        } else {
          Swal.fire('Gagal', res.message, 'error')
        }
      }
    })
  }

  // Handler Buka Modal Uji Coba WA
  const handleOpenTest = (target = null) => {
    const selected = target || penerimaList.find(p => p.is_active !== false) || penerimaList[0]
    setTestTarget(selected || null)
    setTestResult(null)
    setIsTestModalOpen(true)
  }

  // Handler Eksekusi Uji Coba WA
  const handleRunTest = async () => {
    if (!testTarget || !testTarget.no_hp) {
      return Swal.fire('Perhatian', 'Pilih penerima dengan nomor WhatsApp aktif terlebih dahulu.', 'warning')
    }

    setTestingWa(true)
    setTestResult(null)
    try {
      const res = await kirimUjiNotifikasi(testTarget.no_hp, testTarget.nama)
      setTestResult(res)
      if (res.success) {
        Swal.fire({
          title: 'Notifikasi Terkirim!',
          text: `Pesan uji coba berhasil dikirim via Fonnte Gateway ke ${testTarget.nama} (${res.noHp}).`,
          icon: 'success'
        })
      } else {
        Swal.fire({
          title: 'Fonnte Gateway Offline / Terputus',
          text: `Gagal mengirim via gateway otomatis. Anda dapat menggunakan tautan direct WhatsApp Web / App yang disediakan.`,
          icon: 'warning'
        })
      }
    } catch (err) {
      Swal.fire('Error', err.message, 'error')
    } finally {
      setTestingWa(false)
    }
  }

  if (isUnauthorized) {
    return (
      <div className="bg-white p-8 rounded-3xl shadow-lg border border-red-200 text-center max-w-lg mx-auto my-12 animate-fade-in">
        <h2 className="text-xl font-black text-red-600 mb-2">Akses Terbatas</h2>
        <p className="text-sm text-gray-600">
          Pengaturan Notifikasi WhatsApp hanya dapat diakses oleh Administrator Sistem.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-fade-in pb-16">
      {/* 1. HEADER BANNER PENGATURAN NOTIFIKASI */}
      <div className="bg-gradient-to-r from-[#1A3B2B] via-[#244f3b] to-[#1A3B2B] text-white p-5 sm:p-6 md:p-8 rounded-3xl shadow-xl relative overflow-hidden border border-green-800/60">
        <div className="absolute right-0 top-0 -mt-8 -mr-8 w-56 h-56 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute left-1/3 bottom-0 -mb-12 w-48 h-48 bg-emerald-400/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-orange-200 text-xs font-bold backdrop-blur-xs border border-white/15">
              <BellRing className="w-3.5 h-3.5 text-orange-400" />
              <span>Pengaturan Notifikasi Otomatis</span>
              <span className="bg-emerald-500 text-stone-900 text-[10px] font-black px-2 py-0.5 rounded-full uppercase">
                WhatsApp Gateway
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl md:text-3xl font-black tracking-tight text-white">
              Pengaturan Penerima Notifikasi Cuti &amp; Izin Keluar
            </h1>

            <p className="text-xs sm:text-sm text-green-100 max-w-2xl leading-relaxed">
              Atur pejabat, pengelola kepegawaian, atau petugas terkait yang menerima notifikasi WhatsApp otomatis saat{' '}
              <strong>pengajuan &amp; persetujuan cuti</strong> maupun <strong>Izin Keluar Kantor</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
            <button
              type="button"
              onClick={() => handleOpenAdd()}
              className="px-4 py-2.5 rounded-xl bg-[#B55A30] hover:bg-[#cf6a3b] text-white text-xs font-bold transition flex items-center gap-2 shadow-lg cursor-pointer active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>
                {activeMenu === 'persetujuan'
                  ? 'Tambah Pejabat Persetujuan'
                  : activeMenu === 'izin_keluar'
                  ? 'Tambah Penerima Izin Keluar'
                  : 'Tambah Penerima'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleOpenTest()}
              className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition flex items-center gap-2 border border-white/15 cursor-pointer active:scale-95"
            >
              <Send className="w-3.5 h-3.5 text-emerald-300" />
              <span className="hidden sm:inline">Uji Notifikasi</span>
            </button>

            <button
              type="button"
              onClick={() => {
                loadData()
                loadFonnteStatus()
                loadFonnteConfig()
              }}
              disabled={loading}
              className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition border border-white/15 cursor-pointer active:scale-95"
              title="Segarkan Data & Status Gateway"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* 2. 4 KARTU STATISTIK & STATUS GATEWAY */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Card 1: Status Gateway Fonnte */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-xs border border-gray-200 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                Status Gateway WA
              </span>
              <div className="flex items-center gap-2 mt-1">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    fonnteStatus.connected ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'
                  }`}
                />
                <span className="text-sm sm:text-base font-black text-gray-800">
                  {fonnteStatus.loading ? (
                    <span className="text-gray-400 text-xs">Memeriksa...</span>
                  ) : fonnteStatus.connected ? (
                    <span className="text-emerald-700">Terhubung</span>
                  ) : (
                    <span className="text-red-600">Terputus</span>
                  )}
                </span>
              </div>
            </div>
            <div
              className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                fonnteStatus.connected
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-red-50 text-red-700'
              }`}
            >
              <Smartphone className="w-5 h-5" />
            </div>
          </div>

          <div className="mt-3 pt-2 border-t border-gray-100 text-[10px] text-gray-500 flex items-center justify-between gap-2">
            <span className="truncate">Perangkat: {fonnteStatus.device}</span>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="font-bold text-[#B55A30]">Sisa: {fonnteStatus.quota}</span>
              <button
                type="button"
                onClick={handleOpenTokenModal}
                className="px-2 py-0.5 rounded-lg bg-orange-50 hover:bg-orange-100 text-[#B55A30] border border-orange-200 font-extrabold transition cursor-pointer inline-flex items-center gap-1"
                title="Atur Token Gateway Fonnte Terenkripsi"
              >
                <KeyRound className="w-3 h-3" />
                <span>Token</span>
              </button>
            </div>
          </div>
        </div>

        {/* Card 2: Total Penerima */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-xs border border-gray-200 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                Total Penerima
              </span>
              <span className="text-2xl sm:text-3xl font-black text-gray-800 mt-1 block">
                {stats.total}
              </span>
            </div>
            <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-gray-100 text-[10px] text-gray-500">
            Pejabat & Pengelola Terdaftar
          </div>
        </div>

        {/* Card 3: Penerima Aktif */}
        <div
          onClick={() => setFilterStatus(filterStatus === 'active' ? 'all' : 'active')}
          className={`bg-white p-4 sm:p-5 rounded-2xl shadow-xs border cursor-pointer transition hover:border-emerald-300 flex flex-col justify-between ${
            filterStatus === 'active' ? 'ring-2 ring-emerald-500 bg-emerald-50/20' : 'border-gray-200'
          }`}
        >
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">
                Penerima Aktif
              </span>
              <span className="text-2xl sm:text-3xl font-black text-emerald-700 mt-1 block">
                {stats.active}
              </span>
            </div>
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-gray-100 text-[10px] text-emerald-600 font-medium">
            Siap Menerima WA Otomatis
          </div>
        </div>

        {/* Card 4: Penerima Nonaktif / Jeda */}
        <div
          onClick={() => setFilterStatus(filterStatus === 'inactive' ? 'all' : 'inactive')}
          className={`bg-white p-4 sm:p-5 rounded-2xl shadow-xs border cursor-pointer transition hover:border-gray-400 flex flex-col justify-between ${
            filterStatus === 'inactive' ? 'ring-2 ring-gray-400 bg-gray-50/50' : 'border-gray-200'
          }`}
        >
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">
                Dijeda / Nonaktif
              </span>
              <span className="text-2xl sm:text-3xl font-black text-gray-500 mt-1 block">
                {stats.inactive}
              </span>
            </div>
            <div className="w-10 h-10 rounded-2xl bg-gray-100 text-gray-500 flex items-center justify-center shrink-0">
              <Power className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-gray-100 text-[10px] text-gray-400">
            Sementara Tidak Dikirim WA
          </div>
        </div>
      </div>

      {/* MENU KATEGORI PENERIMA NOTIFIKASI (CUTI & IZIN KELUAR KANTOR) */}
      <div className="bg-white p-2 sm:p-2.5 rounded-2xl shadow-xs border border-gray-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        <button
          type="button"
          onClick={() => handleSelectMenu('all')}
          className={`px-3.5 py-2.5 rounded-xl text-xs font-extrabold transition flex items-center justify-center gap-2 cursor-pointer ${
            activeMenu === 'all'
              ? 'bg-[#1A3B2B] text-white shadow-sm'
              : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
          }`}
        >
          <BellRing className="w-4 h-4 shrink-0" />
          <span>Semua Penerima ({stats.total})</span>
        </button>

        <button
          type="button"
          onClick={() => handleSelectMenu('pengajuan')}
          className={`px-3.5 py-2.5 rounded-xl text-xs font-extrabold transition flex items-center justify-center gap-2 cursor-pointer ${
            activeMenu === 'pengajuan'
              ? 'bg-[#B55A30] text-white shadow-sm'
              : 'bg-orange-50/60 text-orange-900 hover:bg-orange-100 border border-orange-200/70'
          }`}
        >
          <Send className="w-3.5 h-3.5 shrink-0" />
          <span>Pengajuan Cuti ({stats.pengajuanCount})</span>
        </button>

        <button
          type="button"
          onClick={() => handleSelectMenu('persetujuan')}
          className={`px-3.5 py-2.5 rounded-xl text-xs font-extrabold transition flex items-center justify-center gap-2 cursor-pointer ${
            activeMenu === 'persetujuan'
              ? 'bg-emerald-700 text-white shadow-sm'
              : 'bg-emerald-50/70 text-emerald-900 hover:bg-emerald-100 border border-emerald-200/70'
          }`}
        >
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>Persetujuan Cuti ({stats.persetujuanCount})</span>
        </button>

        <button
          type="button"
          onClick={() => handleSelectMenu('izin_keluar')}
          className={`px-3.5 py-2.5 rounded-xl text-xs font-extrabold transition flex items-center justify-center gap-2 cursor-pointer ${
            activeMenu === 'izin_keluar'
              ? 'bg-teal-700 text-white shadow-sm'
              : 'bg-teal-50/70 text-teal-900 hover:bg-teal-100 border border-teal-200/70'
          }`}
        >
          <DoorOpen className="w-4 h-4 shrink-0" />
          <span>Izin Keluar Kantor ({stats.izinKeluarCount})</span>
        </button>
      </div>

      {/* BANNER KHUSUS INFORMASI PENERIMA NOTIFIKASI IZIN KELUAR KANTOR */}
      {activeMenu === 'izin_keluar' && (
        <div
          className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            stats.izinKeluarCount > 0
              ? 'bg-teal-50/70 border-teal-200 text-teal-950'
              : 'bg-amber-50 border-amber-200 text-amber-950'
          }`}
        >
          <div className="flex items-start gap-3">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                stats.izinKeluarCount > 0 ? 'bg-teal-700 text-white' : 'bg-amber-600 text-white'
              }`}
            >
              <DoorOpen className="w-4 h-4" />
            </div>
            <div className="text-xs space-y-1">
              <div className="font-extrabold">
                Siapa Saja yang Menerima Notifikasi Izin Keluar Kantor?
              </div>
              {stats.izinKeluarCount > 0 ? (
                <p className="text-[11px] leading-relaxed text-teal-900">
                  Saat <strong>pengajuan baru</strong> masuk, WhatsApp dikirim otomatis ke{' '}
                  <strong>Pejabat Pemberi Izin yang dipilih pemohon</strong> (Ketua / Wakil Ketua / Atasan Langsung)
                  ditambah <strong>{stats.izinKeluarActiveCount} penerima aktif</strong> di daftar ini sesuai tahap &amp;
                  cakupan (<strong>Hakim</strong> / <strong>ASN</strong>). Saat <strong>disetujui</strong>, pemohon dan
                  penerima tahap <em>Persetujuan</em> ikut menerima pemberitahuan.
                </p>
              ) : (
                <p className="text-[11px] leading-relaxed text-amber-900">
                  Belum ada daftar penerima khusus <strong>Izin Keluar Kantor</strong> yang diatur. Saat ini sistem
                  memakai mode otomatis bawaan (Pejabat Pemberi Izin yang dipilih + Penerima Pengajuan Cuti aktif +
                  Petugas/Kepegawaian). Klik <strong>Tambah Penerima Izin Keluar</strong> atau edit penerima yang ada
                  untuk menentukan daftar resminya secara spesifik.
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleOpenAdd()}
            className="shrink-0 px-3.5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-extrabold transition flex items-center gap-1.5 cursor-pointer shadow-xs self-start sm:self-center"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Penerima</span>
          </button>
        </div>
      )}

      {/* 3. TOOLBAR FILTER & PENCARIAN */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-xs border border-gray-200 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Tab Filter */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setFilterStatus('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                filterStatus === 'all'
                  ? 'bg-[#1A3B2B] text-white shadow-xs'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Semua ({stats.total})
            </button>

            <button
              type="button"
              onClick={() => setFilterStatus('active')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                filterStatus === 'active'
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Aktif ({stats.active})</span>
            </button>

            <button
              type="button"
              onClick={() => setFilterStatus('inactive')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                filterStatus === 'inactive'
                  ? 'bg-gray-700 text-white shadow-xs'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Power className="w-3.5 h-3.5" />
              <span>Nonaktif ({stats.inactive})</span>
            </button>

            {activeMenu !== 'izin_keluar' && (
              <>
                <button
                  type="button"
                  onClick={() => setFilterStatus('pns')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                    filterStatus === 'pns'
                      ? 'bg-blue-700 text-white shadow-xs'
                      : 'bg-blue-50 text-blue-800 hover:bg-blue-100 border border-blue-200'
                  }`}
                >
                  <span>Khusus PNS ({stats.pnsCount})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setFilterStatus('pppk')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                    filterStatus === 'pppk'
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200'
                  }`}
                >
                  <span>Khusus PPPK ({stats.pppkCount})</span>
                </button>
              </>
            )}

            {(activeMenu === 'izin_keluar' || activeMenu === 'all') && (
              <>
                <button
                  type="button"
                  onClick={() => setFilterStatus('hakim')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                    filterStatus === 'hakim'
                      ? 'bg-teal-700 text-white shadow-xs'
                      : 'bg-teal-50 text-teal-800 hover:bg-teal-100 border border-teal-200'
                  }`}
                >
                  <span>Khusus Hakim ({stats.hakimCount})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setFilterStatus('asn')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                    filterStatus === 'asn'
                      ? 'bg-cyan-700 text-white shadow-xs'
                      : 'bg-cyan-50 text-cyan-800 hover:bg-cyan-100 border border-cyan-200'
                  }`}
                >
                  <span>Khusus ASN ({stats.asnCount})</span>
                </button>
              </>
            )}
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari nama, jabatan, WA, NIP..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-gray-300 focus:outline-hidden focus:ring-2 focus:ring-[#1A3B2B] focus:border-transparent"
            />
          </div>
        </div>
      </div>

      {/* 4. TABEL DAFTAR PENERIMA NOTIFIKASI */}
      <div className="bg-white rounded-2xl shadow-xs border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BellRing className="w-4 h-4 text-[#B55A30]" />
            <h3 className="font-extrabold text-sm text-gray-800">
              {activeMenu === 'persetujuan'
                ? `Daftar Pejabat Penerima Persetujuan Cuti (${filteredData.length} Orang)`
                : activeMenu === 'pengajuan'
                ? `Daftar Penerima Notifikasi Pengajuan Cuti (${filteredData.length} Orang)`
                : activeMenu === 'izin_keluar'
                ? `Daftar Penerima Notifikasi Izin Keluar Kantor (${filteredData.length} Orang)`
                : `Daftar Penerima Notifikasi WhatsApp (${filteredData.length} Orang)`}
            </h3>
          </div>
          <span className="text-[11px] text-gray-500">
            {activeMenu === 'persetujuan'
              ? 'Diberitahu otomatis saat permohonan cuti disetujui'
              : activeMenu === 'pengajuan'
              ? 'Diberitahu otomatis saat ada pengajuan cuti baru'
              : activeMenu === 'izin_keluar'
              ? 'Diberitahu otomatis untuk permohonan & keputusan Izin Keluar Kantor'
              : 'Notifikasi otomatis untuk Cuti & Izin Keluar Kantor'}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-gray-50/80 border-b border-gray-200 text-gray-600 font-extrabold uppercase tracking-wider text-[10px]">
                <th className="py-3 px-3 text-center w-10">No</th>
                <th className="py-3 px-3">Nama Penerima & NIP</th>
                <th className="py-3 px-3">Jabatan / Peran</th>
                <th className="py-3 px-3">Nomor WhatsApp</th>
                <th className="py-3 px-3 text-center">Jenis & Cakupan Notif</th>
                <th className="py-3 px-3 text-center">Status Notif</th>
                <th className="py-3 px-3 text-center w-36">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-700">
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-gray-400">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-gray-400" />
                    <span>Memuat daftar penerima notifikasi...</span>
                  </td>
                </tr>
              ) : filteredData.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-gray-400">
                    <div className="max-w-sm mx-auto space-y-2">
                      <Bell className="w-8 h-8 text-gray-300 mx-auto" />
                      <div className="font-bold text-gray-600">Tidak ada penerima ditemukan</div>
                      <p className="text-[11px] text-gray-400">
                        Tidak ada data yang cocok dengan kriteria pencarian atau filter yang dipilih.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredData.map((item, idx) => {
                  const rawWa = (item.no_hp || '').replace(/\D/g, '')
                  const waNumber = rawWa.startsWith('0') ? '62' + rawWa.slice(1) : (rawWa.startsWith('8') ? '62' + rawWa : rawWa)
                  const waDirectLink = `https://api.whatsapp.com/send?phone=${waNumber}`

                  return (
                    <tr
                      key={item.id}
                      className={`hover:bg-orange-50/30 transition ${
                        item.is_active === false ? 'opacity-65 bg-gray-50/50' : ''
                      }`}
                    >
                      <td className="py-3 px-3 text-center font-bold text-gray-400">{idx + 1}</td>

                      {/* Nama & NIP */}
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-xs shrink-0 ${
                              item.is_active !== false
                                ? 'bg-[#1A3B2B] text-white'
                                : 'bg-gray-300 text-gray-600'
                            }`}
                          >
                            {(item.nama || 'P').charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-extrabold text-gray-800 flex items-center gap-1.5">
                              <span>{item.nama}</span>
                              {item.is_active !== false && (
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                              )}
                            </div>
                            <div className="font-mono text-[10px] text-gray-400">
                              {item.nip ? `NIP. ${item.nip}` : 'Penerima Kustom'}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Jabatan */}
                      <td className="py-3 px-3 font-medium text-gray-700">
                        {item.jabatan}
                      </td>

                      {/* Nomor WhatsApp */}
                      <td className="py-3 px-3 font-mono font-bold text-xs">
                        <a
                          href={waDirectLink}
                          target="_blank"
                          rel="noreferrer"
                          className="text-emerald-700 hover:text-emerald-900 flex items-center gap-1.5 hover:underline"
                          title="Buka Chat WhatsApp"
                        >
                          <Smartphone className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>{item.no_hp}</span>
                          <ExternalLink className="w-3 h-3 text-gray-400 shrink-0" />
                        </a>
                      </td>

                      {/* Jenis & Cakupan Notifikasi */}
                      <td className="py-3 px-3 text-center space-y-1.5">
                        {item.cuti_enabled !== false && (
                          <div className="space-y-1">
                            <div>
                              <span
                                className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider border ${
                                  item.tahap_notif === 'persetujuan'
                                    ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                                    : item.tahap_notif === 'keduanya'
                                    ? 'bg-purple-100 text-purple-900 border-purple-300'
                                    : 'bg-orange-100 text-orange-900 border-orange-300'
                                }`}
                              >
                                {item.tahap_notif === 'persetujuan'
                                  ? 'Persetujuan Cuti'
                                  : item.tahap_notif === 'keduanya'
                                  ? 'Cuti: Pengajuan & Persetujuan'
                                  : 'Pengajuan Cuti'}
                              </span>
                            </div>
                            <div>
                              <span
                                className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border ${
                                  (item.cakupan_pegawai || 'semua') === 'pns'
                                    ? 'bg-blue-50 text-blue-800 border-blue-200'
                                    : (item.cakupan_pegawai || 'semua') === 'pppk'
                                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                                    : 'bg-gray-50 text-gray-700 border-gray-200'
                                }`}
                              >
                                {(item.cakupan_pegawai || 'semua') === 'pns'
                                  ? 'Khusus PNS'
                                  : (item.cakupan_pegawai || 'semua') === 'pppk'
                                  ? 'Khusus PPPK'
                                  : 'Semua (PNS & PPPK)'}
                              </span>
                            </div>
                          </div>
                        )}

                        {item.izin_keluar_enabled && (
                          <div className="space-y-1 pt-0.5">
                            <div>
                              <span className="inline-block px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider border bg-teal-100 text-teal-900 border-teal-300">
                                {item.izin_keluar_tahap === 'persetujuan'
                                  ? 'Izin Keluar: Persetujuan'
                                  : item.izin_keluar_tahap === 'keduanya'
                                  ? 'Izin Keluar: Pengajuan & Persetujuan'
                                  : 'Izin Keluar: Pengajuan'}
                              </span>
                            </div>
                            <div>
                              <span
                                className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border ${
                                  (item.izin_keluar_cakupan || 'semua') === 'hakim'
                                    ? 'bg-teal-50 text-teal-800 border-teal-200'
                                    : (item.izin_keluar_cakupan || 'semua') === 'asn'
                                    ? 'bg-cyan-50 text-cyan-800 border-cyan-200'
                                    : 'bg-gray-50 text-gray-700 border-gray-200'
                                }`}
                              >
                                {(item.izin_keluar_cakupan || 'semua') === 'hakim'
                                  ? 'Khusus Hakim'
                                  : (item.izin_keluar_cakupan || 'semua') === 'asn'
                                  ? 'Khusus ASN'
                                  : 'Hakim & ASN'}
                              </span>
                            </div>
                          </div>
                        )}
                      </td>

                      {/* Switch Status Aktif */}
                      <td className="py-3 px-3 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggle(item)}
                          className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                            item.is_active !== false ? 'bg-emerald-600' : 'bg-gray-300'
                          }`}
                          title={`Klik untuk ${item.is_active !== false ? 'menonaktifkan' : 'mengaktifkan'}`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                              item.is_active !== false ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                        <div className="text-[9px] font-bold text-gray-400 mt-0.5">
                          {item.is_active !== false ? 'Aktif' : 'Jeda'}
                        </div>
                      </td>

                      {/* Aksi */}
                      <td className="py-3 px-3 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenTest(item)}
                            className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 transition cursor-pointer active:scale-95"
                            title="Kirim Pesan Uji Coba WA"
                          >
                            <Send className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleOpenEdit(item)}
                            className="p-1.5 rounded-lg bg-orange-50 hover:bg-orange-100 text-[#B55A30] transition cursor-pointer active:scale-95"
                            title="Edit Data Penerima"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(item)}
                            className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 transition cursor-pointer active:scale-95"
                            title="Hapus Penerima"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. PRATINJAU FORMAT PESAN NOTIFIKASI & ALUR KERJA */}
      <div className="space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Pratinjau WhatsApp Bubble 1: Pengajuan Cuti */}
          <div className="bg-[#EFEAE2] rounded-3xl p-5 border border-amber-200/60 shadow-sm space-y-3">
            <div className="flex items-center justify-between border-b border-black/10 pb-2.5 gap-2">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#B55A30]" />
                <span className="text-xs font-black text-gray-800">
                  Pratinjau Notifikasi Pengajuan Cuti
                </span>
              </div>
              <span className="text-[10px] bg-[#B55A30] text-white font-bold px-2.5 py-0.5 rounded-full shrink-0">
                Pengajuan Baru
              </span>
            </div>

            <div className="bg-white rounded-2xl p-4 shadow-xs text-xs space-y-2 font-sans border border-black/5 relative">
              <div className="font-bold text-emerald-950 flex items-center gap-1">
                <span>🔔</span>
                <span>*NOTIFIKASI PENGAJUAN CUTI (KlikCuti)*</span>
              </div>
              <div className="text-[11px] text-gray-500 italic">_{namaInstansi}_</div>

              <div className="pt-1 text-gray-700 leading-relaxed space-y-1">
                <p>Assalamu&apos;alaikum Wr. Wb.</p>
                <p>Diberitahukan bahwa terdapat pengajuan permohonan cuti baru:</p>
                <div className="bg-gray-50 p-2.5 rounded-xl border border-gray-100 font-mono text-[11px] space-y-0.5 text-gray-800">
                  <div>👤 <strong>*Atas Nama:*</strong> Budi Santoso, S.Kom.</div>
                  <div>🆔 <strong>*NIP:*</strong> 199001012022031005</div>
                  <div>📋 <strong>*Jenis Cuti:*</strong> Cuti Tahunan</div>
                  <div>⏳ <strong>*Lama Cuti:*</strong> 2 Hari Kerja</div>
                  <div>📅 <strong>*Pelaksanaan:*</strong> 20-11-2026 s/d 21-11-2026</div>
                </div>
                <p className="text-[11px] text-gray-600 pt-1">
                  Mohon berkenan untuk melakukan verifikasi pada aplikasi KlikCuti. Terima kasih.
                </p>
              </div>

              <div className="text-right text-[9px] text-gray-400 pt-1">
                {previewTime} ✓✓
              </div>
            </div>
          </div>

          {/* Pratinjau WhatsApp Bubble 2: Persetujuan / Keputusan Cuti Disetujui */}
          <div className="bg-[#EFEAE2] rounded-3xl p-5 border border-emerald-200/80 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between border-b border-black/10 pb-2.5 gap-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                <span className="text-xs font-black text-gray-800">
                  Pratinjau Notifikasi Persetujuan Cuti
                </span>
              </div>
              <div className="inline-flex rounded-full bg-white/80 p-0.5 border border-black/10 text-[10px] font-bold">
                <button
                  type="button"
                  onClick={() => setPreviewPersetujuanTarget('pejabat')}
                  className={`px-2.5 py-0.5 rounded-full transition cursor-pointer ${
                    previewPersetujuanTarget === 'pejabat'
                      ? 'bg-[#1A3B2B] text-white shadow-2xs'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Untuk Pejabat
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewPersetujuanTarget('pemohon')}
                  className={`px-2.5 py-0.5 rounded-full transition cursor-pointer ${
                    previewPersetujuanTarget === 'pemohon'
                      ? 'bg-emerald-700 text-white shadow-2xs'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Untuk Pemohon
                </button>
              </div>
            </div>

            {previewPersetujuanTarget === 'pejabat' ? (
              <div className="bg-white rounded-2xl p-4 shadow-xs text-xs space-y-2 font-sans border border-emerald-200/60 relative">
                <div className="font-bold text-emerald-950 flex items-center gap-1">
                  <span>✅</span>
                  <span>*PEMBERITAHUAN CUTI DISETUJUI (KlikCuti)*</span>
                </div>
                <div className="text-[11px] text-gray-500 italic">_{namaInstansi}_</div>

                <div className="pt-1 text-gray-700 leading-relaxed space-y-1">
                  <p>Assalamu&apos;alaikum Wr. Wb.</p>
                  <p>
                    Diberitahukan bahwa permohonan cuti pegawai berikut telah <strong>*DISETUJUI*</strong>:
                  </p>
                  <div className="bg-emerald-50/50 p-2.5 rounded-xl border border-emerald-100 font-mono text-[11px] space-y-0.5 text-gray-800">
                    <div>👤 <strong>*Nama Pegawai:*</strong> Budi Santoso, S.Kom.</div>
                    <div>🆔 <strong>*NIP:*</strong> 199001012022031005</div>
                    <div>📋 <strong>*Jenis Cuti:*</strong> Cuti Tahunan</div>
                    <div>⏳ <strong>*Lama Cuti:*</strong> 2 Hari Kerja</div>
                    <div>📅 <strong>*Pelaksanaan:*</strong> 20-11-2026 s/d 21-11-2026</div>
                    <div>📄 <strong>*Nomor Surat:*</strong> 012/KPA/KP5.3/XI/2026</div>
                    <div>💬 <strong>*Catatan:*</strong> Disetujui sesuai jadwal kerja</div>
                  </div>
                  <p className="text-[11px] text-gray-600 pt-1">
                    Pemberitahuan ini dikirim otomatis kepada Pejabat Penerima Persetujuan Cuti. Terima kasih.
                  </p>
                </div>

                <div className="text-right text-[9px] text-gray-400 pt-1">
                  {previewTime} ✓✓
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-4 shadow-xs text-xs space-y-2 font-sans border border-emerald-200/60 relative">
                <div className="font-bold text-emerald-950 flex items-center gap-1">
                  <span>🔔</span>
                  <span>*NOTIFIKASI KEPUTUSAN CUTI (KlikCuti)*</span>
                </div>
                <div className="text-[11px] text-gray-500 italic">_{namaInstansi}_</div>

                <div className="pt-1 text-gray-700 leading-relaxed space-y-1">
                  <p>Assalamu&apos;alaikum Wr. Wb.</p>
                  <p>
                    Yth. <strong>*Budi Santoso, S.Kom.*</strong>
                    <br />
                    NIP: 199001012022031005
                  </p>
                  <p className="text-[11px]">
                    Permohonan cuti Anda telah diproses dengan keputusan:
                  </p>
                  <div className="bg-emerald-50/50 p-2.5 rounded-xl border border-emerald-100 font-mono text-[11px] space-y-0.5 text-gray-800">
                    <div>📌 <strong>*Status Keputusan:*</strong> *DISETUJUI* ✅</div>
                    <div>📋 <strong>*Jenis Cuti:*</strong> Cuti Tahunan</div>
                    <div>⏳ <strong>*Lama Cuti:*</strong> 2 Hari Kerja</div>
                    <div>📅 <strong>*Pelaksanaan:*</strong> 20-11-2026 s/d 21-11-2026</div>
                    <div>📄 <strong>*Nomor Surat:*</strong> 012/KPA/KP5.3/XI/2026</div>
                    <div>💬 <strong>*Catatan / Pertimbangan:*</strong> Disetujui sesuai jadwal kerja</div>
                  </div>
                  <p className="text-[11px] text-gray-600 pt-1">
                    ℹ️ <strong>*Keterangan:*</strong> Permohonan cuti Anda telah DISETUJUI oleh Pejabat Berwenang dan formulir cuti telah ditandatangani secara digital.
                    <br />
                    Silakan cek surat cuti anda pada Aplikasi SIKEP menu Cuti &amp; Izin. Terima kasih.
                  </p>
                </div>

                <div className="text-right text-[9px] text-gray-400 pt-1">
                  {previewTime} ✓✓
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Pratinjau WhatsApp Bubble 3: Notifikasi Izin Keluar Kantor */}
        <div className="bg-[#EFEAE2] rounded-3xl p-5 border border-teal-200/80 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between border-b border-black/10 pb-2.5 gap-2">
            <div className="flex items-center gap-2">
              <DoorOpen className="w-4 h-4 text-teal-800" />
              <span className="text-xs font-black text-gray-800">
                Pratinjau Notifikasi Izin Keluar Kantor
              </span>
            </div>
            <div className="inline-flex rounded-full bg-white/80 p-0.5 border border-black/10 text-[10px] font-bold">
              <button
                type="button"
                onClick={() => setPreviewIzinMode('pengajuan')}
                className={`px-2.5 py-0.5 rounded-full transition cursor-pointer ${
                  previewIzinMode === 'pengajuan'
                    ? 'bg-teal-700 text-white shadow-2xs'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Pengajuan Masuk
              </button>
              <button
                type="button"
                onClick={() => setPreviewIzinMode('persetujuan')}
                className={`px-2.5 py-0.5 rounded-full transition cursor-pointer ${
                  previewIzinMode === 'persetujuan'
                    ? 'bg-emerald-700 text-white shadow-2xs'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Keputusan Disetujui
              </button>
            </div>
          </div>

          {previewIzinMode === 'pengajuan' ? (
            <div className="bg-white rounded-2xl p-4 shadow-xs text-xs space-y-2 font-sans border border-teal-200/60 relative">
              <div className="font-bold text-teal-950 flex items-center gap-1">
                <span>🔔</span>
                <span>*NOTIFIKASI PENGAJUAN IZIN KELUAR HAKIM (KlikCuti)*</span>
              </div>
              <div className="text-[11px] text-gray-500 italic">_{namaInstansi}_</div>

              <div className="pt-1 text-gray-700 leading-relaxed space-y-1">
                <p>Assalamu&apos;alaikum Wr. Wb.</p>
                <p>
                  Diberitahukan terdapat permohonan <strong>*Izin Keluar Kantor (Hakim)*</strong> baru:
                </p>
                <div className="bg-teal-50/50 p-2.5 rounded-xl border border-teal-100 font-mono text-[11px] space-y-0.5 text-gray-800">
                  <div>👤 <strong>*Pemohon:*</strong> Drs. H. Ridwan Hakim, M.H.</div>
                  <div>🆔 <strong>*NIP:*</strong> 197906122005021007</div>
                  <div>📅 <strong>*Tanggal:*</strong> 20-11-2026</div>
                  <div>⏰ <strong>*Waktu:*</strong> 10:00 s/d 12:00 WIB</div>
                  <div>📝 <strong>*Untuk Keperluan:*</strong> Keperluan mendadak keluarga</div>
                  <div>✍️ <strong>*Pejabat Pemberi Izin:*</strong> Ketua Pengadilan Agama</div>
                </div>
                <p className="text-[11px] text-gray-600 pt-1">
                  Mohon berkenan untuk melakukan verifikasi &amp; persetujuan pada Panel Admin aplikasi KlikCuti. Terima kasih.
                </p>
              </div>

              <div className="text-right text-[9px] text-gray-400 pt-1">
                {previewTime} ✓✓
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-4 shadow-xs text-xs space-y-2 font-sans border border-emerald-200/60 relative">
              <div className="font-bold text-emerald-950 flex items-center gap-1">
                <span>✅</span>
                <span>*PEMBERITAHUAN IZIN KELUAR DISETUJUI (KlikCuti)*</span>
              </div>
              <div className="text-[11px] text-gray-500 italic">_{namaInstansi}_</div>

              <div className="pt-1 text-gray-700 leading-relaxed space-y-1">
                <p>Assalamu&apos;alaikum Wr. Wb.</p>
                <p>
                  Diberitahukan bahwa permohonan <strong>*Izin Keluar Kantor (Hakim)*</strong> berikut telah <strong>*DISETUJUI*</strong>:
                </p>
                <div className="bg-emerald-50/50 p-2.5 rounded-xl border border-emerald-100 font-mono text-[11px] space-y-0.5 text-gray-800">
                  <div>👤 <strong>*Pemohon:*</strong> Drs. H. Ridwan Hakim, M.H.</div>
                  <div>🆔 <strong>*NIP:*</strong> 197906122005021007</div>
                  <div>📅 <strong>*Tanggal Izin:*</strong> 20-11-2026</div>
                  <div>⏰ <strong>*Waktu:*</strong> 10:00 s/d 12:00 WIB</div>
                  <div>📝 <strong>*Keperluan:*</strong> Keperluan mendadak keluarga</div>
                  <div>✍️ <strong>*Pejabat Pemberi Izin:*</strong> Ketua Pengadilan Agama</div>
                </div>
                <p className="text-[11px] text-gray-600 pt-1">
                  Pemberitahuan ini dikirim otomatis kepada penerima notifikasi Izin Keluar Kantor. Terima kasih.
                </p>
              </div>

              <div className="text-right text-[9px] text-gray-400 pt-1">
                {previewTime} ✓✓
              </div>
            </div>
          )}
        </div>

        {/* Alur Kerja Pengiriman Notifikasi */}
        <div className="bg-white rounded-3xl p-5 border border-gray-200 shadow-sm space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-2.5">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-[#B55A30]" />
              <span className="text-xs font-black text-gray-800">
                Cara Kerja Pengiriman Notifikasi KlikCuti
              </span>
            </div>
            <button
              type="button"
              onClick={handleOpenTokenModal}
              className="px-3 py-1.5 rounded-xl bg-orange-50 hover:bg-orange-100 border border-orange-200 text-[11px] text-[#B55A30] flex items-center gap-2 transition cursor-pointer"
              title="Klik untuk mengatur atau mengganti Token Gateway Fonnte"
            >
              <KeyRound className="w-3.5 h-3.5 shrink-0" />
              <span>Token Gateway:</span>
              <span className="font-bold font-mono">
                {tokenConfig.configured
                  ? `${tokenConfig.source === 'panel_admin' ? 'Panel Admin (Terenkripsi)' : 'Server Secret'} • ${tokenConfig.maskedToken}`
                  : 'Belum Disetel — Atur Sekarang'}
              </span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-gray-600 pt-1">
            <div className="flex items-start gap-2.5">
              <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 font-black text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                1
              </div>
              <div>
                <strong className="text-gray-800">Pengajuan &amp; Keputusan Cuti / Izin Keluar:</strong> Notifikasi otomatis dipicu saat pegawai mengajukan cuti atau izin keluar kantor maupun saat admin menyimpannya sebagai <strong>Disetujui</strong>.
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 font-black text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                2
              </div>
              <div>
                <strong className="text-gray-800">Penyaringan Penerima Aktif:</strong> Sistem memfilter penerima berstatus <strong>Aktif</strong> sesuai layanan (Cuti / Izin Keluar Kantor), tahap (Pengajuan / Persetujuan), dan cakupannya (PNS/PPPK atau Hakim/ASN).
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 font-black text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                3
              </div>
              <div>
                <strong className="text-gray-800">Pengiriman Otomatis via Gateway:</strong> Sistem mengirim pesan melalui Fonnte API ke WhatsApp pemohon dan pejabat terkait dalam hitungan detik.
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 font-black text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                4
              </div>
              <div>
                <strong className="text-gray-800">Fallback Langsung (Anti Gagal):</strong> Jika gateway terputus, sistem menampilkan tombol <strong>WhatsApp Web/App</strong> per penerima (pemohon dan pejabat).
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 6. MODAL TAMBAH / EDIT PENERIMA NOTIFIKASI */}
      {isModalOpen && createPortal(
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsModalOpen(false)
          }}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 border border-gray-100 max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center border-b pb-3 shrink-0">
              <div className="flex items-center gap-2">
                <BellRing className="w-5 h-5 text-[#B55A30]" />
                <h3 className="text-base font-black text-gray-800">
                  {editingId ? 'Edit Penerima Notifikasi' : 'Tambah Penerima Notifikasi Baru'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Pilihan Mode Input */}
            <div className="flex rounded-xl bg-gray-100 p-1 shrink-0 text-xs font-bold">
              <button
                type="button"
                onClick={() => setModalMode('pilih')}
                className={`flex-1 py-1.5 rounded-lg transition cursor-pointer ${
                  modalMode === 'pilih'
                    ? 'bg-white text-gray-800 shadow-xs'
                    : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                Pilih dari Master Pegawai
              </button>
              <button
                type="button"
                onClick={() => setModalMode('manual')}
                className={`flex-1 py-1.5 rounded-lg transition cursor-pointer ${
                  modalMode === 'manual'
                    ? 'bg-white text-gray-800 shadow-xs'
                    : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                Input Manual / Kustom
              </button>
            </div>

            <form onSubmit={handleSave} className="flex-1 overflow-y-auto custom-scrollbar space-y-3.5 pr-1 text-xs">
              {/* Dropdown Pegawai jika Mode Pilih */}
              {modalMode === 'pilih' && (
                <div>
                  <label className="block font-bold text-gray-700 mb-1">
                    Pilih Pegawai dari Master Data *
                  </label>
                  <select
                    value={formData.nip}
                    onChange={handleSelectPegawai}
                    className="w-full p-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-[#B55A30] bg-white text-xs"
                  >
                    <option value="">-- Pilih Pegawai dari Master Data --</option>
                    {pegawaiList.map(p => (
                      <option key={p.nip} value={p.nip}>
                        {p.nama_pegawai} ({p.jabatan}) - {p.jenis_kepegawaian}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Nama Lengkap */}
              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Nama Lengkap Penerima *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Abdul Kodir, S.Ag., M.M."
                  value={formData.nama}
                  onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-[#B55A30] bg-white text-xs"
                />
              </div>

              {/* Jabatan / Peran */}
              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Jabatan / Peran Kepegawaian *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Sekretaris / Analis SDMA Ahli Muda"
                  value={formData.jabatan}
                  onChange={(e) => setFormData({ ...formData, jabatan: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-[#B55A30] bg-white text-xs"
                />
              </div>

              {/* NIP Pegawai (Opsional) */}
              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  NIP Pegawai <span className="text-gray-400 font-normal">(Opsional)</span>
                </label>
                <input
                  type="text"
                  placeholder="Contoh: 197303221998031004"
                  value={formData.nip}
                  onChange={(e) => setFormData({ ...formData, nip: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-[#B55A30] bg-white text-xs font-mono"
                />
              </div>

              {/* Nomor WhatsApp */}
              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Nomor WhatsApp Aktif *
                </label>
                <div className="relative">
                  <Smartphone className="w-4 h-4 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="Contoh: 085232575331 atau 6285232575331"
                    value={formData.no_hp}
                    onChange={(e) => setFormData({ ...formData, no_hp: e.target.value })}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-[#B55A30] bg-white text-xs font-mono font-bold text-gray-800"
                  />
                </div>
                <span className="text-[10px] text-gray-400 mt-0.5 block">
                  Format Indonesia: diawali 08... atau 628...
                </span>
              </div>

              {/* Pengaturan Layanan Notifikasi: Cuti & Izin Keluar Kantor */}
              <div className="space-y-3 pt-1">
                <label className="block font-bold text-gray-700">
                  Layanan &amp; Jenis Pemberitahuan yang Diterima *
                </label>

                {/* Kartu 1: Notifikasi Cuti */}
                <div
                  className={`p-3 rounded-2xl border transition space-y-2.5 ${
                    formData.cuti_enabled
                      ? 'bg-orange-50/40 border-orange-300'
                      : 'bg-gray-50 border-gray-200 opacity-80'
                  }`}
                >
                  <label className="flex items-center justify-between cursor-pointer">
                    <div className="flex items-center gap-2">
                      <Send className="w-4 h-4 text-[#B55A30]" />
                      <div>
                        <div className="font-extrabold text-gray-800 text-xs">Notifikasi Cuti Pegawai</div>
                        <div className="text-[10px] text-gray-500">
                          Pengajuan cuti baru dan/atau pemberitahuan saat cuti disetujui
                        </div>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={Boolean(formData.cuti_enabled)}
                      onChange={(e) => setFormData({ ...formData, cuti_enabled: e.target.checked })}
                      className="w-4 h-4 rounded text-[#B55A30] focus:ring-[#B55A30] cursor-pointer"
                    />
                  </label>

                  {formData.cuti_enabled && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t border-orange-200/70">
                      <div>
                        <label className="block font-bold text-[10px] text-gray-600 mb-1">
                          Tahap Notif Cuti
                        </label>
                        <select
                          value={formData.tahap_notif}
                          onChange={(e) => setFormData({ ...formData, tahap_notif: e.target.value })}
                          className="w-full p-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-[#B55A30] bg-white text-xs font-bold"
                        >
                          <option value="pengajuan">📋 Pengajuan Cuti Baru</option>
                          <option value="persetujuan">✅ Keputusan Disetujui</option>
                          <option value="keduanya">🔔 Keduanya</option>
                        </select>
                      </div>

                      <div>
                        <label className="block font-bold text-[10px] text-gray-600 mb-1">
                          Cakupan Pegawai Cuti
                        </label>
                        <select
                          value={formData.cakupan_pegawai}
                          onChange={(e) => setFormData({ ...formData, cakupan_pegawai: e.target.value })}
                          className="w-full p-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-[#B55A30] bg-white text-xs font-bold"
                        >
                          <option value="semua">Semua (PNS &amp; PPPK)</option>
                          <option value="pns">Khusus PNS</option>
                          <option value="pppk">Khusus PPPK</option>
                        </select>
                      </div>
                    </div>
                  )}
                </div>

                {/* Kartu 2: Notifikasi Izin Keluar Kantor */}
                <div
                  className={`p-3 rounded-2xl border transition space-y-2.5 ${
                    formData.izin_keluar_enabled
                      ? 'bg-teal-50/50 border-teal-300'
                      : 'bg-gray-50 border-gray-200 opacity-85'
                  }`}
                >
                  <label className="flex items-center justify-between cursor-pointer">
                    <div className="flex items-center gap-2">
                      <DoorOpen className="w-4 h-4 text-teal-700" />
                      <div>
                        <div className="font-extrabold text-gray-800 text-xs">
                          Notifikasi Izin Keluar Kantor
                        </div>
                        <div className="text-[10px] text-gray-500">
                          Pengajuan &amp; persetujuan Izin Keluar Kantor (Hakim / ASN)
                        </div>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={Boolean(formData.izin_keluar_enabled)}
                      onChange={(e) =>
                        setFormData({ ...formData, izin_keluar_enabled: e.target.checked })
                      }
                      className="w-4 h-4 rounded text-teal-700 focus:ring-teal-700 cursor-pointer"
                    />
                  </label>

                  {formData.izin_keluar_enabled && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t border-teal-200/70">
                      <div>
                        <label className="block font-bold text-[10px] text-gray-600 mb-1">
                          Tahap Notif Izin Keluar
                        </label>
                        <select
                          value={formData.izin_keluar_tahap}
                          onChange={(e) =>
                            setFormData({ ...formData, izin_keluar_tahap: e.target.value })
                          }
                          className="w-full p-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-700 bg-white text-xs font-bold"
                        >
                          <option value="pengajuan">🚪 Pengajuan Izin Keluar Baru</option>
                          <option value="persetujuan">✅ Saat Izin Disetujui</option>
                          <option value="keduanya">🔔 Keduanya (Pengajuan &amp; Disetujui)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block font-bold text-[10px] text-gray-600 mb-1">
                          Cakupan Pemohon Izin Keluar
                        </label>
                        <select
                          value={formData.izin_keluar_cakupan}
                          onChange={(e) =>
                            setFormData({ ...formData, izin_keluar_cakupan: e.target.value })
                          }
                          className="w-full p-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-700 bg-white text-xs font-bold"
                        >
                          <option value="semua">Semua (Hakim &amp; ASN)</option>
                          <option value="hakim">Khusus Hakim Saja</option>
                          <option value="asn">Khusus ASN Saja</option>
                        </select>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Checkbox Status Aktif */}
              <div className="bg-gray-50 p-3 rounded-2xl border border-gray-200 flex items-center justify-between">
                <div>
                  <div className="font-bold text-gray-800 text-xs">Aktifkan Notifikasi WhatsApp</div>
                  <div className="text-[10px] text-gray-500">
                    Kirimkan pesan WA otomatis sesuai layanan yang dicentang di atas
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                  className="w-5 h-5 rounded-md text-[#1A3B2B] focus:ring-[#B55A30] cursor-pointer"
                />
              </div>

              {/* Tombol Simpan & Batal */}
              <div className="flex gap-2 pt-3 shrink-0">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-[#1A3B2B] hover:bg-[#2D5A46] text-white py-3 rounded-xl font-bold text-xs shadow-md transition active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                >
                  {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                  <span>{editingId ? 'Simpan Perubahan' : 'Tambahkan Penerima'}</span>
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
        </div>,
        document.body
      )}

      {/* 7. MODAL UJI COBA PENGIRIMAN NOTIFIKASI WA */}
      {isTestModalOpen && createPortal(
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsTestModalOpen(false)
          }}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-gray-100 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center border-b pb-3">
              <div className="flex items-center gap-2">
                <Send className="w-5 h-5 text-emerald-700" />
                <h3 className="text-base font-black text-gray-800">
                  Uji Coba Pengiriman Notifikasi WA
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsTestModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Pilih Target Penerima Uji Coba:
                </label>
                <select
                  value={testTarget?.id || ''}
                  onChange={(e) => {
                    const sel = penerimaList.find(p => String(p.id) === e.target.value)
                    setTestTarget(sel || null)
                    setTestResult(null)
                  }}
                  className="w-full p-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-[#B55A30] bg-white text-xs font-bold"
                >
                  {penerimaList.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.nama} ({p.jabatan}) - {p.no_hp} {p.is_active === false ? '(Nonaktif)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              {testTarget && (
                <div className="bg-gray-50 p-3.5 rounded-2xl border border-gray-200 space-y-1.5">
                  <div className="font-bold text-gray-800 flex items-center justify-between">
                    <span>{testTarget.nama}</span>
                    <span className="text-[10px] font-mono text-emerald-700 font-black">
                      {testTarget.no_hp}
                    </span>
                  </div>
                  <div className="text-[11px] text-gray-500">{testTarget.jabatan}</div>
                </div>
              )}

              {/* Status Hasil Tes */}
              {testResult && (
                <div
                  className={`p-3.5 rounded-2xl border text-xs space-y-1.5 ${
                    testResult.success
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                      : 'bg-amber-50 border-amber-300 text-amber-900'
                  }`}
                >
                  <div className="font-extrabold flex items-center gap-1.5">
                    {testResult.success ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                        <span>Fonnte Gateway Berhasil Mengirim Pesan!</span>
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="w-4 h-4 text-amber-700" />
                        <span>Fonnte Gateway Belum Tersambung</span>
                      </>
                    )}
                  </div>
                  <p className="text-[11px] leading-relaxed">
                    {testResult.success
                      ? `Pesan uji telah dikirim ke WhatsApp ${testResult.noHp}. Silakan periksa ponsel penerima.`
                      : `Gateway otomatis tidak tersambung. Anda dapat menggunakan tautan langsung di bawah untuk membuka WhatsApp Web/Direct.`}
                  </p>

                  <a
                    href={testResult.waUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-3 py-1.5 rounded-xl text-xs transition shadow-xs mt-1"
                  >
                    <span>📲 Buka via WhatsApp Direct</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}

              <div className="pt-2 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handleRunTest}
                  disabled={testingWa}
                  className="w-full bg-[#1A3B2B] hover:bg-[#2D5A46] text-white py-3 rounded-xl font-bold text-xs shadow-md transition active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                >
                  {testingWa ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-emerald-300" />
                      <span>Mengirim Notifikasi Uji Coba...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Kirim Uji Coba via Fonnte Gateway</span>
                    </>
                  )}
                </button>

                {testTarget && (
                  <a
                    href={`https://api.whatsapp.com/send?phone=${(testTarget.no_hp || '').replace(/\D/g, '')}&text=${encodeURIComponent(
                      `🔔 *UJI COBA NOTIFIKASI WHATSAPP (KlikCuti)*\n` +
                      `_${namaInstansi}_\n\n` +
                      `Halo *${testTarget.nama}*,\n` +
                      `Ini adalah pesan uji coba dari sistem *KlikCuti ${namaInstansi}*.\n` +
                      `Nomor Anda terdaftar sebagai *Penerima Notifikasi Cuti & Izin Keluar Kantor*.\n\n` +
                      `📅 Waktu: ${new Date().toLocaleString('id-ID')}`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-xl font-bold text-xs transition text-center flex items-center justify-center gap-1.5 shadow-xs"
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>Tes via WhatsApp Langsung (Direct Link)</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* 8. MODAL PENGATURAN TOKEN GATEWAY FONNTE (TERENKRIPSI SERVER-SIDE) */}
      {isTokenModalOpen && createPortal(
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsTokenModalOpen(false)
          }}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-gray-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center border-b pb-3">
              <div className="flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-[#B55A30]" />
                <h3 className="text-base font-black text-gray-800">
                  Pengaturan Token Gateway Fonnte
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsTokenModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 rounded-2xl bg-gradient-to-br from-[#FCF9EE] to-[#F7F0DC] border border-[#E5DCC2] text-xs space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#1A3B2B]">Status Token Saat Ini:</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                    tokenConfig.configured
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-red-100 text-red-700'
                  }`}
                >
                  {tokenConfig.configured ? 'Terpasang' : 'Belum Disetel'}
                </span>
              </div>
              {tokenConfig.configured && (
                <p className="text-[11px] text-stone-600 font-mono">
                  Sumber:{' '}
                  <strong>
                    {tokenConfig.source === 'panel_admin'
                      ? 'Panel Admin (Terenkripsi AES-256)'
                      : tokenConfig.source === 'server_env'
                        ? 'Server Secret Vercel'
                        : 'Local .env'}
                  </strong>{' '}
                  • {tokenConfig.maskedToken}
                </p>
              )}
              <p className="text-[11px] text-stone-600 leading-relaxed pt-1 flex items-start gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#1A3B2B] shrink-0 mt-0.5" />
                <span>
                  Token dienkripsi AES-256-GCM di server (`/api/fonnte`) dan tidak pernah dikirim ulang ke browser.
                </span>
              </p>
            </div>

            {tokenConfig.isDemo && (
              <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                Pengaturan Token Gateway dinonaktifkan pada <strong>Versi Demo</strong> untuk keamanan.
              </div>
            )}

            {tokenModalError && (
              <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-700 font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{tokenModalError}</span>
              </div>
            )}

            <form onSubmit={handleSaveToken} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">
                  Token API Fonnte Baru *
                </label>
                <div className="relative">
                  <input
                    type={showTokenInput ? 'text' : 'password'}
                    value={tokenInput}
                    onChange={(e) => setTokenInput(e.target.value)}
                    placeholder="Tempel Token Device dari fonnte.com..."
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-gray-300 bg-gray-50 focus:bg-white focus:border-[#B55A30] focus:outline-hidden font-mono"
                    disabled={tokenConfig.isDemo || savingToken}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowTokenInput(!showTokenInput)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1 cursor-pointer"
                  >
                    {showTokenInput ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">
                  Konfirmasi PIN Administrator *
                </label>
                <input
                  type="password"
                  value={adminPinInput}
                  onChange={(e) => setAdminPinInput(e.target.value)}
                  placeholder="Masukkan PIN Admin Anda untuk otorisasi..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 bg-gray-50 focus:bg-white focus:border-[#1A3B2B] focus:outline-hidden"
                  disabled={tokenConfig.isDemo || savingToken}
                  required
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-2 pt-2">
                <button
                  type="submit"
                  disabled={tokenConfig.isDemo || savingToken}
                  className="flex-1 bg-[#1A3B2B] hover:bg-[#25523c] text-white py-2.5 px-4 rounded-xl font-black transition cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5"
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-300" />
                  <span>{savingToken ? 'Menyimpan...' : 'Simpan & Enkripsi Token'}</span>
                </button>
                {tokenConfig.source === 'panel_admin' && !tokenConfig.isDemo && (
                  <button
                    type="button"
                    onClick={handleDeleteToken}
                    disabled={savingToken}
                    className="px-4 py-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-bold transition cursor-pointer disabled:opacity-50"
                  >
                    Hapus Token
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  )
}
