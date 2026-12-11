import QRCode from 'qrcode'

// Bersihkan NIP dari karakter aneh, petik, format scientific E+
export function cleanNip(val) {
  if (val === undefined || val === null || val === '') return ''
  if (typeof val === 'number') {
    return val.toLocaleString('fullwide', { useGrouping: false }).replace(/\D/g, '')
  }
  let str = val
    .toString()
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\s+/g, '')
    .replace(/^'+/, '')
    .trim()

  if (str.toLowerCase() === 'admin') return 'admin'

  if (/^\d+[.,]\d+E\+\d+$/i.test(str)) {
    let num = Number(str.replace(',', '.'))
    if (!isNaN(num)) {
      return num.toLocaleString('fullwide', { useGrouping: false }).replace(/\D/g, '')
    }
  }
  return str.replace(/[^a-zA-Z0-9]/g, '')
}

// SHA-256 Password Hash di Browser
export async function hashPassword(password) {
  const cleanPass = (password || '').toString().trim()
  if (!cleanPass) return ''
  try {
    const encoder = new TextEncoder()
    const data = encoder.encode(cleanPass)
    const hashBuffer = await crypto.subtle.digest('SHA-256', data)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
  } catch {
    // Fallback sederhana jika subtle crypto tidak tersedia
    return cleanPass
  }
}

// Parse tanggal dari berbagai format (DD-MM-YYYY, YYYY-MM-DD, atau Date object)
export function parseDate(val) {
  if (!val) return null
  if (val instanceof Date) return isNaN(val.getTime()) ? null : val
  const str = String(val).trim()
  const dmyMatch = str.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/)
  if (dmyMatch) {
    const day = parseInt(dmyMatch[1], 10)
    const month = parseInt(dmyMatch[2], 10) - 1
    const year = parseInt(dmyMatch[3], 10)
    const d = new Date(year, month, day)
    return isNaN(d.getTime()) ? null : d
  }
  const ymdMatch = str.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/)
  if (ymdMatch) {
    const year = parseInt(ymdMatch[1], 10)
    const month = parseInt(ymdMatch[2], 10) - 1
    const day = parseInt(ymdMatch[3], 10)
    const d = new Date(year, month, day)
    return isNaN(d.getTime()) ? null : d
  }
  const d = new Date(str)
  return isNaN(d.getTime()) ? null : d
}

// Format Tanggal ke DD-MM-YYYY (Format Standar Indonesia)
export function formatStrDate(d) {
  if (!d) return '-'
  if (typeof d === 'string') {
    const trimmed = d.trim()
    const dmy = trimmed.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/)
    if (dmy) {
      return `${dmy[1].padStart(2, '0')}-${dmy[2].padStart(2, '0')}-${dmy[3]}`
    }
  }
  const parsed = parseDate(d)
  if (!parsed) return String(d).trim() || '-'
  const day = String(parsed.getDate()).padStart(2, '0')
  const month = String(parsed.getMonth() + 1).padStart(2, '0')
  const year = parsed.getFullYear()
  return `${day}-${month}-${year}`
}

// Format Tanggal ke YYYY-MM-DD untuk input date HTML
export function toInputDate(d) {
  if (!d) return ''
  if (d instanceof Date && !isNaN(d.getTime())) {
    return d.toISOString().split('T')[0]
  }
  const str = String(d).trim()
  const matchIso = str.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (matchIso) return matchIso[0]
  const matchId = str.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/)
  if (matchId) {
    const day = matchId[1].padStart(2, '0')
    const month = matchId[2].padStart(2, '0')
    const year = matchId[3]
    return `${year}-${month}-${day}`
  }
  return ''
}

// Generate Data URL Barcode / QR Code
export async function createQRCodeDataUrl(text, options = {}) {
  try {
    return await QRCode.toDataURL(text || 'KlikCuti', {
      width: options.width || 120,
      margin: options.margin || 1,
      color: {
        dark: options.darkColor || '#000000',
        light: '#ffffff'
      }
    })
  } catch (err) {
    console.error('Gagal generate QR Code:', err)
    return ''
  }
}

