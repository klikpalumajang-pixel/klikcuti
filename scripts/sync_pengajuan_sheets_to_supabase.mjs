import { createClient } from '@supabase/supabase-js';

const SPREADSHEET_ID = process.env.VITE_SPREADSHEET_ID || '';
const SUPABASE_URL = process.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY || '';

if (!SPREADSHEET_ID || !SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error('Error: Setel VITE_SPREADSHEET_ID, VITE_SUPABASE_URL, dan VITE_SUPABASE_ANON_KEY (mis. node --env-file=.env scripts/sync_pengajuan_sheets_to_supabase.mjs)');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

function parseCSV(text) {
  const lines = text.trim().split(/\r?\n/);
  const result = [];
  for (const line of lines) {
    const row = [];
    let insideQuote = false;
    let entry = '';
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        if (insideQuote && line[i + 1] === '"') {
          entry += '"';
          i++;
        } else {
          insideQuote = !insideQuote;
        }
      } else if (char === ',' && !insideQuote) {
        row.push(entry);
        entry = '';
      } else {
        entry += char;
      }
    }
    row.push(entry);
    result.push(row);
  }
  return result;
}

function cleanDate(str) {
  if (!str) return null;
  const s = str.trim();
  if (s === '' || s.toLowerCase() === 'null') return null;
  // Match YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  // If DD/MM/YYYY
  const m = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (m) {
    const day = m[1].padStart(2, '0');
    const month = m[2].padStart(2, '0');
    const year = m[3];
    return `${year}-${month}-${day}`;
  }
  return null;
}

async function syncPengajuan() {
  console.log("=== MEMULAI SINKRONISASI PENGAJUAN CUTI DARI SPREADSHEET KE SUPABASE ===");
  console.log(`Spreadsheet ID: ${SPREADSHEET_ID}`);
  console.log(`Supabase URL: ${SUPABASE_URL}`);

  const url = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?tqx=out:csv&sheet=Pengajuan_Cuti`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Gagal mengunduh spreadsheet: status ${res.status}`);
  }

  const csvText = await res.text();
  const rows = parseCSV(csvText);
  if (rows.length < 2) {
    console.log("Tidak ada data dalam sheet Pengajuan_Cuti.");
    return;
  }

  const rawHeaders = rows[0].map(h => h.trim());
  const dataRows = rows.slice(1);
  console.log(`Ditemukan ${dataRows.length} baris pengajuan cuti di Google Sheets.`);

  const mappedData = [];

  for (const r of dataRows) {
    const raw = {};
    rawHeaders.forEach((h, idx) => {
      raw[h] = r[idx] !== undefined ? r[idx].trim() : '';
    });

    const idCuti = raw['ID_Cuti'] || raw['id_cuti'];
    if (!idCuti) continue;

    const payload = {
      id_cuti: idCuti,
      tanggal_pengajuan: cleanDate(raw['Tanggal_Pengajuan']) || new Date().toISOString().split('T')[0],
      nip: (raw['NIP'] || '').replace(/\D/g, ''),
      mulai: cleanDate(raw['Mulai']),
      sampai: cleanDate(raw['Sampai']),
      lama_cuti: parseInt(raw['Lama_Cuti'] || '1', 10) || 1,
      jenis_cuti: raw['Jenis_Cuti'] || 'Tahunan',
      alasan: raw['Alasan'] || '-',
      alamat_cuti: raw['Alamat_Cuti'] || '-',
      formulir: raw['Formulir'] || 'PNS',
      lampiran_file: raw['Lampiran_File'] || '',
      status_approval: raw['Status_Approval'] || 'Disetujui',
      tgl_approval: cleanDate(raw['Tgl_Approval']),
      catatan_approval: raw['Catatan_Approval'] || '',
      no_hp: raw['No_HP'] || '',
      nama_atasan: raw['Nama_Atasan'] || '',
      nip_atasan: (raw['NIP_Atasan'] || '').replace(/\D/g, ''),
      tanggal_disetujui_atasan: cleanDate(raw['Tanggal_Disetujui_Atasan']),
      nama_pemberi_cuti: raw['Nama_Pemberi_Cuti'] || '',
      nip_pemberi_cuti: (raw['NIP_Pemberi_Cuti'] || '').replace(/\D/g, ''),
      tanggal_disetujui_pemberi_cuti: cleanDate(raw['Tanggal_Disetujui_Pemberi_Cuti']),
      no_surat: raw['No_Surat'] || ''
    };

    mappedData.push(payload);
  }

  console.log(`Siap menyalin ${mappedData.length} baris data pengajuan ke Supabase...`);

  // Lakukan Upsert ke Supabase
  let successCount = 0;
  let errorCount = 0;

  for (const item of mappedData) {
    const { data, error } = await supabase
      .from('pengajuan_cuti')
      .upsert(item, { onConflict: 'id_cuti' });

    if (error) {
      console.error(`❌ Gagal menyalin ID ${item.id_cuti} (${item.nip}):`, error.message);
      errorCount++;
    } else {
      console.log(`✅ Berhasil menyalin ID ${item.id_cuti} (${item.jenis_cuti} - NIP ${item.nip}) [${item.status_approval}]`);
      successCount++;
    }
  }

  console.log(`\n=== HASIL PROSES: ${successCount} Berhasil, ${errorCount} Gagal ===`);

  // Verifikasi total data di Supabase
  const { data: finalRows, count } = await supabase
    .from('pengajuan_cuti')
    .select('id_cuti, tanggal_pengajuan, nip, jenis_cuti, status_approval, no_surat', { count: 'exact' })
    .order('tanggal_pengajuan', { ascending: false });

  console.log(`\n📊 Total baris dalam tabel 'pengajuan_cuti' di Supabase sekarang: ${count || finalRows.length}`);
  console.table(finalRows);
}

syncPengajuan().catch(err => {
  console.error("Terjadi kesalahan fatal:", err);
  process.exit(1);
});
