import React, { useState } from 'react'
import {
  Lock,
  User,
  AlertCircle,
  ArrowRight
} from 'lucide-react'
import Swal from 'sweetalert2'
import { loginUser, registerUser, forgotPasswordUser } from '../services/api'

export default function LoginView({ onLoginSuccess, dbStatus, onCheckDb }) {
  const [authMode, setAuthMode] = useState('login') // 'login', 'register', 'forgot'

  // Input states
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const [regNip, setRegNip] = useState('')
  const [regPassword, setRegPassword] = useState('')

  const [forgotNip, setForgotNip] = useState('')
  const [forgotWa, setForgotWa] = useState('')
  const [forgotPassword, setForgotPassword] = useState('')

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
    <div className="min-h-[100dvh] flex flex-col justify-between bg-[#1A3B2B] px-4 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] md:py-8">
      {/* Tombol Status Koneksi Database di Atas */}
      <div className="flex justify-center">
        <button
          type="button"
          onClick={onCheckDb}
          className={`px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-2 border shadow-lg transition active:scale-95 cursor-pointer ${
            dbStatus?.isSupabase
              ? 'bg-[#0d1e16] text-green-300 border-green-700'
              : 'bg-amber-950/70 text-amber-300 border-amber-700'
          }`}
          title="Klik untuk cek status koneksi database"
        >
          <span className={`w-2.5 h-2.5 rounded-full ${dbStatus?.connected ? 'bg-green-400' : 'bg-red-400 animate-ping'}`} />
          <span>{dbStatus?.message || 'Memeriksa Database...'}</span>
        </button>
      </div>

      {/* Bagian Tengah: Form Login & Autentikasi */}
      <div className="my-auto w-full max-w-sm mx-auto">
        {/* Logo & Judul Aplikasi */}
        <div className="text-center mb-6">
          <div className="w-20 h-20 mx-auto flex items-center justify-center drop-shadow-2xl mb-3">
            <img
              src="/logo-aplikasi.png"
              alt="Logo KlikCuti"
              className="w-full h-full object-contain"
              onError={(e) => {
                e.target.src = '/logo_aplikasi.png'
              }}
            />
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">KlikCuti</h1>
          <p className="text-xs text-orange-200 tracking-wide font-bold mt-1">
            Kanal Layanan Informasi Kepegawaian untuk Cuti
          </p>
        </div>

        {/* Kotak Pesan Peringatan */}
        {alertInfo && (
          <div
            className={`mb-4 p-3.5 rounded-2xl text-xs font-bold border shadow-md text-center flex items-center justify-center gap-2 ${
              alertInfo.type === 'error'
                ? 'bg-red-100 text-red-900 border-red-300'
                : 'bg-amber-100 text-amber-900 border-amber-300'
            }`}
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{alertInfo.text}</span>
          </div>
        )}

        {/* 1. FORM LOGIN */}
        {authMode === 'login' && (
          <div className="bg-white p-6 md:p-7 rounded-3xl shadow-2xl border-t-4 border-[#B55A30] animate-fade-in">
            <div className="mb-5">
              <h2 className="text-lg font-black text-gray-800">Selamat Datang 👋</h2>
              <p className="text-xs text-gray-500 mt-0.5">Masuk menggunakan NIP & PIN 6 angka</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1.5">
                  Username / NIP Pegawai
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Ketik 18 digit NIP"
                    className="w-full pl-10 pr-3.5 py-3 rounded-xl border border-gray-300 bg-gray-50 text-gray-900 font-semibold text-xs focus:bg-white focus:ring-2 focus:ring-[#B55A30]"
                    required
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-xs font-bold uppercase text-gray-600">PIN / Password</label>
                  <span className="text-[10px] text-[#B55A30] font-bold">(Default: 123456)</span>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                  <input
                    type="password"
                    maxLength={20}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••"
                    className="w-full pl-10 pr-3.5 py-3 rounded-xl border border-gray-300 bg-gray-50 text-gray-900 font-semibold text-xs focus:bg-white focus:ring-2 focus:ring-[#B55A30]"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#B55A30] hover:bg-[#cf6a3b] active:bg-[#8f4422] text-white py-3.5 rounded-xl font-bold text-sm shadow-lg active:scale-95 transition flex justify-center items-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <span>{loading ? 'Memverifikasi...' : 'Masuk Aplikasi'}</span>
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>

              <div className="flex justify-between text-xs pt-3 border-t border-gray-100 font-bold text-[#1A3B2B]">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('register')
                    setAlertInfo(null)
                  }}
                  className="hover:underline cursor-pointer"
                >
                  📝 Daftar Akun
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('forgot')
                    setAlertInfo(null)
                  }}
                  className="text-[#B55A30] hover:underline cursor-pointer"
                >
                  ❓ Lupa PIN?
                </button>
              </div>
            </form>
          </div>
        )}

        {/* 2. FORM REGISTER (DAFTAR AKUN) */}
        {authMode === 'register' && (
          <div className="bg-white p-6 md:p-7 rounded-3xl shadow-2xl border-t-4 border-green-600 animate-fade-in">
            <div className="mb-5">
              <h2 className="text-lg font-black text-gray-800">Daftar Akun Pegawai</h2>
              <p className="text-xs text-gray-500 mt-0.5">Daftarkan NIP Anda untuk membuat PIN 6 angka baru</p>
            </div>

            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1.5">NIP Anda</label>
                <input
                  type="tel"
                  inputMode="numeric"
                  value={regNip}
                  onChange={(e) => setRegNip(e.target.value)}
                  placeholder="18 Digit NIP"
                  className="w-full p-3 rounded-xl border border-gray-300 bg-gray-50 text-gray-900 font-semibold text-xs focus:bg-white focus:ring-2 focus:ring-green-600"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1.5">
                  Buat PIN Baru (6 Angka)
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Contoh: 123456"
                  className="w-full p-3 rounded-xl border border-gray-300 bg-gray-50 text-gray-900 font-semibold text-xs focus:bg-white focus:ring-2 focus:ring-green-600"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-green-700 hover:bg-green-800 active:bg-green-900 text-white py-3.5 rounded-xl font-bold text-sm shadow-lg active:scale-95 transition cursor-pointer disabled:opacity-60"
              >
                {loading ? 'Mendaftarkan...' : 'Daftar Akun'}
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
          </div>
        )}

        {/* 3. FORM FORGOT PASSWORD (RESET PIN) */}
        {authMode === 'forgot' && (
          <div className="bg-white p-6 md:p-7 rounded-3xl shadow-2xl border-t-4 border-orange-500 animate-fade-in">
            <div className="mb-5">
              <h2 className="text-lg font-black text-gray-800">Reset PIN Pegawai</h2>
              <p className="text-xs text-gray-500 mt-0.5">Masukkan NIP dan buat 6 angka PIN baru Anda</p>
            </div>

            <form onSubmit={handleForgot} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1">NIP Anda</label>
                <input
                  type="tel"
                  inputMode="numeric"
                  value={forgotNip}
                  onChange={(e) => setForgotNip(e.target.value)}
                  placeholder="18 Digit NIP"
                  className="w-full p-3 rounded-xl border border-gray-300 bg-gray-50 text-gray-900 font-semibold text-xs focus:bg-white focus:ring-2 focus:ring-orange-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                  Verifikasi No. WA <span className="text-[10px] text-gray-400 font-normal">(4 digit akhir nomor Anda)</span>
                </label>
                <input
                  type="tel"
                  inputMode="numeric"
                  value={forgotWa}
                  onChange={(e) => setForgotWa(e.target.value)}
                  placeholder="Contoh: 6789"
                  className="w-full p-3 rounded-xl border border-gray-300 bg-gray-50 text-gray-900 font-semibold text-xs focus:bg-white focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                  PIN Baru (6 Angka)
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  value={forgotPassword}
                  onChange={(e) => setForgotPassword(e.target.value)}
                  placeholder="Masukkan 6 angka baru"
                  className="w-full p-3 rounded-xl border border-gray-300 bg-gray-50 text-gray-900 font-semibold text-xs focus:bg-white focus:ring-2 focus:ring-orange-500"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-orange-600 hover:bg-orange-700 active:bg-orange-800 text-white py-3.5 rounded-xl font-bold text-sm shadow-lg active:scale-95 transition cursor-pointer disabled:opacity-60"
              >
                {loading ? 'Menyimpan...' : 'Simpan PIN Baru'}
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
          </div>
        )}
      </div>

      {/* Bagian Bawah: Hak Cipta */}
      <div className="text-center mt-6 text-gray-400 text-xs px-4">
        <p className="text-[11px] font-semibold text-gray-300">
          Hak Cipta &copy; MASKOD-2026. Seluruh Hak Cipta Dilindungi Undang-Undang.
        </p>
      </div>
    </div>
  )
}
