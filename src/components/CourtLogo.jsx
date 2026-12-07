import React from 'react'
import logoPaLumajang from '../assets/logo-pa-lumajang.png'

/**
 * Lambang generik lembaga peradilan (digunakan bila instansi belum mengunggah logo kustom).
 */
export function GenericCourtSeal({ size = 64 }) {
  return (
    <svg
      width={size}
      height={Math.round(size * 1.15)}
      viewBox="0 0 100 115"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="mx-auto shrink-0"
      aria-label="Lambang Lembaga Peradilan"
    >
      <ellipse cx="50" cy="57.5" rx="45" ry="52" fill="#1A3B2B" stroke="#C8A236" strokeWidth="4" />
      <ellipse cx="50" cy="57.5" rx="37" ry="44" fill="none" stroke="#E5C558" strokeWidth="1.5" strokeDasharray="3 2" />
      <path d="M50 24V82" stroke="#F6E27A" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M26 38H74" stroke="#F6E27A" strokeWidth="3" strokeLinecap="round" />
      <path d="M26 38L18 57H34L26 38Z" stroke="#F6E27A" strokeWidth="2" fill="#C8A236" fillOpacity="0.25" />
      <path d="M74 38L66 57H82L74 38Z" stroke="#F6E27A" strokeWidth="2" fill="#C8A236" fillOpacity="0.25" />
      <path d="M36 82H64" stroke="#F6E27A" strokeWidth="4" strokeLinecap="round" />
      <circle cx="50" cy="24" r="4" fill="#F6E27A" />
    </svg>
  )
}

/**
 * Menampilkan Logo Satuan Kerja untuk Kop Surat / Laporan:
 * 1. Logo kustom dari pengaturan satker (appSettings.logoInstansi), bila tersedia.
 * 2. Logo resmi PA Lumajang bila satuan kerja adalah PA Lumajang.
 * 3. Lambang vektor generik lembaga peradilan bila belum ada logo kustom.
 */
export default function CourtLogo({
  logoInstansi = '',
  namaInstansi = 'Pengadilan Agama',
  size = 68,
  className = 'w-[68px] h-[78px] object-contain mx-auto'
}) {
  const customLogo = String(logoInstansi || '').trim()
  const isPaLumajang = String(namaInstansi || '').toLowerCase().includes('lumajang')

  if (customLogo) {
    return <img src={customLogo} alt={`Logo ${namaInstansi}`} className={className} />
  }

  if (isPaLumajang) {
    return <img src={logoPaLumajang} alt={`Logo ${namaInstansi}`} className={className} />
  }

  return <GenericCourtSeal size={size} />
}
