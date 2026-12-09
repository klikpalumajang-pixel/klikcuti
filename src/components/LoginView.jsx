import React, { useState } from 'react'
import logoKlikCuti from '../assets/logo-klikcuti.png'
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ShieldCheck,
  AlertCircle,
  ArrowRight,
  Sparkles,
  UserCheck,
  Info
} from 'lucide-react'
import { loginUser } from '../services/api'
import { isDemoMode } from '../lib/supabase'
import { DEMO_QUICK_ACCOUNTS } from '../lib/demoData'
import { getNamaSingkatInstansi } from '../lib/utils'

export default function LoginView({ onLoginSuccess, appSettings }) {
  const shortInstansi = getNamaSingkatInstansi(appSettings?.namaInstansi)
  const demoActive = isDemoMode()

  // Input states
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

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

  const handleQuickDemoLogin = async (acc) => {
    setUsername(acc.username)
    setPassword(acc.pin)
    setLoading(true)
    setAlertInfo(null)
    const res = await loginUser(acc.username, acc.pin)
    setLoading(false)
    if (res.success) {
      onLoginSuccess(res.user)
    } else {
      setAlertInfo({ type: 'error', text: res.message || 'Gagal masuk akun demo.' })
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
            {demoActive ? 'KLIKCUTI VERSI DEMO' : 'KLIKCUTI'}
          </h1>
          <p className="text-[10px] sm:text-[11px] font-extrabold text-orange-100 uppercase tracking-wider mt-0.5 leading-snug">
            KANAL LAYANAN INFORMASI KEPEGAWAIAN UNTUK CUTI
          </p>
          {demoActive && (
            <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1A3B2B] text-amber-200 border border-amber-300/40 text-[10px] font-black tracking-wider uppercase shadow-xs">
              <Sparkles className="w-3 h-3 text-amber-300" />
              <span>Simulasi Interaktif • Data Fiktif</span>
            </div>
          )}
        </div>

        {/* ============================================================ */}
        {/* KONTEN FORM DI DALAM CARD PUTIH                             */}
        {/* ============================================================ */}
        <div className={`p-4 sm:p-5 space-y-2.5 overflow-y-auto custom-scrollbar ${demoActive ? 'max-h-[72vh]' : 'max-h-[58vh]'}`}>
          {demoActive && (
            <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200/90 text-[11px] text-amber-950 flex items-start gap-2 leading-snug">
              <Info className="w-4 h-4 text-[#B55A30] shrink-0 mt-0.5" />
              <span>
                Anda sedang mengakses <strong>KlikCuti Versi Demo</strong>. Seluruh pegawai, kuota, dan dokumen bersifat <strong>simulasi fiktif</strong> di browser lokal.
              </span>
            </div>
          )}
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

          {/* FORM LOGIN */}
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
                {demoActive ? (
                  <span>
                    Mode Demo Lokal <strong className="font-extrabold text-gray-900">{shortInstansi}</strong> (Reset kapan saja)
                  </span>
                ) : (
                  <span>
                    Username &amp; PIN dikelola oleh <strong className="font-extrabold text-gray-900">Kepegawaian {shortInstansi}</strong>
                  </span>
                )}
              </div>

              {/* Akses Cepat Demo (Khusus Versi Demo) */}
              {demoActive && (
                <div className="pt-2.5 border-t border-amber-200/80 space-y-2">
                  <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-[#1A3B2B]">
                    <span className="flex items-center gap-1">
                      <UserCheck className="w-3.5 h-3.5 text-[#B55A30]" />
                      Masuk Cepat Akun Demo
                    </span>
                    <span className="text-[9px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                      PIN: 123456
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-1.5">
                    {DEMO_QUICK_ACCOUNTS.map((acc) => (
                      <button
                        key={acc.id}
                        type="button"
                        disabled={loading}
                        onClick={() => handleQuickDemoLogin(acc)}
                        className="w-full px-3 py-2 rounded-xl border border-[#E5DCC2] bg-gradient-to-r from-[#FCF9EE] to-[#F7F0DC] hover:from-[#F7F0DC] hover:to-[#EFE4C4] text-left flex items-center justify-between gap-2 transition active:scale-[0.99] cursor-pointer disabled:opacity-60 shadow-2xs"
                      >
                        <div className="min-w-0">
                          <div className="text-[11px] font-extrabold text-[#1A3B2B] truncate">{acc.label}</div>
                          <div className="text-[10px] text-stone-600 truncate">{acc.subtitle}</div>
                        </div>
                        <span
                          className={`shrink-0 px-2 py-0.5 rounded-md text-[9px] font-black tracking-wider ${
                            acc.role === 'admin'
                              ? 'bg-[#1A3B2B] text-amber-200'
                              : acc.badge === 'PPPK'
                                ? 'bg-amber-100 text-amber-900 border border-amber-300'
                                : 'bg-orange-100 text-[#8C3E1B] border border-orange-200'
                          }`}
                        >
                          {acc.badge}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </form>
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
