import React, { useState } from 'react'
import logoKlikCuti from '../assets/logo-klikcuti.png'
import {
  Lock,
  User,
  Mail,
  Eye,
  EyeOff,
  ShieldCheck,
  AlertCircle,
  ArrowRight
} from 'lucide-react'
import Swal from 'sweetalert2'
import { loginUser, registerUser, forgotPasswordUser } from '../services/api'
import { getNamaSingkatInstansi } from '../lib/utils'

export default function LoginView({ onLoginSuccess, dbStatus, onCheckDb, appSettings }) {
  const shortInstansi = getNamaSingkatInstansi(appSettings?.namaInstansi)
  const [authMode, setAuthMode] = useState('login') // 'login', 'register', 'forgot'

  // Input states
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const [regNip, setRegNip] = useState('')
  const [regPassword, setRegPassword] = useState('')
  const [showRegPassword, setShowRegPassword] = useState(false)

  const [forgotNip, setForgotNip] = useState('')
  const [forgotWa, setForgotWa] = useState('')
  const [forgotPassword, setForgotPassword] = useState('')
  const [showForgotPassword, setShowForgotPassword] = useState(false)

  const [loading, setLoading] = useState(false)
  const [alertInfo, setAlertInfo] = useState(null)

  const handleLogin = async (e) => {
    e.preventDefault()
    if (!username.trim() || !password.trim()) {
      setAlertInfo({ type: 'warning', text: 'Username / NIP dan PIN wajib diisi!' })
      return
    }

    setLoading(true)
    setAlertInfo(null)
    const res = await loginUser(username, password)
    setLoading(false)

    if (res.success) {
      onLoginSuccess(res.user)
    } else {
      setAlertInfo({ type: 'error', text: res.message || 'NIP atau Password salah.' })
    }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    if (!regNip.trim() || regPassword.trim().length !== 6 || isNaN(regPassword)) {
      setAlertInfo({ type: 'warning', text: 'NIP wajib diisi dan PIN baru harus 6 angka!' })
      return
    }

    setLoading(true)
    setAlertInfo(null)
    const res = await registerUser(regNip, regPassword)
    setLoading(false)

    if (res.success) {
      Swal.fire('Berhasil!', res.message, 'success')
      setUsername(regNip)
      setPassword(regPassword)
      setAuthMode('login')
    } else {
      const errorMsg = res.message || 'NIP tidak ditemukan, silahkan hubungi kepegawaian'
      setAlertInfo({ type: 'error', text: errorMsg })
      Swal.fire({
        title: 'Pendaftaran Akun Gagal',
        text: errorMsg,
        icon: 'error',
        confirmButtonText: 'Mengerti',
        confirmButtonColor: '#1A3B2B'
      })
    }
  }

  const handleForgot = async (e) => {
    e.preventDefault()
    if (!forgotNip.trim() || forgotPassword.trim().length !== 6 || isNaN(forgotPassword)) {
      setAlertInfo({ type: 'warning', text: 'NIP wajib diisi dan PIN baru harus 6 angka!' })
      return
    }
    const cleanWa4 = String(forgotWa || '').replace(/\D/g, '').trim()
    if (!/^\d{4}$/.test(cleanWa4)) {
      setAlertInfo({ type: 'warning', text: 'Wajib masukkan 4 digit terakhir nomor WhatsApp terdaftar!' })
      return
    }

    setLoading(true)
    setAlertInfo(null)
    const res = await forgotPasswordUser(forgotNip, forgotPassword, forgotWa)
    setLoading(false)

    if (res.success) {
      Swal.fire('Berhasil!', res.message, 'success')
      setUsername(forgotNip)
      setPassword(forgotPassword)
      setAuthMode('login')
    } else {
      setAlertInfo({ type: 'error', text: res.message || 'Gagal mereset PIN.' })
    }
  }

  return (
    <div
      className="h-[100dvh] max-h-[100dvh] w-full flex flex-col items-center px-3 sm:px-4 relative overflow-hidden font-sans select-none"
      style={{
        background: 'radial-gradient(circle at 50% 30%, #154530 0%, #0d2c1f 55%, #05140d 100%)'
      }}
    >
      {/* Spacer Penyeimbang Atas */}
      <div className="flex-1 w-full min-h-[0.5rem]" />

      {/* Kotak Card Login Utama - Proporsional Tanpa Scroll Halaman */}
      <div className="w-full max-w-[390px] sm:max-w-[400px] rounded-[2rem] sm:rounded-[2.25rem] shadow-2xl overflow-hidden border border-white/10 bg-white flex flex-col shrink-0 animate-fade-in">
        {/* ============================================================ */}
        {/* BANNER ATAS TERRACOTTA (#B55A30)                            */}
        {/* ============================================================ */}
        <div className="bg-[#B55A30] pt-4 sm:pt-5 pb-3 sm:pb-3.5 px-4 text-center border-b border-[#9e4c27] shadow-inner shrink-0">
          {/* Logo Aplikasi */}
          <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-2 rounded-2xl bg-white/20 p-1.5 border-2 border-white/90 shadow-md backdrop-blur-xs flex items-center justify-center">
            <img
              src={logoKlikCuti}
              alt="Logo KlikCuti"
              className="w-full h-full object-contain rounded-xl drop-shadow-xs"
              onError={(e) => {
                e.target.src = '/logo-klikcuti.png'
              }}
            />
          </div>

          <h1 className="text-xl sm:text-2xl font-black text-white uppercase tracking-wider drop-shadow-xs leading-tight">
            KLIKCUTI
          </h1>
          <p className="text-[10px] sm:text-[11px] font-extrabold text-orange-100 uppercase tracking-wider mt-0.5 leading-snug">
            KANAL LAYANAN INFORMASI KEPEGAWAIAN UNTUK CUTI
          </p>
        </div>

        {/* ============================================================ */}
        {/* KONTEN FORM DI DALAM CARD PUTIH                             */}
        {/* ============================================================ */}
        <div className="p-4 sm:p-5 space-y-3 overflow-y-auto max-h-[58vh] custom-scrollbar">
          {/* Kotak Pesan Peringatan (Jika Ada) */}
          {alertInfo && (
            <div
              className={`p-2.5 rounded-xl text-xs font-bold border shadow-xs text-center flex items-center justify-center gap-2 ${
                alertInfo.type === 'error'
                  ? 'bg-red-50 text-red-800 border-red-200'
                  : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
              <span>{alertInfo.text}</span>
            </div>
          )}

          {/* 1. FORM MODE: LOGIN */}
          {authMode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-3">
              <div>
                <label className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-extrabold tracking-wider text-[#3D372E] uppercase mb-1">
                  <Mail className="w-3.5 h-3.5 text-[#B55A30]" />
                  <span>USERNAME ATAU NIP PEGAWAI</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Masukkan NIP atau username..."
                    className="w-full px-3.5 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl bg-[#EEF4FB] text-gray-800 font-semibold text-xs sm:text-sm border-2 border-[#B55A30]/50 focus:border-[#B55A30] focus:bg-white focus:outline-hidden transition shadow-xs placeholder-gray-400"
                    required
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-extrabold tracking-wider text-[#3D372E] uppercase">
                    <Lock className="w-3.5 h-3.5 text-[#B55A30]" />
                    <span>KATA SANDI / PIN</span>
                  </label>
                  <span className="text-[10px] text-[#B55A30] font-bold">(Default: 123456)</span>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    maxLength={20}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-3.5 pr-10 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl bg-[#EEF4FB] text-gray-800 font-semibold text-xs sm:text-sm border-2 border-[#B55A30]/50 focus:border-[#B55A30] focus:bg-white focus:outline-hidden transition shadow-xs placeholder-gray-400"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer p-1"
                    title={showPassword ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Tombol Masuk (#B55A30) */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#B55A30] hover:bg-[#c56639] active:bg-[#9e4c27] text-white py-2.5 sm:py-3 px-5 rounded-xl sm:rounded-2xl font-black text-xs sm:text-sm tracking-wide shadow-md hover:shadow-lg active:scale-[0.98] transition flex items-center justify-center gap-2 cursor-pointer border border-[#9e4c27]/40 disabled:opacity-60 mt-1"
              >
                <span>{loading ? 'Memverifikasi...' : 'Masuk ke Dashboard'}</span>
                {!loading && <ArrowRight className="w-4 h-4 stroke-[2.5]" />}
              </button>

              {/* Badge Informasi Pengelola */}
              <div className="flex items-center justify-center gap-1.5 bg-[#F3F4F6] text-[#2B2317] text-[10px] sm:text-[11px] font-medium px-3 py-2 rounded-xl sm:rounded-2xl border border-gray-200 mt-1">
                <ShieldCheck className="w-3.5 h-3.5 text-gray-600 shrink-0" />
                <span>
                  Username & PIN dikelola oleh <strong className="font-extrabold text-gray-900">Kepegawaian {shortInstansi}</strong>
                </span>
              </div>

              {/* Tautan Navigasi Bawah */}
              <div className="flex justify-between items-center text-[11px] sm:text-xs pt-2.5 border-t border-gray-100 font-bold text-[#B55A30]">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('register')
                    setAlertInfo(null)
                  }}
                  className="hover:text-[#9e4c27] hover:underline cursor-pointer"
                >
                  📝 Daftar Akun
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('forgot')
                    setAlertInfo(null)
                  }}
                  className="hover:text-[#9e4c27] hover:underline cursor-pointer"
                >
                  ❓ Lupa PIN?
                </button>
              </div>
            </form>
          )}

          {/* 2. FORM MODE: REGISTER */}
          {authMode === 'register' && (
            <form onSubmit={handleRegister} className="space-y-3">
              <div className="border-b border-gray-100 pb-1.5">
                <h2 className="text-sm sm:text-base font-black text-gray-800">Daftar Akun Pegawai</h2>
                <p className="text-[10px] text-gray-500">Daftarkan NIP Anda untuk membuat PIN 6 angka baru</p>
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-extrabold tracking-wider text-[#3D372E] uppercase mb-1">
                  <User className="w-3.5 h-3.5 text-[#B55A30]" />
                  <span>NIP ANDA</span>
                </label>
                <input
                  type="tel"
                  inputMode="numeric"
                  value={regNip}
                  onChange={(e) => setRegNip(e.target.value)}
                  placeholder="18 Digit NIP..."
                  className="w-full px-3.5 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl bg-[#EEF4FB] text-gray-800 font-semibold text-xs sm:text-sm border-2 border-[#B55A30]/50 focus:border-[#B55A30] focus:bg-white focus:outline-hidden transition shadow-xs"
                  required
                />
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-extrabold tracking-wider text-[#3D372E] uppercase mb-1">
                  <Lock className="w-3.5 h-3.5 text-[#B55A30]" />
                  <span>BUAT PIN BARU (6 ANGKA)</span>
                </label>
                <div className="relative">
                  <input
                    type={showRegPassword ? 'text' : 'password'}
                    inputMode="numeric"
                    maxLength={6}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Contoh: 123456"
                    className="w-full pl-3.5 pr-10 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl bg-[#EEF4FB] text-gray-800 font-semibold text-xs sm:text-sm border-2 border-[#B55A30]/50 focus:border-[#B55A30] focus:bg-white focus:outline-hidden transition shadow-xs"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPassword(!showRegPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer p-1"
                  >
                    {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#B55A30] hover:bg-[#c56639] active:bg-[#9e4c27] text-white py-2.5 sm:py-3 px-5 rounded-xl sm:rounded-2xl font-black text-xs sm:text-sm tracking-wide shadow-md hover:shadow-lg active:scale-[0.98] transition flex items-center justify-center gap-2 cursor-pointer border border-[#9e4c27]/40 disabled:opacity-60"
              >
                <span>{loading ? 'Mendaftarkan...' : 'Daftar Akun Sekarang'}</span>
                {!loading && <ArrowRight className="w-4 h-4 stroke-[2.5]" />}
              </button>

              <button
                type="button"
                onClick={() => {
                  setAuthMode('login')
                  setAlertInfo(null)
                }}
                className="w-full text-center text-xs font-bold text-gray-500 pt-2 border-t border-gray-100 hover:underline cursor-pointer"
              >
                ← Kembali ke Login
              </button>
            </form>
          )}

          {/* 3. FORM MODE: FORGOT PIN */}
          {authMode === 'forgot' && (
            <form onSubmit={handleForgot} className="space-y-3">
              <div className="border-b border-gray-100 pb-1.5">
                <h2 className="text-sm sm:text-base font-black text-gray-800">Reset PIN Pegawai</h2>
                <p className="text-[10px] text-gray-500">Masukkan NIP dan buat 6 angka PIN baru Anda</p>
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-extrabold tracking-wider text-[#3D372E] uppercase mb-1">
                  <User className="w-3.5 h-3.5 text-[#B55A30]" />
                  <span>NIP ANDA</span>
                </label>
                <input
                  type="tel"
                  inputMode="numeric"
                  value={forgotNip}
                  onChange={(e) => setForgotNip(e.target.value)}
                  placeholder="18 Digit NIP..."
                  className="w-full px-3.5 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl bg-[#EEF4FB] text-gray-800 font-semibold text-xs sm:text-sm border-2 border-[#B55A30]/50 focus:border-[#B55A30] focus:bg-white focus:outline-hidden transition shadow-xs"
                  required
                />
              </div>

              <div>
                <label className="flex items-center justify-between text-[10px] sm:text-[11px] font-extrabold tracking-wider text-[#3D372E] uppercase mb-1">
                  <span>VERIFIKASI NO. WA *</span>
                  <span className="text-[9px] text-gray-400 font-normal lowercase">(wajib 4 digit akhir nomor)</span>
                </label>
                <input
                  type="tel"
                  inputMode="numeric"
                  minLength={4}
                  maxLength={4}
                  value={forgotWa}
                  onChange={(e) => setForgotWa(e.target.value)}
                  placeholder="Contoh: 6789"
                  className="w-full px-3.5 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl bg-[#EEF4FB] text-gray-800 font-semibold text-xs sm:text-sm border-2 border-[#B55A30]/50 focus:border-[#B55A30] focus:bg-white focus:outline-hidden transition shadow-xs"
                  required
                />
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-extrabold tracking-wider text-[#3D372E] uppercase mb-1">
                  <Lock className="w-3.5 h-3.5 text-[#B55A30]" />
                  <span>PIN BARU (6 ANGKA)</span>
                </label>
                <div className="relative">
                  <input
                    type={showForgotPassword ? 'text' : 'password'}
                    inputMode="numeric"
                    maxLength={6}
                    value={forgotPassword}
                    onChange={(e) => setForgotPassword(e.target.value)}
                    placeholder="Masukkan 6 angka baru..."
                    className="w-full pl-3.5 pr-10 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl bg-[#EEF4FB] text-gray-800 font-semibold text-xs sm:text-sm border-2 border-[#B55A30]/50 focus:border-[#B55A30] focus:bg-white focus:outline-hidden transition shadow-xs"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowForgotPassword(!showForgotPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer p-1"
                  >
                    {showForgotPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#B55A30] hover:bg-[#c56639] active:bg-[#9e4c27] text-white py-2.5 sm:py-3 px-5 rounded-xl sm:rounded-2xl font-black text-xs sm:text-sm tracking-wide shadow-md hover:shadow-lg active:scale-[0.98] transition flex items-center justify-center gap-2 cursor-pointer border border-[#9e4c27]/40 disabled:opacity-60"
              >
                <span>{loading ? 'Menyimpan...' : 'Simpan PIN Baru'}</span>
                {!loading && <ArrowRight className="w-4 h-4 stroke-[2.5]" />}
              </button>

              <button
                type="button"
                onClick={() => {
                  setAuthMode('login')
                  setAlertInfo(null)
                }}
                className="w-full text-center text-xs font-bold text-gray-500 pt-2 border-t border-gray-100 hover:underline cursor-pointer"
              >
                ← Kembali ke Login
              </button>
            </form>
          )}
        </div>
      </div>

      {/* ============================================================ */}
      {/* AREA BAWAH: HAK CIPTA TEPAT DI TENGAH VERTIKAL               */}
      {/* (DI ANTARA BATAS BAWAH CARD & AKHIR LAYAR LAPTOP / HP)        */}
      {/* ============================================================ */}
      <footer className="flex-1 w-full flex items-center justify-center px-4 py-1 min-h-[2.5rem] shrink-0">
        <p className="text-[10px] sm:text-[11.5px] md:text-xs font-medium tracking-wider text-emerald-200/80 drop-shadow-xs whitespace-normal sm:whitespace-nowrap text-center">
          Hak Cipta &copy; bangQo-2026. Seluruh Hak Cipta Dilindungi Undang-Undang.
        </p>
      </footer>
    </div>
  )
}
