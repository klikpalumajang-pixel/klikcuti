import React from 'react'
import logoKlikCuti from '../assets/logo-klikcuti.png'
import bannerDashboard from '../assets/dashboard-klikcuti.jpeg'
import {
  CalendarDays,
  FileEdit,
  History,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Building,
  BarChart3,
  Edit3,
  Scale,
  Briefcase
} from 'lucide-react'
import { getNamaSingkatInstansi } from '../lib/utils'

export default function DashboardTab({ user, kuota, onNavigate, appSettings, isDemo = false }) {
  const isAdmin = user?.role === 'admin'
  const namaInstansi = appSettings?.namaInstansi || 'Pengadilan Agama'
  const shortInstansi = getNamaSingkatInstansi(namaInstansi)

  return (
    <div className="space-y-5 animate-fade-in max-w-4xl mx-auto">
      {/* Banner Utama */}
      <div className="bg-white rounded-2xl sm:rounded-3xl shadow-md border border-gray-100 overflow-hidden">
        {/* Bingkai Visual Banner - Disesuaikan agar di Android/iOS gambar utuh 100% dan tidak terpotong */}
        <div className="relative bg-gradient-to-br from-[#0f291e] via-[#1A3B2B] to-[#2D5A46] p-2 sm:p-3.5 md:p-4 text-center">
          <div className="w-full overflow-hidden rounded-xl sm:rounded-2xl border border-white/20 shadow-lg bg-[#0d1e16] flex items-center justify-center">
            <img
              src={bannerDashboard}
              alt="Banner Informasi KlikCuti"
              className="w-full h-auto max-w-full block mx-auto object-contain select-none"
              style={{
                aspectRatio: '3168 / 1344',
                maxHeight: 'none',
                height: 'auto'
              }}
              onError={(e) => {
                if (!e.target.dataset.triedPublic) {
                  e.target.dataset.triedPublic = 'true'
                  e.target.src = '/dashboard-klikcuti.jpeg'
                } else {
                  e.target.style.display = 'none'
                  document.getElementById('fallback-banner-react')?.classList.remove('hidden')
                }
              }}
            />
          </div>

          <div id="fallback-banner-react" className="hidden py-8 px-4 text-center">
            <div className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center shadow-lg border-2 border-white/20 mb-2 overflow-hidden bg-white/10">
              <img src={logoKlikCuti} alt="Logo KlikCuti" className="w-full h-full object-contain" />
            </div>
            <h2 className="text-2xl font-black text-white tracking-tight">KlikCuti</h2>
            <p className="text-xs text-orange-200 tracking-wide font-semibold mt-0.5">
              Kanal Layanan Informasi Kepegawaian untuk Cuti
            </p>
          </div>
        </div>

        {/* Konten Sambutan & Penjelasan */}
        <div className="p-5 md:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-3">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-[#1A3B2B] text-xs font-black uppercase tracking-wider border border-emerald-200">
                <Sparkles className="w-3.5 h-3.5 text-[#B55A30]" />
                {isDemo ? 'Selamat Datang di KlikCuti Versi Demo' : 'Selamat Datang di Portal KlikCuti'}
              </span>
              <h2 className="text-lg md:text-xl font-extrabold text-gray-800 mt-2 flex flex-wrap items-center gap-2">
                <span>Halo, {user?.nama || `Aparatur ${shortInstansi}`} 👋</span>
                {kuota?.isPPPK && (
                  <span className="text-[10px] bg-amber-100 text-amber-900 border border-amber-300 font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                    PPPK
                  </span>
                )}
              </h2>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-gray-600 bg-gray-50 px-3 py-1.5 rounded-xl border border-gray-200/80 w-max">
              <Building className="w-3.5 h-3.5 text-[#B55A30] shrink-0" />
              <span>{namaInstansi}</span>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => onNavigate && onNavigate('kop-surat')}
                  className="ml-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-orange-100/80 hover:bg-orange-200 text-[#B55A30] text-[10px] font-extrabold transition active:scale-95 cursor-pointer border border-orange-200"
                  title="Buka Pengaturan Kop Surat & Identitas Satker"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>Ubah</span>
                </button>
              )}
            </div>
          </div>

          <div className="bg-gradient-to-br from-emerald-50/80 to-green-50/50 border border-emerald-200/80 rounded-2xl p-4 shadow-xs">
            <p className="text-xs sm:text-sm text-gray-700 leading-relaxed text-justify">
              <strong className="font-extrabold text-[#1A3B2B]">KlikCuti</strong> (
              <em className="font-semibold text-[#B55A30] not-italic">
                Kanal Layanan Informasi Kepegawaian untuk Cuti
              </em>
              ) adalah inovasi layanan digital terpadu {namaInstansi} untuk mempermudah ASN dalam
              mengajukan, memverifikasi kuota, memantau riwayat persetujuan, serta mencetak formulir permohonan
              cuti secara cepat, transparan, dan akuntabel.
            </p>
          </div>

          {/* Quick Snapshot Kuota */}
          {kuota && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
              <div className="bg-emerald-50/60 p-3 rounded-2xl border border-emerald-200 text-center">
                <span className="text-[10px] text-emerald-800 font-bold block uppercase tracking-wide">
                  Sisa Cuti Tahunan
                </span>
                <span className="text-xl font-black text-emerald-950 mt-0.5 block">
                  {kuota.sisa} <span className="text-xs font-normal">Hari</span>
                </span>
              </div>
              <div className="bg-blue-50/60 p-3 rounded-2xl border border-blue-200 text-center">
                <span className="text-[10px] text-blue-800 font-bold block uppercase tracking-wide">
                  Tahun Berjalan (n)
                </span>
                <span className="text-xl font-black text-blue-950 mt-0.5 block">
                  {kuota.tahunBerjalan} <span className="text-xs font-normal">Hari</span>
                </span>
              </div>
              <div className="bg-amber-50/60 p-3 rounded-2xl border border-amber-200 text-center">
                <span className="text-[10px] text-amber-800 font-bold block uppercase tracking-wide">
                  Sisa Cuti Sakit
                </span>
                <span className="text-xl font-black text-amber-950 mt-0.5 block">
                  {kuota.sisaSakit} <span className="text-xs font-normal">Hari</span>
                </span>
              </div>
              {kuota.isPPPK ? (
                <div className="bg-pink-50/60 p-3 rounded-2xl border border-pink-200 text-center">
                  <span className="text-[10px] text-pink-800 font-bold block uppercase tracking-wide">
                    Cuti Melahirkan
                  </span>
                  <span className="text-xl font-black text-pink-950 mt-0.5 block">
                    {kuota.sisaMelahirkan} <span className="text-xs font-normal">Hari</span>
                  </span>
                </div>
              ) : (
                <div className="bg-orange-50/60 p-3 rounded-2xl border border-orange-200 text-center">
                  <span className="text-[10px] text-orange-800 font-bold block uppercase tracking-wide">
                    Alasan Penting
                  </span>
                  <span className="text-xl font-black text-orange-950 mt-0.5 block">
                    {kuota.sisaPenting} <span className="text-xs font-normal">Hari</span>
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Tombol Aksi Navigasi Cepat */}
          <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onNavigate('kuota')}
              className="w-full bg-[#B55A30] hover:bg-[#cf6a3b] active:bg-[#8f4422] text-white p-4 rounded-2xl font-bold text-sm shadow-md flex items-center justify-between active:scale-95 transition cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-xl">
                  <CalendarDays className="w-5 h-5 text-white" />
                </div>
                <div className="text-left">
                  <div className="font-extrabold">Lihat Kuota Cuti</div>
                  <div className="text-[11px] text-orange-100 font-normal">Rincian hak tahunan & cuti lainnya</div>
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-orange-200" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('pengajuan')}
              className="w-full bg-[#1A3B2B] hover:bg-[#2D5A46] active:bg-[#0f291e] text-white p-4 rounded-2xl font-bold text-sm shadow-md flex items-center justify-between active:scale-95 transition cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-xl">
                  <FileEdit className="w-5 h-5 text-white" />
                </div>
                <div className="text-left">
                  <div className="font-extrabold">Buat Pengajuan Baru</div>
                  <div className="text-[11px] text-green-200 font-normal">Hitung hari kerja otomatis & kirim WA</div>
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-green-200" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('riwayat')}
              className="w-full bg-white hover:bg-gray-50 border border-gray-200 text-gray-800 p-4 rounded-2xl font-bold text-sm shadow-xs flex items-center justify-between active:scale-95 transition cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gray-100 rounded-xl text-gray-700">
                  <History className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <div className="font-extrabold text-gray-800">Riwayat Pengajuan</div>
                  <div className="text-[11px] text-gray-500 font-normal">Cek status persetujuan pimpinan</div>
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-gray-400" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('izin-keluar-hakim')}
              className="w-full bg-gradient-to-r from-[#FCF9EE] to-[#F7F0DC] hover:from-[#F9F3DF] hover:to-[#EFE4C4] border border-[#E5DCC2] text-[#1A3B2B] p-4 rounded-2xl font-bold text-sm shadow-xs flex items-center justify-between active:scale-95 transition cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[#1A3B2B]/10 rounded-xl text-[#1A3B2B]">
                  <Scale className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <div className="font-extrabold">Izin Keluar Hakim</div>
                  <div className="text-[11px] text-stone-600 font-normal">Ajukan izin keluar PERMA 7/2016 & cetak setelah approval</div>
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-[#B55A30]" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('izin-keluar-asn')}
              className="w-full bg-gradient-to-r from-emerald-50 to-teal-50/70 hover:from-emerald-100/80 hover:to-teal-100/60 border border-emerald-200 text-[#1A3B2B] p-4 rounded-2xl font-bold text-sm shadow-xs flex items-center justify-between active:scale-95 transition cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-600/10 rounded-xl text-emerald-800">
                  <Briefcase className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <div className="font-extrabold">Izin Keluar ASN</div>
                  <div className="text-[11px] text-emerald-800/80 font-normal">Ajukan izin keluar PNS/PPPK & cetak setelah approval</div>
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-emerald-700" />
            </button>

            {isAdmin && (
              <>
                <button
                  type="button"
                  onClick={() => onNavigate('persetujuan')}
                  className="w-full bg-gradient-to-r from-[#2D5A46] to-[#1A3B2B] text-white p-4 rounded-2xl font-bold text-sm shadow-md flex items-center justify-between active:scale-95 transition cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/20 rounded-xl">
                      <ShieldCheck className="w-5 h-5 text-yellow-300" />
                    </div>
                    <div className="text-left">
                      <div className="font-extrabold">Panel Kelola Admin</div>
                      <div className="text-[11px] text-green-200 font-normal">Verifikasi cuti, cetak form & master data</div>
                    </div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-yellow-300" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('rekapitulasi')}
                  className="w-full bg-gradient-to-r from-[#B55A30] to-[#8C3E1B] text-white p-4 rounded-2xl font-bold text-sm shadow-md flex items-center justify-between active:scale-95 transition cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/20 rounded-xl">
                      <BarChart3 className="w-5 h-5 text-amber-200" />
                    </div>
                    <div className="text-left">
                      <div className="font-extrabold">Rekapitulasi & Laporan Cuti</div>
                      <div className="text-[11px] text-orange-200 font-normal">Rekap per bulan, per tahun & sisa cuti akhir Desember</div>
                    </div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-amber-200" />
                </button>
              </>
            )}
          </div>

          {/* Keterangan Pencipta Aplikasi */}
          <div className="bg-gradient-to-br from-[#FCF9EE] to-[#F7F0DC] border border-[#E5DCC2] rounded-2xl p-4 sm:p-5 space-y-2 text-xs text-stone-700 leading-relaxed shadow-xs">
            <h3 className="text-xs sm:text-sm font-black text-[#1A3B2B] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#B55A30] shrink-0" />
              <span>Tentang Pencipta KlikCuti</span>
            </h3>
            <p>
              <strong className="font-extrabold text-[#1A3B2B]">KlikCuti</strong> dikembangkan oleh{' '}
              <strong className="text-stone-900">Sekretaris Pengadilan Agama Lumajang periode 2025</strong>.
            </p>
            <p>
              Aplikasi ini merupakan karya yang dilindungi hak cipta{' '}
              <span className="whitespace-nowrap">&copy; bangQo-2026</span>.
            </p>
            <p>
              KlikCuti hadir untuk mendukung layanan pengajuan cuti agar dapat berjalan lebih cepat, mudah,
              kolaboratif, dan efisien melalui keterlibatan aparatur dalam proses pengelolaannya.
            </p>
            <p>
              Bagi siapa pun yang berminat untuk memperoleh informasi lebih lanjut atau memanfaatkan aplikasi ini,
              khususnya warga Peradilan Agama, dapat menghubungi melalui kontak berikut:
            </p>
            <div className="flex flex-wrap gap-3 text-[11px] font-bold text-[#1A3B2B]">
              <a href="mailto:myname.kodir@gmail.com" className="underline hover:text-[#B55A30]">
                Email: myname.kodir@gmail.com
              </a>
              <a
                href="https://wa.me/6282314213191"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-[#B55A30]"
              >
                WhatsApp: 082314213191
              </a>
            </div>
            <p className="text-[11px] font-bold text-[#1A3B2B]/85 pt-1">
              Seluruh hak dilindungi; dilarang menghapus, mengubah, atau menghilangkan identitas pencipta tanpa izin
              tertulis.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