// Perhitungan Masa Kerja Presisi
export function hitungMasaKerja(tmtStr, tglPengajuanStr, mkTahunDasar = 0, mkBulanDasar = 0) {
  const targetDate = tglPengajuanStr ? new Date(tglPengajuanStr) : new Date()
  let tambahanTahun = 0
  let tambahanBulan = 0

  if (tmtStr && tmtStr !== '-' && tmtStr.trim() !== '') {
    const tmtDate = new Date(tmtStr)
    if (!isNaN(tmtDate.getTime()) && tmtDate <= targetDate) {
      let diffYears = targetDate.getFullYear() - tmtDate.getFullYear()
      let diffMonths = targetDate.getMonth() - tmtDate.getMonth()
      let diffDays = targetDate.getDate() - tmtDate.getDate()

      if (diffDays < 0) diffMonths -= 1
      if (diffMonths < 0) {
        diffYears -= 1
        diffMonths += 12
      }
      if (diffYears >= 0) {
        tambahanTahun = diffYears
        tambahanBulan = diffMonths
      }
    }
  }

  const totalBulan = Number(mkBulanDasar || 0) + tambahanBulan
  let totalTahun = Number(mkTahunDasar || 0) + tambahanTahun + Math.floor(totalBulan / 12)
  let sisaBulan = totalBulan % 12

  if (totalTahun < 0) {
    totalTahun = 0
    sisaBulan = 0
  }

  return `${totalTahun} Tahun ${sisaBulan} Bulan`
}

// Singkatan Nama Pengadilan Agama (misal: "Pengadilan Agama Lumajang" -> "PA Lumajang")
export function getNamaSingkatInstansi(namaInstansi = 'Pengadilan Agama') {
  const clean = String(namaInstansi || 'Pengadilan Agama').trim()
  if (/^pengadilan agama\s+.+/i.test(clean)) {
    return clean.replace(/^pengadilan agama\s+/i, 'PA ')
  }
  return clean || 'PA'
}

// Ambil Nama Kota/Wilayah Instansi (misal: "Pengadilan Agama Lumajang" -> "Lumajang")
export function getNamaKotaInstansi(namaInstansi = 'Pengadilan Agama') {
  const clean = String(namaInstansi || '').trim()
  const stripped = clean
    .replace(/^pengadilan agama\s*/i, '')
    .replace(/^pa\.?\s*/i, '')
    .trim()
  return stripped || 'Tempat'
}

/**
 * Mengubah ukuran & mengompresi file gambar logo di browser agar ringan disimpan.
 */
export function compressLogoFile(file, maxDim = 220) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'))
    reader.onload = () => {
      const img = new window.Image()
      img.onerror = () => reject(new Error('Format file gambar tidak valid.'))
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width || maxDim, img.height || maxDim))
        const w = Math.max(1, Math.round((img.width || maxDim) * scale))
        const h = Math.max(1, Math.round((img.height || maxDim) * scale))
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d')
        ctx.clearRect(0, 0, w, h)
        ctx.drawImage(img, 0, 0, w, h)
        let dataUrl = canvas.toDataURL('image/png')
        if (dataUrl.length > 280000) {
          dataUrl = canvas.toDataURL('image/webp', 0.85)
        }
        resolve(dataUrl)
      }
      img.src = String(reader.result || '')
    }
    reader.readAsDataURL(file)
  })
}

