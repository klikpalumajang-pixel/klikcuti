import React, { useState } from 'react'
import {
  Calculator,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  FileEdit,
  CheckCircle2,
  Layers,
  Info,
  Sparkles
} from 'lucide-react'

export default function KetentuanCutiTab({ kuota, user, onNavigate, appSettings }) {
  const tahunKuota = appSettings?.tahunKuota || '2026'
  const isPPPK = Boolean(kuota?.isPPPK || user?.jenis_kepegawaian === 'PPPK')

  // Distribusi sisa aktual berdasarkan total diambil jika data kuota berasal dari server
  const hitungKomponenTersisa = () => {
    if (!kuota) {
      return { n2: 2, n1: 4, n: 12 }
    }
    const h2 = isPPPK ? 0 : Number(kuota.hakN2 ?? kuota.sisa2TahunLalu ?? 0)
    const h1 = Number(kuota.hakN1 ?? kuota.sisaTahunLalu ?? 0)
    const h0 = Number(kuota.hakN ?? kuota.tahunBerjalan ?? 12)
    let sisaDiambil = Number(kuota.diambil ?? 0)

    const p2 = Math.min(h2, sisaDiambil)
    sisaDiambil -= p2
    const p1 = Math.min(h1, sisaDiambil)
    sisaDiambil -= p1
    const p0 = Math.min(h0, sisaDiambil)

    return {
      n2: Math.max(0, h2 - p2),
      n1: Math.max(0, h1 - p1),
      n: Math.max(0, h0 - p0)
    }
  }

  const sisaPerKomponen = hitungKomponenTersisa()
  const totalTersedia = kuota
    ? Math.max(0, Number(kuota.sisa ?? sisaPerKomponen.n2 + sisaPerKomponen.n1 + sisaPerKomponen.n))
    : sisaPerKomponen.n2 + sisaPerKomponen.n1 + sisaPerKomponen.n
  const [simulasiHari, setSimulasiHari] = useState(5)

  // Hitung simulasi pemotongan N-2 -> N-1 -> N
  const hitungSimulasi = (hari) => {
    let beban = Math.max(0, Number(hari) || 0)
    const potongN2 = Math.min(beban, sisaPerKomponen.n2)
    beban -= potongN2
    const potongN1 = Math.min(beban, sisaPerKomponen.n1)
    beban -= potongN1
    const potongN = Math.min(beban, sisaPerKomponen.n)
    beban -= potongN

    return {
      potongN2,
      potongN1,
      potongN,
      sisaAkhirN2: sisaPerKomponen.n2 - potongN2,
      sisaAkhirN1: sisaPerKomponen.n1 - potongN1,
      sisaAkhirN: sisaPerKomponen.n - potongN,
      kekurangan: beban
    }
  }

  const sim = hitungSimulasi(simulasiHari)

  return (
    <div className="space-y-5 max-w-4xl mx-auto pb-8 animate-fade-in">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#1A3B2B] via-[#224B38] to-[#1A3B2B] text-white rounded-3xl p-5 sm:p-7 shadow-lg border border-emerald-900/50">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#B55A30] text-white text-[10px] font-black tracking-wider uppercase shadow-xs">
              <Calculator className="w-3.5 h-3.5" />
              <span>Panduan Perhitungan Cuti Tahunan</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight leading-snug">
              Ketentuan Penggunaan Cuti Tahunan
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed max-w-2xl">
              Pedoman resmi komponen hak cuti tahunan (N, N-1, N-2) dan prioritas pemotongan kuota otomatis di KlikCuti.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('beranda')}
            className="self-start sm:self-center inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition active:scale-95 cursor-pointer border border-white/20 shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Dashboard</span>
          </button>
        </div>
      </div>

      {/* Kartu Ketentuan Utama */}
      <div className="bg-gradient-to-br from-[#FCF9EE] to-[#F7F0DC] border border-[#E5DCC2] rounded-3xl p-5 sm:p-7 shadow-sm space-y-5">
        <div className="flex items-center gap-2.5 border-b border-[#E5DCC2] pb-3">
          <div className="w-9 h-9 rounded-2xl bg-[#B55A30] text-white flex items-center justify-center shadow-xs shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black text-[#1A3B2B]">
              Ketentuan Penggunaan Cuti Tahunan
            </h2>
            <p className="text-[11px] text-stone-600">
              Berlaku otomatis setiap kali pengajuan cuti tahunan disetujui
            </p>
          </div>
        </div>

        <div className="space-y-3 text-xs sm:text-sm text-stone-700 leading-relaxed">
          <p>
            Kuota cuti tahunan pada aplikasi KlikCuti terdiri atas tiga komponen hak cuti, yaitu{' '}
            <strong className="text-[#1A3B2B]">Hak Cuti Tahun Berjalan (N)</strong>,{' '}
            <strong className="text-[#1A3B2B]">Sisa Cuti 1 Tahun Sebelumnya (N-1)</strong>, dan{' '}
            <strong className="text-[#1A3B2B]">Sisa Cuti 2 Tahun Sebelumnya (N-2)</strong>.
          </p>
          <p>
            Saat aparatur mengajukan cuti tahunan, sistem KlikCuti secara otomatis memotong kuota secara berurutan
            dengan prioritas berikut:
          </p>
        </div>

        {/* 3 Tahap Prioritas Pemotongan */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-1">
          <div className="bg-white rounded-2xl p-4 border-2 border-[#B55A30]/40 shadow-xs space-y-2 relative">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full bg-[#B55A30] text-white text-[10px] font-black uppercase tracking-wider">
                Prioritas 1
              </span>
              <span className="text-xs font-black text-[#B55A30] font-mono">N-2</span>
            </div>
            <h3 className="text-xs sm:text-sm font-black text-[#1A3B2B]">
              Sisa Cuti 2 Tahun Sebelumnya (N-2)
            </h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              Sisa Cuti 2 Tahun Sebelumnya (N-2) digunakan terlebih dahulu.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-4 border-2 border-amber-400/50 shadow-xs space-y-2 relative">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full bg-amber-600 text-white text-[10px] font-black uppercase tracking-wider">
                Prioritas 2
              </span>
              <span className="text-xs font-black text-amber-700 font-mono">N-1</span>
            </div>
            <h3 className="text-xs sm:text-sm font-black text-[#1A3B2B]">
              Sisa Cuti 1 Tahun Sebelumnya (N-1)
            </h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              Apabila kuota N-2 telah habis, sistem akan memotong Sisa Cuti 1 Tahun Sebelumnya (N-1).
            </p>
          </div>

          <div className="bg-white rounded-2xl p-4 border-2 border-[#1A3B2B]/40 shadow-xs space-y-2 relative">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full bg-[#1A3B2B] text-white text-[10px] font-black uppercase tracking-wider">
                Prioritas 3
              </span>
              <span className="text-xs font-black text-[#1A3B2B] font-mono">N ({tahunKuota})</span>
            </div>
            <h3 className="text-xs sm:text-sm font-black text-[#1A3B2B]">
              Hak Cuti Tahun Berjalan (N)
            </h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              Apabila kuota N-1 juga telah habis, sistem akan menggunakan Hak Cuti Tahun Berjalan (N).
            </p>
          </div>
        </div>

        {isPPPK && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 flex items-start gap-2.5 text-xs text-amber-900">
            <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <strong>Catatan Khusus PPPK:</strong> Berdasarkan PP No. 7 Tahun 2022 Pasal 7 ayat (2), sisa cuti tahunan tahun berjalan PPPK dapat diakumulasikan ke tahun berikutnya (<strong>N-1</strong>) paling banyak <strong>6 hari</strong>, sedangkan komponen <strong>N-2 = 0</strong> (tidak berlaku). Pemotongan berjalan dari <strong>N-1 &rarr; N</strong>.
            </div>
          </div>
        )}

        {/* Aturan Hari Kalender Cuti Melahirkan & Cuti Besar */}
        <div className="bg-white rounded-2xl p-4 border border-[#E5DCC2] flex items-start gap-3 text-xs text-stone-700">
          <CalendarDays className="w-4 h-4 text-[#B55A30] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-extrabold text-[#1A3B2B]">
              Aturan 90 Hari Kalender — Cuti Melahirkan &amp; Cuti Besar (PNS &amp; PPPK)
            </div>
            <p className="leading-relaxed">
              <strong>Cuti Melahirkan</strong> (berlaku untuk <strong>PNS &amp; PPPK</strong>) dan{' '}
              <strong>Cuti Besar</strong> berjumlah <strong>90 hari kalender</strong>. Artinya seluruh{' '}
              <strong>hari libur Sabtu, Minggu, dan Hari Libur Nasional yang ditetapkan pemerintah tetap terhitung</strong>{' '}
              (bukan menggunakan hitungan hari kerja seperti Cuti Tahunan, Cuti Sakit, atau Cuti Alasan Penting).
            </p>
          </div>
        </div>
      </div>

      {/* Simulasi Interaktif Urutan Pemotongan */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-sm border border-gray-200 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-3">
          <div>
            <h3 className="text-sm sm:text-base font-black text-[#1A3B2B] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#B55A30]" />
              <span>Simulasi Pemotongan Kuota Cuti Tahunan Anda</span>
            </h3>
            <p className="text-[11px] text-gray-500">
              Coba geser atau isi jumlah hari kerja cuti untuk melihat urutan pemotongan N-2 → N-1 → N berdasarkan saldo aktif Anda.
            </p>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-[#1A3B2B] shrink-0">
            Total Sisa Aktif: <span className="font-black">{totalTersedia} Hari Kerja</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-orange-50/70 border border-orange-200 rounded-2xl p-3.5">
            <div className="text-[10px] font-bold uppercase text-[#8C3E1B]">1. Sisa N-2 ({Number(tahunKuota) - 2})</div>
            <div className="text-lg font-black text-[#1A3B2B] mt-0.5">{sisaPerKomponen.n2} Hari</div>
            <div className="text-[11px] text-[#B55A30] font-bold mt-1">
              Terpotong: -{sim.potongN2} hari → Sisa: {sim.sisaAkhirN2}
            </div>
          </div>

          <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-3.5">
            <div className="text-[10px] font-bold uppercase text-amber-800">2. Sisa N-1 ({Number(tahunKuota) - 1})</div>
            <div className="text-lg font-black text-[#1A3B2B] mt-0.5">{sisaPerKomponen.n1} Hari</div>
            <div className="text-[11px] text-amber-800 font-bold mt-1">
              Terpotong: -{sim.potongN1} hari → Sisa: {sim.sisaAkhirN1}
            </div>
          </div>

          <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-3.5">
            <div className="text-[10px] font-bold uppercase text-emerald-800">3. Hak Tahun N ({tahunKuota})</div>
            <div className="text-lg font-black text-[#1A3B2B] mt-0.5">{sisaPerKomponen.n} Hari</div>
            <div className="text-[11px] text-emerald-800 font-bold mt-1">
              Terpotong: -{sim.potongN} hari → Sisa: {sim.sisaAkhirN}
            </div>
          </div>
        </div>

        <div className="bg-gray-50 rounded-2xl p-4 border border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <label className="text-xs font-bold text-gray-700 flex items-center gap-2">
            <span>Simulasi Lama Cuti Tahunan (Hari Kerja):</span>
            <input
              type="number"
              min={1}
              max={Math.max(18, totalTersedia)}
              value={simulasiHari}
              onChange={(e) => setSimulasiHari(Math.max(0, parseInt(e.target.value || '0', 10)))}
              className="w-20 px-3 py-1.5 rounded-xl border-2 border-[#B55A30]/50 bg-white font-black text-center text-[#1A3B2B] focus:outline-hidden focus:border-[#B55A30]"
            />
          </label>
          <div className="text-xs font-semibold text-gray-700 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            {sim.kekurangan > 0 ? (
              <span className="text-red-700 font-bold">
                Melebihi total kuota tersedia sebesar {sim.kekurangan} hari.
              </span>
            ) : (
              <span>
                Rincian: <strong>{sim.potongN2}h (N-2)</strong> + <strong>{sim.potongN1}h (N-1)</strong> +{' '}
                <strong>{sim.potongN}h (N)</strong> = <strong>{simulasiHari} hari kerja</strong>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Navigasi Lanjutan */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onNavigate('kuota')}
          className="w-full bg-white hover:bg-gray-50 border border-gray-200 text-[#1A3B2B] p-4 rounded-2xl font-bold text-xs sm:text-sm shadow-xs flex items-center justify-between active:scale-95 transition cursor-pointer"
        >
          <span className="flex items-center gap-2.5">
            <CalendarDays className="w-4 h-4 text-[#B55A30]" />
            <span>Lihat Informasi Kuota Lengkap</span>
          </span>
          <ArrowRight className="w-4 h-4 text-gray-400" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('pengajuan')}
          className="w-full bg-[#B55A30] hover:bg-[#c56639] text-white p-4 rounded-2xl font-bold text-xs sm:text-sm shadow-md flex items-center justify-between active:scale-95 transition cursor-pointer"
        >
          <span className="flex items-center gap-2.5">
            <FileEdit className="w-4 h-4" />
            <span>Ajukan Permohonan Cuti Sekarang</span>
          </span>
          <ArrowRight className="w-4 h-4 text-orange-200" />
        </button>
      </div>
    </div>
  )
}
