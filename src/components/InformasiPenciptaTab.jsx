import React from 'react'
import {
  Sparkles,
  Award,
  ShieldCheck,
  Building2,
  UserCheck,
  Layers,
  ArrowLeft
} from 'lucide-react'
import logoKlikCuti from '../assets/logo-klikcuti.png'

/**
 * Halaman khusus Informasi Pencipta & Hak Cipta Aplikasi KlikCuti
 * di bawah Menu Utama.
 */
export default function InformasiPenciptaTab({ onNavigate, appSettings }) {
  const logoSrc = appSettings?.logoAplikasi || logoKlikCuti
  return (
    <div className="max-w-4xl mx-auto space-y-5 animate-fade-in">
      {/* Header Banner */}
      <div className="bg-gradient-to-br from-[#1A3B2B] via-[#214B36] to-[#2D5A46] rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-emerald-900/50 relative overflow-hidden">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/20 p-2.5 flex items-center justify-center shrink-0 shadow-inner">
              <img
                src={logoSrc}
                alt="Logo KlikCuti"
                className="w-full h-full object-contain rounded-lg"
                onError={(e) => {
                  e.target.src = '/logo-klikcuti.png'
                }}
              />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-400/20 border border-amber-300/30 text-amber-200 text-[10px] font-extrabold uppercase tracking-wider mb-2">
                <Sparkles className="w-3 h-3" />
                <span>Hak Cipta &amp; Identitas Aplikasi</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight">
                Informasi Pencipta KlikCuti
              </h1>
              <p className="text-xs sm:text-sm text-emerald-100/90 mt-1">
                Kanal Layanan Informasi Kepegawaian untuk Cuti &amp; Izin Keluar Kantor Peradilan Agama
              </p>
            </div>
          </div>

          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('beranda')}
              className="self-start sm:self-center inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/20 transition cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Dashboard</span>
            </button>
          )}
        </div>
      </div>

      {/* Kartu Utama Tentang Pencipta KlikCuti */}
      <div className="bg-gradient-to-br from-[#FCF9EE] to-[#F7F0DC] border border-[#E5DCC2] rounded-3xl p-6 sm:p-8 space-y-4 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#B55A30]/15 text-[#B55A30] flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black text-[#1A3B2B]">
              Tentang Pencipta KlikCuti
            </h2>
            <p className="text-[11px] font-bold text-[#B55A30]">
              Hak Cipta &copy; bangQo-2026
            </p>
          </div>
        </div>

        <p className="text-sm text-stone-700 leading-relaxed">
          Aplikasi <strong className="font-extrabold text-[#1A3B2B]">KlikCuti</strong> dikembangkan oleh{' '}
          <strong className="text-stone-900">Abdul Kodir, S.Ag., M.M.</strong> (Sekretaris Pengadilan Agama
          Lumajang Kelas IA) dengan Hak Cipta &copy; bangQo-2026. Aplikasi ini dipersembahkan secara sukarela guna
          mendukung layanan pengajuan cuti warga Peradilan Agama secara cepat, kolaboratif dan efisien dengan
          melibatkan aparatur dalam pengelolaannya.
        </p>

        <div className="bg-white/75 border border-[#E5DCC2] rounded-2xl p-4 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#1A3B2B] shrink-0 mt-0.5" />
          <p className="text-xs sm:text-[13px] font-extrabold text-[#1A3B2B] leading-relaxed">
            Seluruh hak dilindungi; dilarang menghapus, mengubah, atau menghilangkan identitas pencipta tanpa izin
            tertulis.
          </p>
        </div>
      </div>

      {/* Ringkasan Informasi Resmi */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-xs space-y-2.5">
          <div className="flex items-center gap-2.5 text-[#1A3B2B]">
            <div className="p-2 rounded-xl bg-emerald-50 text-[#1A3B2B]">
              <UserCheck className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-black">Pencipta &amp; Pengembang</h3>
          </div>
          <div className="text-xs text-gray-600 space-y-1 leading-relaxed">
            <p className="font-extrabold text-gray-900 text-sm">Abdul Kodir, S.Ag., M.M.</p>
            <p className="flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-[#B55A30] shrink-0" />
              <span>Sekretaris Pengadilan Agama Lumajang Kelas IA</span>
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-xs space-y-2.5">
          <div className="flex items-center gap-2.5 text-[#1A3B2B]">
            <div className="p-2 rounded-xl bg-orange-50 text-[#B55A30]">
              <Award className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-black">Lisensi &amp; Dedikasi</h3>
          </div>
          <div className="text-xs text-gray-600 space-y-1 leading-relaxed">
            <p className="font-extrabold text-gray-900 text-sm">Hak Cipta &copy; bangQo-2026</p>
            <p>
              Dipersembahkan secara sukarela untuk mendukung layanan kepegawaian warga Peradilan Agama secara
              cepat, kolaboratif, dan efisien.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-xs space-y-2.5 md:col-span-2">
          <div className="flex items-center gap-2.5 text-[#1A3B2B]">
            <div className="p-2 rounded-xl bg-amber-50 text-amber-700">
              <Layers className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-black">Cakupan Layanan KlikCuti</h3>
          </div>
          <p className="text-xs text-gray-600 leading-relaxed">
            Pengajuan dan verifikasi cuti aparatur (Cuti Tahunan, Cuti Sakit, Cuti Melahirkan, Cuti Alasan Penting,
            Cuti Besar, dan CTLSN), pengajuan serta persetujuan Izin Keluar Kantor untuk Hakim (PERMA 7/2016) dan ASN,
            notifikasi WhatsApp otomatis, tanda tangan elektronik (TTE), hingga cetak formulir resmi satuan kerja.
          </p>
        </div>
      </div>
    </div>
  )
}