export function extractGoogleDriveFileId(url = '') {
  const s = String(url || '').trim()
  if (!s) return ''
  const pathMatch = s.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i)
  if (pathMatch) return pathMatch[1]
  const docsMatch = s.match(/docs\.google\.com\/[a-z]+\/d\/([a-zA-Z0-9_-]+)/i)
  if (docsMatch) return docsMatch[1]
  const queryMatch = s.match(/drive\.google\.com\/(?:open|uc)\?(?:[^#]*&)?id=([a-zA-Z0-9_-]+)/i)
  if (queryMatch) return queryMatch[1]
  return ''
}

function isSafeAttachmentDataUrl(dataUrl) {
  const s = String(dataUrl || '').trim()
  return (
    /^data:application\/pdf(;base64)?,/i.test(s) ||
    /^data:image\/(png|jpe?g|webp|gif|bmp)(;base64)?,/i.test(s) ||
    /^data:image\/svg\+xml(;utf8|,|;base64)/i.test(s)
  )
}

export function serializeLampiranFile({ fileName = '', fileBase64 = '', fileMime = '', externalUrl = '' } = {}) {
  const cleanUrl = String(externalUrl || '').trim()
  if (cleanUrl) {
    return /^https?:\/\//i.test(cleanUrl) ? cleanUrl : ''
  }

  const rawData = String(fileBase64 || '').trim()
  if (!rawData) return ''
  if (/^https?:\/\//i.test(rawData)) return rawData
  if (rawData.startsWith('data:')) {
    if (!isSafeAttachmentDataUrl(rawData)) return ''
    const cleanName = String(fileName || 'lampiran').trim() || 'lampiran'
    const cleanMime = String(fileMime || '').trim()
    return JSON.stringify({
      name: cleanName,
      mime: cleanMime,
      dataUrl: rawData
    })
  }
  return rawData
}

export function parseLampiranFile(rawVal) {
  const raw = String(rawVal || '').trim()
  if (!raw) {
    return {
      hasAttachment: false,
      kind: 'none',
      name: '',
      mime: '',
      previewUrl: '',
      externalUrl: '',
      downloadUrl: '',
      isImage: false,
      isPdf: false,
      isGoogleDrive: false,
      label: ''
    }
  }

  if (raw.startsWith('{')) {
    try {
      const obj = JSON.parse(raw)
      if (obj && typeof obj.dataUrl === 'string' && obj.dataUrl.trim()) {
        const dataUrl = obj.dataUrl.trim()
        if (!isSafeAttachmentDataUrl(dataUrl)) {
          return {
            hasAttachment: false,
            kind: 'none',
            name: '',
            mime: '',
            previewUrl: '',
            externalUrl: '',
            downloadUrl: '',
            isImage: false,
            isPdf: false,
            isGoogleDrive: false,
            label: ''
          }
        }
        const mime = String(obj.mime || '').toLowerCase()
        const isImage = mime.startsWith('image/') || /^data:image\//i.test(dataUrl)
        const isPdf = !isImage && (mime === 'application/pdf' || /^data:application\/pdf/i.test(dataUrl))
        return {
          hasAttachment: true,
          kind: 'data_url',
          name: obj.name || (isPdf ? 'lampiran.pdf' : 'lampiran'),
          mime: obj.mime || '',
          previewUrl: dataUrl,
          externalUrl: '',
          downloadUrl: dataUrl,
          isImage,
          isPdf,
          isGoogleDrive: false,
          label: obj.name || 'Berkas Lampiran'
        }
      }
    } catch {
      // Fallback ke parser berikutnya bila bukan JSON valid
    }
  }

  if (/^data:/i.test(raw)) {
    if (!isSafeAttachmentDataUrl(raw)) {
      return {
        hasAttachment: false,
        kind: 'none',
        name: '',
        mime: '',
        previewUrl: '',
        externalUrl: '',
        downloadUrl: '',
        isImage: false,
        isPdf: false,
        isGoogleDrive: false,
        label: ''
      }
    }
    const isImage = /^data:image\//i.test(raw)
    const isPdf = !isImage && /^data:application\/pdf/i.test(raw)
    return {
      hasAttachment: true,
      kind: 'data_url',
      name: isPdf ? 'lampiran.pdf' : isImage ? 'lampiran-gambar' : 'lampiran',
      mime: isPdf ? 'application/pdf' : isImage ? 'image/*' : '',
      previewUrl: raw,
      externalUrl: '',
      downloadUrl: raw,
      isImage,
      isPdf,
      isGoogleDrive: false,
      label: isPdf ? 'Dokumen PDF' : isImage ? 'Gambar Lampiran' : 'Berkas Lampiran'
    }
  }

  if (/^https?:\/\//i.test(raw)) {
    const driveId = extractGoogleDriveFileId(raw)
    const isImage = /\.(png|jpe?g|webp|gif|bmp|svg)(\?.*)?$/i.test(raw)
    const isPdf = /\.pdf(\?.*)?$/i.test(raw)
    const embedUrl = driveId ? `https://drive.google.com/file/d/${driveId}/preview` : raw
    return {
      hasAttachment: true,
      kind: 'url',
      name: driveId ? 'Dokumen Google Drive' : 'Tautan Berkas Lampiran',
      mime: isPdf ? 'application/pdf' : isImage ? 'image/*' : '',
      previewUrl: embedUrl,
      externalUrl: raw,
      downloadUrl: driveId ? `https://drive.google.com/uc?export=download&id=${driveId}` : raw,
      isImage: !driveId && isImage,
      isPdf: !driveId && isPdf,
      isGoogleDrive: Boolean(driveId),
      label: driveId ? 'Berkas Google Drive' : 'Tautan Lampiran'
    }
  }

  return {
    hasAttachment: true,
    kind: 'legacy_placeholder',
    name: raw,
    mime: '',
    previewUrl: '',
    externalUrl: '',
    downloadUrl: '',
    isImage: false,
    isPdf: false,
    isGoogleDrive: false,
    label: raw
  }
}
