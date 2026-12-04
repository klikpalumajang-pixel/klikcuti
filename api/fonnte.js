export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ status: false, reason: 'Method Not Allowed' })
  }

  const token = String(process.env.FONNTE_TOKEN || process.env.VITE_FONNTE_TOKEN || '').trim()
  if (!token) {
    return res.status(200).json({ status: false, reason: 'Token Fonnte belum disetel di server Vercel' })
  }

  let body = req.body
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body)
    } catch {
      body = {}
    }
  }
  const action = String(body?.action || '').trim().toLowerCase()

  try {
    if (action === 'device') {
      const upstream = await fetch('https://api.fonnte.com/device', {
        method: 'POST',
        headers: { Authorization: token }
      })
      const data = await upstream.json()
      return res.status(200).json(data)
    }

    if (action === 'send') {
      const target = String(body?.target || '').trim()
      const message = String(body?.message || '').trim()
      if (!target || !message) {
        return res.status(400).json({ status: false, reason: 'Nomor tujuan dan pesan wajib diisi' })
      }

      const formData = new FormData()
      formData.append('target', target)
      formData.append('message', message)
      formData.append('countryCode', '62')

      const upstream = await fetch('https://api.fonnte.com/send', {
        method: 'POST',
        headers: { Authorization: token },
        body: formData
      })
      const data = await upstream.json()
      return res.status(200).json(data)
    }

    return res.status(400).json({ status: false, reason: 'Aksi Fonnte tidak valid' })
  } catch (err) {
    return res.status(502).json({
      status: false,
      reason: err?.message || 'Gagal menghubungi server Fonnte'
    })
  }
}
