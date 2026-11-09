// =========================================================================
// KONFIGURASI UTAMA DATABASE & TEMPLATE
// =========================================================================
const SPREADSHEET_ID = '1kHU6IrXLAsd1nrfObgtaubBy2lrioM4hChhS1GOFlHc';
const TEMPLATE_PNS_ID = '1URKES3yHfXP60XBn1dWochlSCeKu7-7tihiOKa3qx6Y'; 
const TEMPLATE_PPPK_ID = '1158W8mdb5wH7LFwZlbpJjsUbMM0aPJdCpn2bkXOW6js';
const WA_API_KEY = '18Tk5JjYXQxCpeGBuDZT';
const WA_API_URL = 'https://api.fonnte.com/send';

function kirimNotifikasiFonnteGS(targetPhone, message) {
  if (!WA_API_KEY || !targetPhone || !message) return { success: false, message: 'Parameter tidak lengkap' };
  try {
    const payload = {
      target: targetPhone,
      message: message,
      countryCode: '62'
    };
    const options = {
      method: 'post',
      headers: {
        'Authorization': WA_API_KEY
      },
      payload: payload,
      muteHttpExceptions: true
    };
    const res = UrlFetchApp.fetch(WA_API_URL, options);
    const json = JSON.parse(res.getContentText());
    return { success: json.status === true, data: json };
  } catch (e) {
    return { success: false, message: e.toString() };
  }
}

function kirimNotifikasiOtomatisSDM(pesan) {
  // Target Pejabat SDM PA Lumajang: Sekretaris (6285232575331) & Analis SDMA (6285755866177)
  const targets = '6285232575331,6285755866177';
  return kirimNotifikasiFonnteGS(targets, pesan);
}

const DAFTAR_PETUGAS_CUTI_FALLBACK = [
  { 
    nip: '197011061994032004', 
    nama: 'Mas Khabibah Nur, S.H.', 
    jabatan: 'Kepala Sub Bagian Kepegawaian, Organisasi dan Tata Laksana' 
  },
  { 
    nip: '199411262019032008', 
    nama: 'Nindyra Ayu Sagita, S.Sos.', 
    jabatan: 'Analis Sumber Daya Manusia Aparatur Ahli Muda' 
  }
];

const SHEET_ALIASES = {
  'Master_Pegawai': 'Pegawai',
  'masa_kerja': 'Masa_Kerja',
  'Master_Petugas_Cuti': 'Petugas_Cuti',
  'Master_Atasan_PNS': 'Atasan_PNS',
  'Master_Atasan_PPPK': 'Atasan_PPPK',
  'Master_Pemberi_Cuti': 'Pemberi_Cuti'
};

function resolveSheetName(name) {
  if (!name) return '';
  return SHEET_ALIASES[name] || name;
}

// =========================================================================
// HELPER UMUM & KONEKTOR DATABASE PINTAR
// =========================================================================
function parseAman(val, fallbackVal) {
  if (val === undefined || val === null) return fallbackVal;
  if (typeof val === 'object') return val;
  try {
    return JSON.parse(val);
  } catch (e) {
    return fallbackVal !== undefined ? fallbackVal : val;
  }
}

function getDatabase() {
  try {
    if (SPREADSHEET_ID && SPREADSHEET_ID.trim() !== '') {
      return SpreadsheetApp.openById(SPREADSHEET_ID.trim());
    }
  } catch (e) {
    try {
      const activeSs = SpreadsheetApp.getActiveSpreadsheet();
      if (activeSs) return activeSs;
    } catch (e2) {}
    throw new Error('Gagal membuka Spreadsheet. Pastikan ID Spreadsheet benar dan akun memiliki akses.');
  }
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (!active) throw new Error('Spreadsheet tidak ditemukan.');
  return active;
}

function pingDatabase() {
  try {
    const ss = getDatabase();
    const sheetPeg = ss.getSheetByName('Pegawai');
    const sheetUsers = ss.getSheetByName('Users');
    const jmlPegawai = (sheetPeg && sheetPeg.getLastRow() > 1) ? (sheetPeg.getLastRow() - 1) : 0;
    const jmlUsers = (sheetUsers && sheetUsers.getLastRow() > 1) ? (sheetUsers.getLastRow() - 1) : 0;
    return {
      success: true,
      dbName: ss.getName(),
      jmlPegawai: jmlPegawai,
      jmlUsers: jmlUsers,
      message: 'Terhubung ke: ' + ss.getName() + ' (' + jmlPegawai + ' Pegawai, ' + jmlUsers + ' Akun)'
    };
  } catch (e) {
    return {
      success: false,
      message: e.message || e.toString()
    };
  }
}

function otorisasiPenuhDriveDanDocs() {
  const ss = getDatabase();
  const root = DriveApp.getRootFolder();
  const tempDoc = DocumentApp.create('Test_Otorisasi_Klikcuti');
  const tempId = tempDoc.getId();
  DriveApp.getFileById(tempId).setTrashed(true);
  UrlFetchApp.fetch("[https://www.google.com](https://www.google.com)");
  Logger.log("BERHASIL! Terhubung ke Database: " + ss.getName() + " | Root Drive: " + root.getName());
}

// ==========================================
// FUNGSI SETUP & SINKRONISASI DATABASE OTOMATIS
// ==========================================
function setupDatabase() {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const ss = getDatabase();
    
    const unusedSheet = ss.getSheetByName('Master_Jenis_Cuti');
    if (unusedSheet) {
      try { ss.deleteSheet(unusedSheet); } catch (eDel) {}
    }

    const sheetsData = [
      { name: 'Users', headers: ['Username', 'Password', 'Role'] },
      { name: 'Pegawai', headers: ['NIP', 'Nama_Pegawai', 'No_WA', 'Jabatan', 'Golongan', 'Unit_Kerja', 'Link_Barcode_TTD', 'Jenis_Kepegawaian', 'Status'] },
      { name: 'Masa_Kerja', headers: ['NIP', 'Nama_Pegawai', 'Masa_Kerja_Tahun', 'Masa_Kerja_Bulan', 'TMT'] },
      { name: 'Master_Cuti', headers: ['NIP', 'Nama_Pegawai', 'N', 'N-1', 'N-2', 'Kuota_Besar', 'Kuota_Sakit', 'Kuota_Melahirkan', 'Kuota_Penting', 'Kuota_CLTN', 'Diambil_N', 'Diambil_N-1', 'Diambil_N-2', 'Diambil_Besar', 'Diambil_Sakit', 'Diambil_Melahirkan', 'Diambil_Penting', 'Diambil_CLTN'] },
      { name: 'Master_Libur', headers: ['Tanggal_Libur', 'Keterangan'] },
      { name: 'Pengajuan_Cuti', headers: ['ID_Cuti', 'Tanggal_Pengajuan', 'NIP', 'Mulai', 'Sampai', 'Lama_Cuti', 'Jenis_Cuti', 'Alasan', 'Alamat_Cuti', 'Formulir', 'Lampiran_File', 'Status_Approval', 'Tgl_Approval', 'Catatan_Approval', 'No_HP', 'Nama_Atasan', 'NIP_Atasan', 'Tanggal_Disetujui_Atasan', 'Nama_Pemberi_Cuti', 'NIP_Pemberi_Cuti', 'Tanggal_Disetujui_Pemberi_Cuti', 'No_Surat'] },
      { name: 'Petugas_Cuti', headers: ['NIP', 'Nama_Pegawai', 'Jabatan'] },
      { name: 'Atasan_PNS', headers: ['Nama_Pegawai', 'NIP'] },
      { name: 'Atasan_PPPK', headers: ['Nama_Pegawai', 'NIP'] },
      { name: 'Pemberi_Cuti', headers: ['Nama_Pegawai', 'NIP'] }
    ];

    sheetsData.forEach(function(sheetInfo) {
      let sheet = ss.getSheetByName(sheetInfo.name);
      if (!sheet) {
        sheet = ss.insertSheet(sheetInfo.name);
        sheet.appendRow(sheetInfo.headers);
        sheet.getRange(1, 1, 1, sheetInfo.headers.length).setFontWeight("bold").setBackground("#d0e0e3");
      } else if (sheet.getLastRow() === 0) {
        sheet.appendRow(sheetInfo.headers);
        sheet.getRange(1, 1, 1, sheetInfo.headers.length).setFontWeight("bold").setBackground("#d0e0e3");
      }
    });

    const defaultHash = hashPassword('123456');
    const sheetUsers = ss.getSheetByName('Users');
    const sheetPeg = ss.getSheetByName('Pegawai');
    const sheetMK = ss.getSheetByName('Masa_Kerja');
    const sheetCuti = ss.getSheetByName('Master_Cuti');

    if (sheetPeg && sheetPeg.getLastRow() > 0) {
      let headersPeg = sheetPeg.getRange(1, 1, 1, sheetPeg.getLastColumn()).getDisplayValues()[0].map(function(h) { return h.toString().trim().toLowerCase(); });
      const colsToRemove = ['mk_tahun', 'mk_bulan', 'tmt_bulan', 'tmt_tahun'];
      for (let c = headersPeg.length - 1; c >= 0; c--) {
        if (colsToRemove.indexOf(headersPeg[c]) > -1) {
          sheetPeg.deleteColumn(c + 1);
        }
      }
    }

    let existingUsersMap = {};
    if (sheetUsers.getLastRow() > 1) {
      let uVals = sheetUsers.getDataRange().getDisplayValues();
      let uRaws = sheetUsers.getDataRange().getValues();
      for (let i = 1; i < uVals.length; i++) {
        let uKey = bersihkanNip(uVals[i][0].toString().indexOf('E+') > -1 ? uRaws[i][0] : uVals[i][0]).toLowerCase();
        if (uKey) existingUsersMap[uKey] = { pass: uVals[i][1] || defaultHash, role: uVals[i][2] || 'pegawai' };
      }
    }
    if (!existingUsersMap['admin']) {
      existingUsersMap['admin'] = { pass: defaultHash, role: 'admin' };
    }

    let existingMKSet = {};
    if (sheetMK && sheetMK.getLastRow() > 1) {
      let mkVals = sheetMK.getDataRange().getDisplayValues();
      let mkRaws = sheetMK.getDataRange().getValues();
      for (let i = 1; i < mkVals.length; i++) {
        let nipMK = bersihkanNip(mkVals[i][0].toString().indexOf('E+') > -1 ? mkRaws[i][0] : mkVals[i][0]);
        if (nipMK) existingMKSet[nipMK] = true;
      }
    }

    let existingCutiSet = {};
    if (sheetCuti && sheetCuti.getLastRow() > 1) {
      let cVals = sheetCuti.getDataRange().getDisplayValues();
      let cRaws = sheetCuti.getDataRange().getValues();
      for (let i = 1; i < cVals.length; i++) {
        let nipC = bersihkanNip(cVals[i][0].toString().indexOf('E+') > -1 ? cRaws[i][0] : cVals[i][0]);
        if (nipC) existingCutiSet[nipC] = true;
      }
    }

    let newUsersRows = [];
    let newMKRows = [];
    let newCutiRows = [];

    if (sheetPeg && sheetPeg.getLastRow() > 1) {
      let pegVals = sheetPeg.getDataRange().getDisplayValues();
      let pegRaws = sheetPeg.getDataRange().getValues();

      for (let i = 1; i < pegVals.length; i++) {
        let rawNip = pegVals[i][0].toString().indexOf('E+') > -1 ? pegRaws[i][0] : pegVals[i][0];
        let nipPeg = bersihkanNip(rawNip);
        if (!nipPeg || nipPeg === '-') continue;
        let namaPeg = pegVals[i][1] ? pegVals[i][1].toString().trim() : '-';
        let keyNip = nipPeg.toLowerCase();

        if (!existingUsersMap[keyNip]) {
          existingUsersMap[keyNip] = { pass: defaultHash, role: 'pegawai' };
        }

        if (!existingCutiSet[nipPeg]) {
          newCutiRows.push(["'" + nipPeg, namaPeg, 12, 0, 0, 90, 14, 90, 30, 1096, 0, 0, 0, 0, 0, 0, 0, 0]);
          existingCutiSet[nipPeg] = true;
        }

        if (!existingMKSet[nipPeg]) {
          let tmtFormatted = '';
          if (nipPeg.length === 18) {
            let thnNip = parseInt(nipPeg.substring(8, 12), 10);
            let blnNip = parseInt(nipPeg.substring(12, 14), 10);
            if (!isNaN(thnNip) && thnNip > 1960 && !isNaN(blnNip) && blnNip >= 1 && blnNip <= 12) {
              tmtFormatted = '01-' + (blnNip < 10 ? '0' + blnNip : blnNip) + '-' + thnNip;
            }
          }
          newMKRows.push(["'" + nipPeg, namaPeg, 0, 0, "'" + tmtFormatted]);
          existingMKSet[nipPeg] = true;
        }
      }
    }

    for (let u in existingUsersMap) {
      let uObj = existingUsersMap[u];
      let formattedUser = u === 'admin' ? 'admin' : ("'" + u.replace(/[^0-9]/g, ''));
      newUsersRows.push([formattedUser, uObj.pass, uObj.role]);
    }

    if (newUsersRows.length > 0) {
      sheetUsers.clearContents();
      sheetUsers.appendRow(['Username', 'Password', 'Role']);
      sheetUsers.getRange(1, 1, 1, 3).setFontWeight("bold").setBackground("#d0e0e3");
      sheetUsers.getRange(2, 1, newUsersRows.length, 3).setValues(newUsersRows);
    }

    if (newMKRows.length > 0) {
      sheetMK.getRange(sheetMK.getLastRow() + 1, 1, newMKRows.length, newMKRows[0].length).setValues(newMKRows);
    }

    if (newCutiRows.length > 0) {
      sheetCuti.getRange(sheetCuti.getLastRow() + 1, 1, newCutiRows.length, newCutiRows[0].length).setValues(newCutiRows);
    }

    return { 
      success: true, 
      message: 'Sinkronisasi Database berhasil! Total Akun Siap Login: ' + newUsersRows.length + ' (Password default: 123456)'
    };
  } catch (e) {
    return { success: false, message: 'Gagal sinkronisasi database: ' + e.message };
  } finally {
    lock.releaseLock();
  }
}

// ==========================================
// FUNGSI TANGGAL, MASA KERJA & NORMALISASI NIP
// ==========================================
function bersihkanNip(val) {
  if (val === undefined || val === null || val === '') return '';
  if (typeof val === 'number') {
    return val.toLocaleString('fullwide', { useGrouping: false }).replace(/\D/g, '');
  }
  let str = val.toString()
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\s+/g, '')
    .replace(/^'+/, '')
    .trim();
  
  if (str.toLowerCase() === 'admin') return 'admin';
  
  if (/^\d+[.,]\d+E\+\d+$/i.test(str)) {
    let num = Number(str.replace(',', '.'));
    if (!isNaN(num)) {
      return num.toLocaleString('fullwide', { useGrouping: false }).replace(/\D/g, '');
    }
  }
  return str.replace(/[^a-zA-Z0-9]/g, '');
}

function isNipCocok(nipDb, nipInput) {
  const a = bersihkanNip(nipDb).toLowerCase();
  const b = bersihkanNip(nipInput).toLowerCase();
  if (!a || !b) return false;
  return a === b;
}

function parseTanggalKeDateAman(tglInput) {
  if (!tglInput) return new Date();
  if (tglInput instanceof Date && !isNaN(tglInput.getTime())) return tglInput;
  const str = tglInput.toString().trim();
  
  const matchIso = str.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (matchIso) {
    return new Date(parseInt(matchIso[1], 10), parseInt(matchIso[2], 10) - 1, parseInt(matchIso[3], 10));
  }
  const matchId = str.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
  if (matchId) {
    const p1 = parseInt(matchId[1], 10);
    const p2 = parseInt(matchId[2], 10);
    const yr = parseInt(matchId[3], 10);
    if (p2 > 12 && p1 <= 12) {
      return new Date(yr, p1 - 1, p2);
    }
    return new Date(yr, p2 - 1, p1);
  }
  const d = new Date(str);
  return isNaN(d.getTime()) ? new Date() : d;
}

function formatTglAman(tgl) {
  if (!tgl) return '-';
  if (tgl instanceof Date) {
    if (isNaN(tgl.getTime())) return '-';
    return Utilities.formatDate(tgl, "GMT+7", "dd-MM-yyyy");
  }
  if (typeof tgl === 'string') {
    let clean = tgl.trim();
    if (!clean || clean === '-') return '-';
    var matchIso = clean.match(/^(\d{4})-(\d{2})-(\d{2})(T|$)/);
    if (matchIso) return matchIso[3] + '-' + matchIso[2] + '-' + matchIso[1];
    var matchSlash = clean.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
    if (matchSlash) {
      let d = parseInt(matchSlash[1], 10);
      let m = parseInt(matchSlash[2], 10);
      let y = matchSlash[3];
      if (m > 12 && d <= 12) {
        let temp = d; d = m; m = temp;
      }
      return (d < 10 ? '0' + d : d) + '-' + (m < 10 ? '0' + m : m) + '-' + y;
    }
  }
  return tgl.toString();
}

function formatTgl(dateObject) {
  if (!dateObject) return '';
  const d = parseTanggalKeDateAman(dateObject);
  if (isNaN(d.getTime())) return dateObject.toString();
  return Utilities.formatDate(d, "GMT+7", "yyyy-MM-dd");
}

function hitungMasaKerjaDariSheet(ss, nip, tglPengajuan) {
  const cleanNip = bersihkanNip(nip);
  const targetDate = parseTanggalKeDateAman(tglPengajuan);
  const sheetMK = ss.getSheetByName('Masa_Kerja');

  let mkTahunDasar = 0;
  let mkBulanDasar = 0;
  let tmtRaw = '';
  let ditemukan = false;

  if (sheetMK && sheetMK.getLastRow() > 1) {
    const rawData = sheetMK.getDataRange().getValues();
    const dispData = sheetMK.getDataRange().getDisplayValues();
    for (let i = 1; i < dispData.length; i++) {
      const kandidatNip = dispData[i][0].toString().indexOf('E+') > -1 ? rawData[i][0] : dispData[i][0];
      if (kandidatNip && isNipCocok(kandidatNip, cleanNip)) {
        mkTahunDasar = parseInt(dispData[i][2], 10) || 0;
        mkBulanDasar = parseInt(dispData[i][3], 10) || 0;
        tmtRaw = rawData[i][4] instanceof Date ? rawData[i][4] : (dispData[i][4] ? dispData[i][4].toString().replace(/^'+/, '').trim() : '');
        ditemukan = true;
        break;
      }
    }
  }

  let tambahanTahun = 0;
  let tambahanBulan = 0;

  if (tmtRaw && tmtRaw !== '' && tmtRaw !== '-') {
    const tmtDate = parseTanggalKeDateAman(tmtRaw);
    if (!isNaN(tmtDate.getTime()) && tmtDate <= targetDate) {
      let diffYears = targetDate.getFullYear() - tmtDate.getFullYear();
      let diffMonths = targetDate.getMonth() - tmtDate.getMonth();
      let diffDays = targetDate.getDate() - tmtDate.getDate();

      if (diffDays < 0) diffMonths -= 1;
      if (diffMonths < 0) {
        diffYears -= 1;
        diffMonths += 12;
      }
      if (diffYears >= 0) {
        tambahanTahun = diffYears;
        tambahanBulan = diffMonths;
      }
    }
  } else if (!ditemukan && cleanNip.length === 18) {
    const thnNip = parseInt(cleanNip.substring(8, 12), 10);
    const blnNip = parseInt(cleanNip.substring(12, 14), 10);
    if (!isNaN(thnNip) && thnNip > 1965 && !isNaN(blnNip) && blnNip >= 1 && blnNip <= 12) {
      const tmtNipDate = new Date(thnNip, blnNip - 1, 1);
      if (tmtNipDate <= targetDate) {
        let diffYears = targetDate.getFullYear() - tmtNipDate.getFullYear();
        let diffMonths = targetDate.getMonth() - tmtNipDate.getMonth();
        if (diffMonths < 0) {
          diffYears -= 1;
          diffMonths += 12;
        }
        tambahanTahun = Math.max(0, diffYears);
        tambahanBulan = Math.max(0, diffMonths);
      }
    }
  }

  let totalBulan = mkBulanDasar + tambahanBulan;
  let totalTahun = mkTahunDasar + tambahanTahun + Math.floor(totalBulan / 12);
  let sisaBulan = totalBulan % 12;

  if (totalTahun < 0) { totalTahun = 0; sisaBulan = 0; }
  return totalTahun + " Tahun " + sisaBulan + " Bulan";
}

function extractDriveFileId(url) {
  if (!url || typeof url !== 'string') return null;
  const cleanUrl = url.trim();
  if (!cleanUrl) return null;
  
  const matchD = cleanUrl.match(/\/d\/([a-zA-Z0-9_-]{15,})/);
  if (matchD && matchD[1]) return matchD[1];
  
  const matchId = cleanUrl.match(/[?&]id=([a-zA-Z0-9_-]{15,})/);
  if (matchId && matchId[1]) return matchId[1];

  if (/^[a-zA-Z0-9_-]{20,}$/.test(cleanUrl)) return cleanUrl;
  return null;
}

function cariDataPegawaiLengkap(ss, nip, tglPengajuan) {
  if (!nip) return { nip: '-', nama: '-', hp: '-', jabatan: '-', golongan: '-', unit: '-', linkBarcode: '', jenis_kepegawaian: 'PNS', status: 'Aktif', mk: '0 Tahun 0 Bulan' };
  const targetNip = bersihkanNip(nip);
  
  const sheet = ss.getSheetByName('Pegawai');
  if (sheet && sheet.getLastRow() > 1) {
    const rawData = sheet.getDataRange().getValues();
    const dispData = sheet.getDataRange().getDisplayValues();
    for (let i = 1; i < dispData.length; i++) {
      const kandidatNip = dispData[i][0].toString().indexOf('E+') > -1 ? rawData[i][0] : dispData[i][0];
      if (kandidatNip && isNipCocok(kandidatNip, targetNip)) {
        return {
          nip: targetNip,
          nama: dispData[i][1] ? dispData[i][1].toString().trim() : '-',
          hp: dispData[i][2] ? dispData[i][2].toString().replace(/^'+/, '').trim() : '',
          jabatan: (dispData[i][3] && dispData[i][3].toString().trim() !== '') ? dispData[i][3].toString().trim() : 'Pegawai / Aparatur',
          golongan: (dispData[i][4] && dispData[i][4].toString().trim() !== '') ? dispData[i][4].toString().trim() : '-',
          unit: (dispData[i][5] && dispData[i][5].toString().trim() !== '') ? dispData[i][5].toString().trim() : 'Pengadilan Agama Lumajang',
          linkBarcode: dispData[i][6] ? dispData[i][6].toString().trim() : '',
          jenis_kepegawaian: dispData[i][7] ? dispData[i][7].toString().toUpperCase().trim() : 'PNS',
          status: dispData[i][8] ? dispData[i][8].toString().trim() : 'Aktif',
          mk: hitungMasaKerjaDariSheet(ss, targetNip, tglPengajuan)
        };
      }
    }
  }
  return { nip: targetNip, nama: 'Pegawai (' + targetNip + ')', hp: '-', jabatan: '-', golongan: '-', unit: 'Pengadilan Agama Lumajang', linkBarcode: '', jenis_kepegawaian: 'PNS', status: 'Aktif', mk: hitungMasaKerjaDariSheet(ss, targetNip, tglPengajuan) };
}

function getDaftarPetugasCuti() {
  const ss = getDatabase();
  let listPetugas = [];

  const sheetPetugas = ss.getSheetByName('Petugas_Cuti');
  if (sheetPetugas && sheetPetugas.getLastRow() > 1) {
    const rawData = sheetPetugas.getDataRange().getValues();
    const dispData = sheetPetugas.getDataRange().getDisplayValues();
    for (let i = 1; i < dispData.length; i++) {
      const rawCell = dispData[i][0].toString().indexOf('E+') > -1 ? rawData[i][0] : dispData[i][0];
      const nip = bersihkanNip(rawCell);
      const nama = dispData[i][1] ? dispData[i][1].toString().trim() : '';
      const jabatan = dispData[i][2] ? dispData[i][2].toString().trim() : '';

      if (nip) {
        const pegLengkap = cariDataPegawaiLengkap(ss, nip);
        if (!listPetugas.some(function(p) { return isNipCocok(p.nip, nip); })) {
          listPetugas.push({
            nip: nip,
            nama: nama || (pegLengkap ? pegLengkap.nama : '-'),
            jabatan: jabatan || (pegLengkap ? pegLengkap.jabatan : '-'),
            linkBarcode: pegLengkap ? pegLengkap.linkBarcode : ''
          });
        }
      }
    }
  }

  if (listPetugas.length === 0) {
    const sheetPeg = ss.getSheetByName('Pegawai');
    if (sheetPeg && sheetPeg.getLastRow() > 1) {
      const dispData = sheetPeg.getDataRange().getDisplayValues();
      for (let i = 1; i < dispData.length; i++) {
        const nip = bersihkanNip(dispData[i][0]);
        const nama = dispData[i][1] ? dispData[i][1].toString().trim() : '';
        const jabatan = dispData[i][3] ? dispData[i][3].toString().trim() : '';
        const linkBarcode = dispData[i][6] ? dispData[i][6].toString().trim() : '';
        const statusPeg = dispData[i][8] ? dispData[i][8].toString().toLowerCase().trim() : 'aktif';
        if (statusPeg === 'non aktif' || statusPeg === 'mutasi') continue;

        const jabLower = jabatan.toLowerCase();
        if (jabLower.indexOf('kepala sub bagian') > -1 || jabLower.indexOf('analis sumber daya manusia') > -1 || jabLower.indexOf('analis sdm') > -1) {
          listPetugas.push({ nip: nip, nama: nama, jabatan: jabatan, linkBarcode: linkBarcode });
        }
      }
    }
  }

  DAFTAR_PETUGAS_CUTI_FALLBACK.forEach(function(item) {
    if (!listPetugas.some(function(p) { return isNipCocok(p.nip, item.nip); })) {
      const peg = cariDataPegawaiLengkap(ss, item.nip);
      listPetugas.push({
        nip: item.nip,
        nama: (peg && peg.nama.indexOf('Pegawai (') === -1) ? peg.nama : item.nama,
        jabatan: (peg && peg.jabatan && peg.jabatan !== '-') ? peg.jabatan : item.jabatan,
        linkBarcode: peg ? peg.linkBarcode : ''
      });
    }
  });

  return listPetugas;
}

function cariPetugasCutiPintar(ss, nipInput, namaInput, jabatanInput) {
  const cleanTargetNip = bersihkanNip(nipInput);
  let pegMaster = cariDataPegawaiLengkap(ss, cleanTargetNip);
  let linkBarcodeFinal = pegMaster ? pegMaster.linkBarcode : '';

  const sheetPetugas = ss.getSheetByName('Petugas_Cuti');
  if (sheetPetugas && sheetPetugas.getLastRow() > 1) {
    const rawData = sheetPetugas.getDataRange().getValues();
    const dispData = sheetPetugas.getDataRange().getDisplayValues();
    for (let i = 1; i < dispData.length; i++) {
      const rawCell = dispData[i][0].toString().indexOf('E+') > -1 ? rawData[i][0] : dispData[i][0];
      const nipRow = bersihkanNip(rawCell);
      if (isNipCocok(nipRow, cleanTargetNip)) {
        return {
          nip: nipRow,
          nama: dispData[i][1] ? dispData[i][1].toString().trim() : (pegMaster ? pegMaster.nama : '-'),
          jabatan: dispData[i][2] ? dispData[i][2].toString().trim() : (pegMaster ? pegMaster.jabatan : '-'),
          linkBarcode: linkBarcodeFinal
        };
      }
    }
  }

  return {
    nip: cleanTargetNip,
    nama: pegMaster ? pegMaster.nama : (namaInput || '-'),
    jabatan: pegMaster ? pegMaster.jabatan : (jabatanInput || '-'),
    linkBarcode: linkBarcodeFinal
  };
}

// ==========================================
// FUNGSI AUTENTIKASI PINTAR & KEAMANAN TOKEN
// ==========================================
function getSecretKey() {
  const propKey = PropertiesService.getScriptProperties().getProperty('KLIKCUTI_SECRET');
  if (propKey) return propKey;
  return 'KLIKCUTI-SECRET-KEY-2026';
}

function verifyToken(token, requiredRole) {
  try {
    if (!token || typeof token !== 'string') return false;
    const decoded = Utilities.base64Decode(token);
    const tokenStr = Utilities.newBlob(decoded).getDataAsString();
    const parts = tokenStr.split('|');
    if (parts.length < 3) return false;
    const tokenRole = parts[1];
    const tokenSecret = parts[2];
    
    if (tokenSecret !== getSecretKey()) return false;
    if (requiredRole && tokenRole !== requiredRole) return false;
    return true;
  } catch (e) {
    return false;
  }
}

function hashPassword(password) {  
  const rawHash = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, password.toString().trim());
  return rawHash.map(function(byte) { return ('0' + (byte & 0xFF).toString(16)).slice(-2); }).join('');
}

function loginUser(username, password) {
  try {
    const ss = getDatabase();
    let sheetUsers = ss.getSheetByName('Users');
    if (!sheetUsers || sheetUsers.getLastRow() <= 1) {
      setupDatabase();
      sheetUsers = ss.getSheetByName('Users');
    }

    const inputUser = bersihkanNip(username).toLowerCase();
    const inputPass = (password || '').toString().trim();
    const secretKey = getSecretKey();

    const rawUsers = sheetUsers.getLastRow() > 1 ? sheetUsers.getDataRange().getValues() : [];
    const dataUsers = sheetUsers.getLastRow() > 1 ? sheetUsers.getDataRange().getDisplayValues() : [];
    const hashedInput = hashPassword(inputPass);
    let userValid = false;
    let userRole = 'pegawai';
    let userExistsInSheet = false;

    for (let i = 1; i < dataUsers.length; i++) {
      let rawCell = dataUsers[i][0].toString().indexOf('E+') > -1 ? rawUsers[i][0] : dataUsers[i][0];
      let cellUser = bersihkanNip(rawCell).toLowerCase();
      let cellPass = dataUsers[i][1] ? dataUsers[i][1].toString().trim() : '';
      
      if (cellUser === inputUser) {
        userExistsInSheet = true;
        const isDefaultEmpty = (cellPass === '' && inputPass === '123456');
        if (cellPass === hashedInput || cellPass === inputPass || isDefaultEmpty) {
          userValid = true;
          userRole = dataUsers[i][2] ? dataUsers[i][2].toString().toLowerCase().trim() : 'pegawai';
          if (cellPass !== hashedInput) {
            sheetUsers.getRange(i + 1, 2).setValue(hashedInput);
          }
          break;
        }
      }
    }

    if (!userValid && !userExistsInSheet && inputUser === 'admin' && inputPass === '123456') {
      sheetUsers.appendRow(['admin', hashPassword('123456'), 'admin']);
      userValid = true;
      userRole = 'admin';
    }

    if (!userValid && !userExistsInSheet && inputUser !== 'admin') {
      const cekPeg = cariDataPegawaiLengkap(ss, inputUser);
      if (cekPeg && cekPeg.nama && cekPeg.nama.indexOf('Pegawai (') === -1) {
        if (inputPass === '123456') {
          sheetUsers.appendRow(["'" + inputUser, hashedInput, 'pegawai']);
          userValid = true;
          userRole = 'pegawai';
        } else {
          return { success: false, message: 'Akun Anda baru diinisialisasi. Gunakan password default 123456 atau klik menu Daftar Akun.' };
        }
      }
    }

    if (userValid) {
      if (inputUser === 'admin' || userRole === 'admin') {
        const pegAdmin = cariDataPegawaiLengkap(ss, inputUser);
        return { 
          success: true, 
          token: Utilities.base64Encode(inputUser + '|admin|' + secretKey), 
          role: 'admin', 
          username: inputUser, 
          nama: (pegAdmin && pegAdmin.nama.indexOf('Pegawai (') === -1) ? pegAdmin.nama : 'Administrator Sistem', 
          jabatan: (pegAdmin && pegAdmin.jabatan !== '-') ? pegAdmin.jabatan : 'Super Admin' 
        };
      }

      const peg = cariDataPegawaiLengkap(ss, inputUser);
      const statusLower = (peg && peg.status) ? peg.status.toLowerCase().trim() : 'aktif';
      if (['non aktif', 'nonaktif', 'mutasi'].indexOf(statusLower) > -1) {
        return { success: false, message: 'Akses ditolak. Akun Anda berstatus ' + peg.status + '.' };
      }
      return { 
        success: true, 
        token: Utilities.base64Encode(inputUser + '|' + userRole + '|' + secretKey), 
        role: userRole, 
        username: inputUser, 
        nama: (peg && peg.nama !== '-') ? peg.nama : inputUser, 
        jabatan: (peg && peg.jabatan !== '-') ? peg.jabatan : '' 
      };
    }

    return { success: false, message: 'NIP tidak ditemukan atau Password salah. (Gunakan password default 123456 jika baru pertama kali masuk)' };
  } catch (err) {
    return { success: false, message: 'Error Internal Database: ' + err.message };
  }
}

function registerUser(username, password) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const ss = getDatabase();
    let sheetUsers = ss.getSheetByName('Users');
    if (!sheetUsers) {
      setupDatabase();
      sheetUsers = ss.getSheetByName('Users');
    }
    
    const cleanNip = bersihkanNip(username);
    const cleanPass = (password || '').toString().trim();
    if (!cleanPass || cleanPass.length < 4) {
      return { success: false, message: 'Password minimal 4 karakter.' };
    }

    const cekPeg = cariDataPegawaiLengkap(ss, cleanNip);
    if (!cekPeg || cekPeg.nama.indexOf('Pegawai (') === 0) {
      return { success: false, message: 'NIP (' + cleanNip + ') tidak ditemukan dalam Master Data Pegawai.' };
    }
    
    const rawData = sheetUsers.getDataRange().getValues();
    const data = sheetUsers.getDataRange().getDisplayValues();
    const defaultHash = hashPassword('123456');

    for (let i = 1; i < data.length; i++) {
      const rawCell = data[i][0].toString().indexOf('E+') > -1 ? rawData[i][0] : data[i][0];
      if (isNipCocok(rawCell, cleanNip)) {
        const existingPass = data[i][1] ? data[i][1].toString().trim() : '';
        if (existingPass !== '' && existingPass !== defaultHash && existingPass !== '123456') {
          return { success: false, message: 'Akun sudah terdaftar dan aktif. Gunakan menu Lupa Password atau hubungi Admin.' };
        }
        sheetUsers.getRange(i + 1, 1).setValue("'" + cleanNip);
        sheetUsers.getRange(i + 1, 2).setValue(hashPassword(cleanPass));
        return { success: true, message: 'Akun berhasil diaktifkan dengan password baru! Silakan login.' };
      }
    }

    sheetUsers.appendRow(["'" + cleanNip, hashPassword(cleanPass), 'pegawai']);
    return { success: true, message: 'Akun berhasil didaftarkan! Silakan login.' };
  } catch (e) {
    return { success: false, message: 'Gagal mendaftarkan akun: ' + e.message };
  } finally {
    lock.releaseLock();
  }
}

function forgotPasswordUser(username, newPassword) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const ss = getDatabase();
    let sheetUsers = ss.getSheetByName('Users');
    if (!sheetUsers) {
      setupDatabase();
      sheetUsers = ss.getSheetByName('Users');
    }
    
    const cleanNip = bersihkanNip(username);
    if (cleanNip.toLowerCase() === 'admin') {
      return { success: false, message: 'Password Admin hanya dapat diubah melalui tabel Users oleh Administrator.' };
    }

    const cleanPass = (newPassword || '').toString().trim();
    if (!cleanPass) return { success: false, message: 'Password baru tidak boleh kosong.' };

    const cekPeg = cariDataPegawaiLengkap(ss, cleanNip);
    if (!cekPeg || cekPeg.nama.indexOf('Pegawai (') === 0) {
      return { success: false, message: 'NIP (' + cleanNip + ') tidak ditemukan.' };
    }

    const rawData = sheetUsers.getDataRange().getValues();
    const data = sheetUsers.getDataRange().getDisplayValues();
    let updated = false;
    for (let i = 1; i < data.length; i++) {
      const rawCell = data[i][0].toString().indexOf('E+') > -1 ? rawData[i][0] : data[i][0];
      if (isNipCocok(rawCell, cleanNip)) {
        sheetUsers.getRange(i + 1, 1).setValue("'" + cleanNip);
        sheetUsers.getRange(i + 1, 2).setValue(hashPassword(cleanPass));
        updated = true;
      }
    }
    if (updated) {
      return { success: true, message: 'Password berhasil diubah. Silakan login.' };
    }

    sheetUsers.appendRow(["'" + cleanNip, hashPassword(cleanPass), 'pegawai']);
    return { success: true, message: 'Akun berhasil diaktifkan dengan password baru. Silakan login.' };
  } catch (e) {
    return { success: false, message: 'Gagal mereset password: ' + e.message };
  } finally {
    lock.releaseLock();
  }
}

// ==========================================
// INFORMASI KUOTA CUTI (LENGKAP & AKURAT)
// ==========================================
function getIndeksKolomMasterCuti(headers) {
  const h1 = (headers && headers[1]) ? headers[1].toString().trim().toLowerCase() : '';
  const hasNamaCol = (h1.indexOf('nama') > -1);
  const offset = hasNamaCol ? 0 : -1;

  const findCol = function(names, defaultIdx) {
    if (!Array.isArray(names)) names = [names];
    for (let n = 0; n < names.length; n++) {
      const target = names[n].toLowerCase().replace(/[\s_-]+/g, '');
      for (let i = 0; i < headers.length; i++) {
        if (headers[i]) {
          const cleanH = headers[i].toString().trim().toLowerCase().replace(/[\s_-]+/g, '');
          if (cleanH === target) return i;
        }
      }
    }
    return Math.max(0, defaultIdx + offset);
  };

  return {
    nip: findCol(['NIP'], 0),
    namaPegawai: hasNamaCol ? 1 : -1,
    thBerjalan: findCol(['N', 'Tahun_Berjalan', 'Kuota_N', 'Cuti_Tahunan'], 2),
    sisa1: findCol(['N-1', 'N1', 'Sisa_Tahun_Lalu'], 3),
    sisa2: findCol(['N-2', 'N2', 'Sisa_2_Tahun_Lalu'], 4),
    kBesar: findCol(['Kuota_Besar', 'Cuti_Besar', 'Besar'], 5),
    kSakit: findCol(['Kuota_Sakit', 'Cuti_Sakit', 'Sakit'], 6),
    kLahir: findCol(['Kuota_Melahirkan', 'Cuti_Melahirkan', 'Melahirkan'], 7),
    kPenting: findCol(['Kuota_Penting', 'Kuota_Alasan_Penting', 'Alasan_Penting', 'Penting'], 8),
    kCltn: findCol(['Kuota_CLTN', 'Cuti_CLTN', 'CLTN', 'Diluar_Tanggungan'], 9),
    dN: findCol(['Diambil_N', 'Diambil_Tahunan_N', 'Pakai_N'], 10),
    dN1: findCol(['Diambil_N-1', 'Diambil_N1', 'Diambil_Tahunan_N1'], 11),
    dN2: findCol(['Diambil_N-2', 'Diambil_N2', 'Diambil_Tahunan_N2'], 12),
    dBesar: findCol(['Diambil_Besar', 'Pakai_Besar'], 13),
    dSakit: findCol(['Diambil_Sakit', 'Pakai_Sakit'], 14),
    dLahir: findCol(['Diambil_Melahirkan', 'Pakai_Melahirkan'], 15),
    dPenting: findCol(['Diambil_Penting', 'Diambil_Alasan_Penting', 'Pakai_Penting'], 16),
    dCltn: findCol(['Diambil_CLTN', 'Pakai_CLTN'], 17)
  };
}

function getInfoCuti(nip) {
  const ss = getDatabase();
  const sheetCuti = ss.getSheetByName('Master_Cuti');
  const cleanNip = bersihkanNip(nip);
  const dataPeg = cariDataPegawaiLengkap(ss, cleanNip);
  const isPPPK = (dataPeg.jenis_kepegawaian || '').toString().toUpperCase() === 'PPPK';

  let n_murni = 12;   // Nilai murni kolom N di Master_Cuti
  let n1_murni = 0;   // Nilai murni kolom N-1 di Master_Cuti
  let n2_murni = 0;   // Nilai murni kolom N-2 di Master_Cuti
  let kuotaBesar = 90, kuotaSakit = 14, kuotaMelahirkan = 90, kuotaPenting = 30, kuotaCLTN = 1096;
  let manual = { n: 0, n1: 0, n2: 0, besar: 0, sakit: 0, melahirkan: 0, penting: 0, cltn: 0 };
  let linkBarcode = dataPeg.linkBarcode || '';
  let driveBarcodeId = extractDriveFileId(linkBarcode);

  if (sheetCuti && sheetCuti.getLastRow() > 1) {
    const rawVals = sheetCuti.getDataRange().getValues();
    const allCuti = sheetCuti.getDataRange().getDisplayValues();
    const col = getIndeksKolomMasterCuti(allCuti[0]);

    for (let i = 1; i < allCuti.length; i++) {
      const rawCell = allCuti[i][col.nip].toString().indexOf('E+') > -1 ? rawVals[i][col.nip] : allCuti[i][col.nip];
      if (isNipCocok(rawCell, cleanNip)) {
        const rowVal = rawVals[i]; // Ambil angka langsung dari sel database
        
        // Ambil nilai murni N, N-1, N-2 persis sesuai angka di tabel Master_Cuti tanpa pengurangan apa pun
        n_murni = (rowVal[col.thBerjalan] !== '' && rowVal[col.thBerjalan] !== null && !isNaN(Number(rowVal[col.thBerjalan]))) ? Number(rowVal[col.thBerjalan]) : 12;
        n1_murni = (rowVal[col.sisa1] !== '' && rowVal[col.sisa1] !== null && !isNaN(Number(rowVal[col.sisa1]))) ? Number(rowVal[col.sisa1]) : 0;
        n2_murni = (rowVal[col.sisa2] !== '' && rowVal[col.sisa2] !== null && !isNaN(Number(rowVal[col.sisa2]))) ? Number(rowVal[col.sisa2]) : 0;

        kuotaBesar = (rowVal[col.kBesar] !== '' && !isNaN(Number(rowVal[col.kBesar]))) ? Number(rowVal[col.kBesar]) : 90;
        kuotaSakit = (rowVal[col.kSakit] !== '' && !isNaN(Number(rowVal[col.kSakit]))) ? Number(rowVal[col.kSakit]) : 14;
        kuotaMelahirkan = (rowVal[col.kLahir] !== '' && !isNaN(Number(rowVal[col.kLahir]))) ? Number(rowVal[col.kLahir]) : 90;
        kuotaPenting = (rowVal[col.kPenting] !== '' && !isNaN(Number(rowVal[col.kPenting]))) ? Number(rowVal[col.kPenting]) : 30;
        kuotaCLTN = (rowVal[col.kCltn] !== '' && !isNaN(Number(rowVal[col.kCltn]))) ? Number(rowVal[col.kCltn]) : 1096;

        manual.n = Number(rowVal[col.dN]) || 0;
        manual.n1 = Number(rowVal[col.dN1]) || 0;
        manual.n2 = Number(rowVal[col.dN2]) || 0;
        manual.besar = Number(rowVal[col.dBesar]) || 0;
        manual.sakit = Number(rowVal[col.dSakit]) || 0;
        manual.melahirkan = Number(rowVal[col.dLahir]) || 0;
        manual.penting = Number(rowVal[col.dPenting]) || 0;
        manual.cltn = Number(rowVal[col.dCltn]) || 0;
        break;
      }
    }
  }

  // Jika PPPK: Cuti tahunan hanya berjalan (n) dan tidak dapat diakumulasi (n-1 & n-2 = 0)
  // serta tidak berhak atas Cuti Besar, Cuti Alasan Penting, dan CLTN (PP No. 49/2018)
  if (isPPPK) {
    n1_murni = 0;
    n2_murni = 0;
    kuotaBesar = 0;
    kuotaPenting = 0;
    kuotaCLTN = 0;
    manual.n1 = 0;
    manual.n2 = 0;
    manual.besar = 0;
    manual.penting = 0;
    manual.cltn = 0;
  }

  // RUMUS: (n-2) + (n-1) + (n) = Total Hak Cuti Tahunan
  const totalHakCuti = n2_murni + n1_murni + n_murni;
  const totalDiambilSemua = manual.n + manual.n1 + manual.n2;
  const totalSisaKeseluruhan = Math.max(0, totalHakCuti - totalDiambilSemua);

  return { 
    isPPPK: isPPPK,
    jenis_kepegawaian: dataPeg.jenis_kepegawaian || 'PNS',
    // Dikirim murni sesuai database tanpa pengurangan
    tahunBerjalan: n_murni,
    sisaTahunLalu: n1_murni,
    sisa2TahunLalu: n2_murni,
    // Juga disediakan dalam key eksplisit untuk frontend
    hakN: n_murni,
    hakN1: n1_murni,
    hakN2: n2_murni,
    totalHak: totalHakCuti, 
    diambil: totalDiambilSemua, 
    sisa: totalSisaKeseluruhan,
    kuotaBesar: kuotaBesar,
    kuotaSakit: kuotaSakit,
    kuotaMelahirkan: kuotaMelahirkan,
    kuotaPenting: kuotaPenting,
    kuotaCLTN: kuotaCLTN,
    sisaBesar: Math.max(0, kuotaBesar - manual.besar),
    sisaSakit: Math.max(0, kuotaSakit - manual.sakit),
    sisaMelahirkan: Math.max(0, kuotaMelahirkan - manual.melahirkan),
    sisaPenting: Math.max(0, kuotaPenting - manual.penting),
    sisaCLTN: Math.max(0, kuotaCLTN - manual.cltn),
    driveBarcodeId: driveBarcodeId,
    linkBarcode: linkBarcode
  };
}

// ==========================================
// FUNGSI SISTEM CRUD DINAMIS
// ==========================================
function getCrudData(sheetName) {
  const realSheetName = resolveSheetName(sheetName);
  const ss = getDatabase();
  const sheet = ss.getSheetByName(realSheetName);
  if (!sheet) return { headers: [], data: [] };
  
  const data = sheet.getDataRange().getValues();
  const displayData = sheet.getDataRange().getDisplayValues();
  let headers = [];
  let validColCount = 0;
  
  if (data.length > 0) {
    for (let i = 0; i < data[0].length; i++) {
      let hName = data[0][i] ? data[0][i].toString().trim() : '';
      if (hName !== '') {
        headers.push(hName);
        validColCount = i + 1;
      }
    }
  }
  
  let formattedData = [];
  for (let i = 1; i < data.length; i++) {
    let row = data[i]; let newRow = [];
    for (let j = 0; j < validColCount; j++) { 
      if (j === 0) {
        let cellDisp = displayData[i][j];
        newRow.push(cellDisp.toString().indexOf('E+') > -1 ? bersihkanNip(row[j]) : cellDisp);
      } else if (realSheetName === 'Masa_Kerja' && j === 4) {
        newRow.push(row[j] ? formatTglAman(row[j]) : '');
      } else {
        newRow.push((row[j] instanceof Date) ? formatTgl(row[j]) : row[j]); 
      }
    }
    formattedData.push(newRow);
  }

  if (realSheetName === 'Masa_Kerja') {
    headers.push('TOTAL MASA KERJA (SAAT INI)');
    const tglHariIni = new Date();
    for (let i = 0; i < formattedData.length; i++) {
      let nipBaris = formattedData[i][0];
      formattedData[i].push(hitungMasaKerjaDariSheet(ss, nipBaris, tglHariIni));
    }
  }

  if (realSheetName === 'Master_Cuti') {
     const col = getIndeksKolomMasterCuti(headers);
     headers.push('SISA TAHUNAN', 'SISA BESAR', 'SISA SAKIT', 'SISA LAHIR', 'SISA PENTING', 'SISA CLTN');
     for (let i = 0; i < formattedData.length; i++) {
        let r = formattedData[i];
        let s2 = Math.max(0, (parseInt(r[col.sisa2], 10)||0) - (parseInt(r[col.dN2], 10)||0));
        let s1 = Math.max(0, (parseInt(r[col.sisa1], 10)||0) - (parseInt(r[col.dN1], 10)||0));
        let sB = Math.max(0, (parseInt(r[col.thBerjalan], 10)||0) - (parseInt(r[col.dN], 10)||0));
        r.push(
          s2 + s1 + sB, 
          Math.max(0, (r[col.kBesar] !== '' ? parseInt(r[col.kBesar], 10) : 90) - (parseInt(r[col.dBesar], 10)||0)), 
          Math.max(0, (r[col.kSakit] !== '' ? parseInt(r[col.kSakit], 10) : 14) - (parseInt(r[col.dSakit], 10)||0)), 
          Math.max(0, (r[col.kLahir] !== '' ? parseInt(r[col.kLahir], 10) : 90) - (parseInt(r[col.dLahir], 10)||0)), 
          Math.max(0, (r[col.kPenting] !== '' ? parseInt(r[col.kPenting], 10) : 30) - (parseInt(r[col.dPenting], 10)||0)), 
          Math.max(0, (r[col.kCltn] !== '' ? parseInt(r[col.kCltn], 10) : 1096) - (parseInt(r[col.dCltn], 10)||0))
        );
     }
  }
  return { headers: headers, data: formattedData };
}

function saveCrudData(sheetName, rowDataArray, rowIndex) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const realSheetName = resolveSheetName(sheetName);
    const ss = getDatabase();
    const sheet = ss.getSheetByName(realSheetName);
    if (!sheet) return { success: false, message: 'Sheet ' + realSheetName + ' tidak ditemukan.' };
    if (!Array.isArray(rowDataArray)) return { success: false, message: 'Format data tidak valid.' };

    const parsedIdx = (rowIndex !== undefined && rowIndex !== null && rowIndex !== '' && !isNaN(parseInt(rowIndex, 10)))
      ? parseInt(rowIndex, 10)
      : -1;

    if (realSheetName === 'Users') {
      let pwd = rowDataArray[1] ? rowDataArray[1].toString().trim() : '';
      if (pwd === '' && parsedIdx >= 0 && (parsedIdx + 2) <= sheet.getLastRow()) {
        rowDataArray[1] = sheet.getRange(parsedIdx + 2, 2).getDisplayValue();
      } else if (pwd.length !== 64 && pwd !== '') {
        rowDataArray[1] = hashPassword(pwd);
      } else if (pwd === '') {
        rowDataArray[1] = hashPassword('123456');
      }
    }

    if (realSheetName === 'Master_Cuti') rowDataArray = rowDataArray.slice(0, 18);
    if (realSheetName === 'Masa_Kerja') {
      rowDataArray = rowDataArray.slice(0, 5);
      if (rowDataArray[4]) rowDataArray[4] = "'" + formatTglAman(rowDataArray[4]);
    }

    if (['Pegawai', 'Pegawai_Mutasi', 'Master_Cuti', 'Users', 'Masa_Kerja', 'Petugas_Cuti'].indexOf(realSheetName) > -1 && rowDataArray[0]) {
      let cleanFirst = bersihkanNip(rowDataArray[0]);
      if (/^\d{10,}$/.test(cleanFirst)) rowDataArray[0] = "'" + cleanFirst;
    }
    if (['Atasan_PNS', 'Atasan_PPPK', 'Pemberi_Cuti'].indexOf(realSheetName) > -1 && rowDataArray[1]) {
      let cleanSecond = bersihkanNip(rowDataArray[1]);
      if (/^\d{10,}$/.test(cleanSecond)) rowDataArray[1] = "'" + cleanSecond;
    }

    if (parsedIdx >= 0 && (parsedIdx + 2) <= sheet.getLastRow()) {
      sheet.getRange(parsedIdx + 2, 1, 1, rowDataArray.length).setValues([rowDataArray]);
      return { success: true, message: 'Data berhasil diperbarui.' };
    } else {
      sheet.appendRow(rowDataArray);
      if (realSheetName === 'Pegawai') {
        let nipBaru = bersihkanNip(rowDataArray[0]);
        let namaBaru = rowDataArray[1] || '-';
        let sheetMK = ss.getSheetByName('Masa_Kerja');
        if (sheetMK) {
          let tmtDefault = '';
          if (nipBaru.length === 18) {
            let thnNip = nipBaru.substring(8, 12);
            let blnNip = nipBaru.substring(12, 14);
            tmtDefault = '01-' + blnNip + '-' + thnNip;
          }
          sheetMK.appendRow(["'" + nipBaru, namaBaru, 0, 0, "'" + tmtDefault]);
        }
        let sheetUsers = ss.getSheetByName('Users');
        if (sheetUsers) {
          sheetUsers.appendRow(["'" + nipBaru, hashPassword('123456'), 'pegawai']);
        }
      }
      return { success: true, message: 'Data baru berhasil ditambahkan.' };
    }
  } catch (e) {
    return { success: false, message: 'Gagal menyimpan data: ' + e.message };
  } finally {
    lock.releaseLock();
  }
}

function deleteCrudData(sheetName, rowIndex) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const realSheetName = resolveSheetName(sheetName);
    const sheet = getDatabase().getSheetByName(realSheetName);
    const parsedIdx = (rowIndex !== undefined && rowIndex !== null && rowIndex !== '' && !isNaN(parseInt(rowIndex, 10)))
      ? parseInt(rowIndex, 10)
      : -1;

    if (sheet && parsedIdx >= 0 && (parsedIdx + 2) <= sheet.getLastRow()) {
      sheet.deleteRow(parsedIdx + 2);
      return { success: true, message: 'Data berhasil dihapus.' };
    }
    return { success: false, message: 'Gagal menghapus data: Baris tidak ditemukan.' };
  } catch (e) {
    return { success: false, message: 'Gagal menghapus data: ' + e.message };
  } finally {
    lock.releaseLock();
  }
}

// ==========================================
// PENGOLAHAN FORM & PERSETUJUAN
// ==========================================
function getFormDataPengajuan(nip, tglPengajuan) {
  const ss = getDatabase();
  const peg = cariDataPegawaiLengkap(ss, nip, tglPengajuan);
  if (peg && peg.nama && peg.nama.indexOf('Pegawai (') === -1) {
    return { nama: peg.nama, hp: peg.hp, jabatan: peg.jabatan, golongan: peg.golongan, unit: peg.unit, mk: peg.mk, jenis_kepegawaian: peg.jenis_kepegawaian };
  }
  return null;
}

function hitungLamaCuti(start, end) {
  if (!start || !end) return 0;
  const startDate = parseTanggalKeDateAman(start);
  const endDate = parseTanggalKeDateAman(end);
  startDate.setHours(0, 0, 0, 0);
  endDate.setHours(0, 0, 0, 0);
  if (endDate < startDate) return 0;

  let liburNasional = [];
  try {
    const sheetLibur = getDatabase().getSheetByName('Master_Libur');
    if (sheetLibur && sheetLibur.getLastRow() > 1) {
      const dataLibur = sheetLibur.getDataRange().getValues();
      for (let i = 1; i < dataLibur.length; i++) {
        if (dataLibur[i][0]) {
          let tglStr = formatTgl(dataLibur[i][0]);
          if (tglStr) liburNasional.push(tglStr);
        }
      }
    }
  } catch (e) {}

  let count = 0;
  let curDate = new Date(startDate);
  while (curDate <= endDate) {
    let dayOfWeek = curDate.getDay();
    let formattedCur = formatTgl(curDate);
    if (dayOfWeek !== 0 && dayOfWeek !== 6 && liburNasional.indexOf(formattedCur) === -1) {
      count++;
    }
    curDate.setDate(curDate.getDate() + 1);
  }
  return count;
}

function getOptionsPersetujuan() {
  const ss = getDatabase();
  let atasanPNS = []; let atasanPPPK = []; let pejabat = [];
  
  const sheetPNS = ss.getSheetByName('Atasan_PNS');
  if (sheetPNS && sheetPNS.getLastRow() > 1) {
    const data = sheetPNS.getDataRange().getDisplayValues();
    for (let i = 1; i < data.length; i++) { if(data[i][0]) atasanPNS.push({nama: data[i][0].toString().trim(), nip: data[i][1] ? bersihkanNip(data[i][1]) : ''}); }
  }
  
  const sheetPPPK = ss.getSheetByName('Atasan_PPPK');
  if (sheetPPPK && sheetPPPK.getLastRow() > 1) {
    const data = sheetPPPK.getDataRange().getDisplayValues();
    for (let i = 1; i < data.length; i++) { if(data[i][0]) atasanPPPK.push({nama: data[i][0].toString().trim(), nip: data[i][1] ? bersihkanNip(data[i][1]) : ''}); }
  }

  const sheetP = ss.getSheetByName('Pemberi_Cuti');
  if (sheetP && sheetP.getLastRow() > 1) {
    const data = sheetP.getDataRange().getDisplayValues();
    for (let i = 1; i < data.length; i++) { if(data[i][0]) pejabat.push({nama: data[i][0].toString().trim(), nip: data[i][1] ? bersihkanNip(data[i][1]) : ''}); }
  }
  
  return {atasanPNS: atasanPNS, atasanPPPK: atasanPPPK, pejabat: pejabat};
}

function getNomorWaTigaPejabat() {
  const ss = getDatabase();
  const sheet = ss.getSheetByName('Pegawai');
  if (!sheet || sheet.getLastRow() <= 1) return [];

  const data = sheet.getDataRange().getDisplayValues();
  const headers = data[0];

  let idxNama = 1; let idxNoWa = 2; let idxJabatan = 3; let idxStatus = 8;

  for (let h = 0; h < headers.length; h++) {
    let namaHeader = headers[h].toString().trim().toLowerCase();
    if (namaHeader === 'nama' || namaHeader === 'nama_pegawai') idxNama = h;
    else if (namaHeader === 'no_wa' || namaHeader === 'no wa') idxNoWa = h;
    else if (namaHeader === 'jabatan') idxJabatan = h;
    else if (namaHeader === 'status') idxStatus = h;
  }

  const daftarTarget = [
    {
      label: 'Analis Sumber Daya Manusia Aparatur Ahli Muda',
      cek: function(jab) {
        return jab.indexOf('analis sumber daya manusia aparatur ahli muda') > -1 || jab.indexOf('analis sdm') > -1;
      }
    },
    {
      label: 'Sekretaris',
      cek: function(jab) {
        return jab === 'sekretaris' || (jab.indexOf('sekretaris') === 0 && jab.indexOf('sub bagian') === -1);
      }
    }
  ];

  let hasilPenerima = [];

  for (let t = 0; t < daftarTarget.length; t++) {
    for (let i = 1; i < data.length; i++) {
      let statusPeg = (data[i][idxStatus] || 'aktif').toString().trim().toLowerCase();
      if (statusPeg === 'non aktif' || statusPeg === 'nonaktif' || statusPeg === 'mutasi') continue;

      let namaPeg = (data[i][idxNama] || '').toString().trim();
      let noWaRaw = (data[i][idxNoWa] || '').toString().trim();
      let jabatanPeg = (data[i][idxJabatan] || '').toString().trim();
      let jabLower = jabatanPeg.toLowerCase();

      if (!jabatanPeg || !noWaRaw) continue;

      if (daftarTarget[t].cek(jabLower)) {
        let cleanWa = noWaRaw.replace(/[^0-9]/g, '');
        if (cleanWa.indexOf('0') === 0) cleanWa = '62' + cleanWa.substring(1);
        else if (cleanWa.indexOf('8') === 0) cleanWa = '62' + cleanWa;

        if (cleanWa.length >= 10) {
          hasilPenerima.push({ jabatan: daftarTarget[t].label, nama: namaPeg, noHp: cleanWa });
          break;
        }
      }
    }
  }
  return hasilPenerima;
}

function siapkanDataNotifikasiWa(payload) {
  const penerimaWa = getNomorWaTigaPejabat();
  const pesanWa = 
    "🔔 *NOTIFIKASI PENGAJUAN CUTI (KLIKCUTI)*\n" +
    "_Pengadilan Agama Lumajang_\n\n" +
    "Assalamu'alaikum Wr. Wb.\n" +
    "Diberitahukan bahwa terdapat pengajuan permohonan cuti baru dengan rincian:\n\n" +
    "👤 *Atas Nama:* " + (payload.nama || '-') + "\n" +
    "🆔 *NIP:* " + bersihkanNip(payload.nip || '-') + "\n" +
    "📋 *Jenis Cuti:* Cuti " + (payload.jenis || '-') + "\n" +
    "⏳ *Lama Cuti:* " + (payload.lama || '0') + " Hari Kerja\n" +
    "📅 *Tanggal Pelaksanaan:* " + formatTglAman(payload.mulai) + " s/d " + formatTglAman(payload.sampai) + "\n\n" +
    "Mohon berkenan untuk melakukan verifikasi dan tindak lanjut pada aplikasi Klikcuti. Terima kasih.";

  return { penerimaWa: penerimaWa, pesanWa: pesanWa };
}

function submitPengajuanCuti(payload) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    if (!payload || !payload.nip) return { success: false, message: 'Data pengajuan tidak lengkap.' };

    const ss = getDatabase();
    const sheet = ss.getSheetByName('Pengajuan_Cuti');
    if (!sheet) return { success: false, message: 'Sheet Pengajuan_Cuti tidak ditemukan.' };
    
    const cleanNip = bersihkanNip(payload.nip);
    const dataPeg = cariDataPegawaiLengkap(ss, cleanNip);
    const isPPPK = (payload.form || '').toString().toUpperCase() === 'PPPK' || (dataPeg.jenis_kepegawaian || '').toString().toUpperCase() === 'PPPK';
    const jenisLower = (payload.jenis || '').toString().toLowerCase();

    // VALIDASI KHUSUS PPPK: Sesuai PP No. 49 Tahun 2018 (Pasal 77-85),
    // Pegawai PPPK hanya berhak atas 3 jenis cuti dalam 1 tahun:
    // 1. Cuti Tahunan, 2. Cuti Sakit, 3. Cuti Melahirkan
    if (isPPPK) {
      const isTahunan = jenisLower.indexOf('tahunan') > -1;
      const isSakit = jenisLower.indexOf('sakit') > -1;
      const isMelahirkan = jenisLower.indexOf('melahirkan') > -1;
      if (!isTahunan && !isSakit && !isMelahirkan) {
        return {
          success: false,
          message: 'Pengajuan ditolak! Pegawai PPPK hanya berhak mendapatkan 3 jenis cuti dalam 1 tahun: Cuti Tahunan, Cuti Sakit, dan Cuti Melahirkan (sesuai PP No. 49 Tahun 2018).'
        };
      }
    }

    const lamaHitungServer = hitungLamaCuti(payload.mulai, payload.sampai);
    const lamaAjuan = lamaHitungServer > 0 ? lamaHitungServer : (parseInt(payload.lama, 10) || 0);
    if (lamaAjuan <= 0) {
      return { success: false, message: 'Lama cuti minimal 1 hari kerja (Pastikan tanggal mulai & selesai benar serta bukan hari libur).' };
    }

    const tglMulaiBaru = parseTanggalKeDateAman(payload.mulai);
    const tglSampaiBaru = parseTanggalKeDateAman(payload.sampai);
    tglMulaiBaru.setHours(0, 0, 0, 0);
    tglSampaiBaru.setHours(0, 0, 0, 0);

    const jenisLower = (payload.jenis || '').toString().toLowerCase();
    let kuotaPendingSejenis = 0;

    if (sheet.getLastRow() > 1) {
      const dataExisting = sheet.getDataRange().getValues();
      const dispExisting = sheet.getDataRange().getDisplayValues();
      const headers = dataExisting[0];
      const idxStat = headers.indexOf('Status_Approval');

      for (let i = 1; i < dataExisting.length; i++) {
        const rawNipRow = dispExisting[i][2].toString().indexOf('E+') > -1 ? dataExisting[i][2] : dispExisting[i][2];
        if (!isNipCocok(rawNipRow, cleanNip)) continue;

        const statRow = (idxStat > -1 && dataExisting[i][idxStat]) ? dataExisting[i][idxStat].toString().trim().toLowerCase() : 'menunggu';
        if (statRow === 'ditolak' || statRow === 'tidak disetujui' || statRow === 'ditangguhkan') continue;

        const mRow = parseTanggalKeDateAman(dataExisting[i][3]);
        const sRow = parseTanggalKeDateAman(dataExisting[i][4]);
        mRow.setHours(0, 0, 0, 0);
        sRow.setHours(0, 0, 0, 0);

        if (tglMulaiBaru <= sRow && tglSampaiBaru >= mRow) {
          return {
            success: false,
            message: 'Pengajuan ditolak! Anda sudah memiliki pengajuan cuti aktif/menunggu pada rentang tanggal ' + formatTglAman(dataExisting[i][3]) + ' s/d ' + formatTglAman(dataExisting[i][4]) + '.'
          };
        }

        if (statRow === 'menunggu') {
          const jenisRow = (dataExisting[i][6] || '').toString().toLowerCase();
          if (
            (jenisLower.indexOf('tahunan') > -1 && jenisRow.indexOf('tahunan') > -1) ||
            (jenisLower.indexOf('sakit') > -1 && jenisRow.indexOf('sakit') > -1) ||
            (jenisLower.indexOf('penting') > -1 && jenisRow.indexOf('penting') > -1) ||
            (jenisLower.indexOf('besar') > -1 && jenisRow.indexOf('besar') > -1) ||
            (jenisLower.indexOf('melahirkan') > -1 && jenisRow.indexOf('melahirkan') > -1) ||
            (jenisLower.indexOf('tanggungan') > -1 && jenisRow.indexOf('tanggungan') > -1)
          ) {
            kuotaPendingSejenis += (parseInt(dataExisting[i][5], 10) || 0);
          }
        }
      }
    }

    const infoKuota = getInfoCuti(cleanNip);
    let sisaTersedia = 0;

    if (jenisLower.indexOf('tahunan') > -1) sisaTersedia = infoKuota.sisa;
    else if (jenisLower.indexOf('sakit') > -1) sisaTersedia = infoKuota.sisaSakit;
    else if (jenisLower.indexOf('penting') > -1) sisaTersedia = infoKuota.sisaPenting;
    else if (jenisLower.indexOf('besar') > -1) sisaTersedia = infoKuota.sisaBesar;
    else if (jenisLower.indexOf('melahirkan') > -1) sisaTersedia = infoKuota.sisaMelahirkan;
    else if (jenisLower.indexOf('tanggungan') > -1) sisaTersedia = infoKuota.sisaCLTN;

    const sisaEfektif = Math.max(0, sisaTersedia - kuotaPendingSejenis);
    if (lamaAjuan > sisaEfektif) {
      let infoPending = kuotaPendingSejenis > 0 ? ' (Dikurangi ' + kuotaPendingSejenis + ' hari pengajuan yang masih berstatus Menunggu)' : '';
      return { 
        success: false, 
        message: 'Pengajuan ditolak! Jumlah hari (' + lamaAjuan + ' hari) melebihi sisa kuota Cuti ' + payload.jenis + ' yang dapat diambil (' + sisaEfektif + ' hari)' + infoPending + '.' 
      };
    }

    const idCuti = 'CT-' + new Date().getTime();
    let fileUrl = '';
    if (payload.fileBase64) {
       try {
         const cleanBase64 = payload.fileBase64.indexOf(',') > -1 ? payload.fileBase64.split(',')[1] : payload.fileBase64;
         const blob = Utilities.newBlob(Utilities.base64Decode(cleanBase64), payload.fileMime || 'application/pdf', payload.fileName || ('Lampiran_' + idCuti));
         const file = DriveApp.createFile(blob);
         file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
         fileUrl = file.getUrl();
       } catch(e) {
         return { success: false, message: 'Gagal mengunggah file lampiran ke Google Drive: ' + e.message };
       }
    }
    
    const cleanHp = payload.hp ? "'" + payload.hp.toString().replace(/^'+/, '').trim() : '';

    sheet.appendRow([
      idCuti, payload.tglPengajuan, "'" + cleanNip, payload.mulai, payload.sampai, lamaAjuan, payload.jenis, payload.alasan, payload.alamat, payload.form, fileUrl,
      'Menunggu', '', '', cleanHp, payload.namaAtasan || '', "'" + bersihkanNip(payload.nipAtasan || ''), payload.tglAtasan || '', payload.namaPejabat || '', "'" + bersihkanNip(payload.nipPejabat || ''), payload.tglPejabat || '', ''
    ]);

    payload.lama = lamaAjuan;
    const notifikasiWaResult = siapkanDataNotifikasiWa(payload);

    return { 
      success: true,
      penerimaWa: notifikasiWaResult.penerimaWa,
      pesanWa: notifikasiWaResult.pesanWa
    };
  } catch (e) {
    return { success: false, message: 'Sistem sedang memproses antrean: ' + e.message };
  } finally {
    lock.releaseLock();
  }
}

function getPersetujuanData(role) {
  if (role !== 'admin') return [];
  const ss = getDatabase();
  const sheetCuti = ss.getSheetByName('Pengajuan_Cuti');
  const sheetPeg = ss.getSheetByName('Pegawai');
  const sheetMut = ss.getSheetByName('Pegawai_Mutasi');
  if(!sheetCuti || sheetCuti.getLastRow() <= 1) return []; 

  const dataCuti = sheetCuti.getDataRange().getValues(); 
  const displayCuti = sheetCuti.getDataRange().getDisplayValues();
  const headers = dataCuti[0];
  let mapPegawai = {};
  
  if (sheetPeg && sheetPeg.getLastRow() > 1) {
    const dataPeg = sheetPeg.getDataRange().getDisplayValues(); 
    const rawPeg = sheetPeg.getDataRange().getValues();
    for(let i=1; i<dataPeg.length; i++) { 
      let cellPeg = dataPeg[i][0].toString().indexOf('E+') > -1 ? rawPeg[i][0] : dataPeg[i][0];
      if(cellPeg) mapPegawai[bersihkanNip(cellPeg)] = dataPeg[i][1]; 
    }
  }
  if (sheetMut && sheetMut.getLastRow() > 1) {
    const dataMut = sheetMut.getDataRange().getDisplayValues(); 
    const rawMut = sheetMut.getDataRange().getValues();
    for(let i=1; i<dataMut.length; i++) { 
      let cellMut = dataMut[i][0].toString().indexOf('E+') > -1 ? rawMut[i][0] : dataMut[i][0];
      if(cellMut) mapPegawai[bersihkanNip(cellMut)] = dataMut[i][1]; 
    }
  }
  
  const result = [];
  let iStatApproval = headers.indexOf('Status_Approval'); 
  let iTglApproval = headers.indexOf('Tgl_Approval'); 
  let iCatApproval = headers.indexOf('Catatan_Approval');
  let iLampiran = headers.indexOf('Lampiran_File');
  let iNoSurat = headers.indexOf('No_Surat');

  for(let i=1; i<dataCuti.length; i++) {
    const row = dataCuti[i];
    if (!row[0]) continue; 
    
    const rawNipCell = displayCuti[i][2].toString().indexOf('E+') > -1 ? row[2] : displayCuti[i][2];
    const nipPemohon = bersihkanNip(rawNipCell);
    let statVal = (iStatApproval > -1 && row[iStatApproval]) ? row[iStatApproval].toString().trim() : '';
    let statApproval = statVal !== '' ? statVal : 'Menunggu';
    let tglM = formatTglAman(row[3]);
    let tglS = formatTglAman(row[4]);
    let tglP = formatTglAman(row[1]);
    let tglA = (iTglApproval > -1 && row[iTglApproval]) ? formatTglAman(row[iTglApproval]) : '';
        
    result.push({
      id: row[0], tgl: tglP, nip: nipPemohon, nama: mapPegawai[nipPemohon] || 'Pegawai (' + nipPemohon + ')',
      mulai: tglM, sampai: tglS, lama: row[5], jenis: row[6], 
      alasan: row[7] || '',
      form: row[9] || 'PNS', lampiran: iLampiran > -1 ? row[iLampiran] : "",
      statusApproval: statApproval, tglApproval: tglA, catatanApproval: iCatApproval > -1 ? row[iCatApproval] : '',
      noSurat: iNoSurat > -1 ? (row[iNoSurat] || '') : ''
    });
  }
  return result.reverse(); 
}

function getRiwayatCutiUser(nip) {
  const sheetCuti = getDatabase().getSheetByName('Pengajuan_Cuti');
  if(!sheetCuti || sheetCuti.getLastRow() <= 1) return [];
  const dataCuti = sheetCuti.getDataRange().getValues(); 
  const displayCuti = sheetCuti.getDataRange().getDisplayValues();
  const headers = dataCuti[0];
  let iStatApproval = headers.indexOf('Status_Approval'); 
  let iTglApproval = headers.indexOf('Tgl_Approval'); 
  let iCatApproval = headers.indexOf('Catatan_Approval');

  const targetNip = bersihkanNip(nip);
  const result = [];
  for(let i=1; i<dataCuti.length; i++) {
    const rawNipCell = displayCuti[i][2].toString().indexOf('E+') > -1 ? dataCuti[i][2] : displayCuti[i][2];
    if(isNipCocok(rawNipCell, targetNip)) {
      let statVal = (iStatApproval > -1 && dataCuti[i][iStatApproval]) ? dataCuti[i][iStatApproval].toString().trim() : '';
      let statApproval = statVal !== '' ? statVal : 'Menunggu';
      let tglM = formatTglAman(dataCuti[i][3]);
      let tglS = formatTglAman(dataCuti[i][4]);
      let tglP = formatTglAman(dataCuti[i][1]);
      let tglA = (iTglApproval > -1 && dataCuti[i][iTglApproval]) ? formatTglAman(dataCuti[i][iTglApproval]) : '';

      result.push({
        id: dataCuti[i][0], tgl: tglP, jenis: dataCuti[i][6], mulai: tglM, sampai: tglS, lama: dataCuti[i][5],
        statusApproval: statApproval, tglApproval: tglA, catatanApproval: iCatApproval > -1 ? dataCuti[i][iCatApproval] : ''
      });
    }
  }
  return result.reverse();
}

function sesuaikanKuotaMasterCuti(ss, nip, jenis, lama, mode) {
  const sheetMasterCuti = ss.getSheetByName('Master_Cuti');
  if (!sheetMasterCuti || !nip || lama <= 0) return;

  let dataMaster = sheetMasterCuti.getDataRange().getValues();
  let dispMaster = sheetMasterCuti.getDataRange().getDisplayValues();
  let hMaster = dataMaster[0];
  const col = getIndeksKolomMasterCuti(hMaster);
  let targetRowIdx = -1;

  for (let j = 1; j < dataMaster.length; j++) {
    let cellM = dispMaster[j][col.nip].toString().indexOf('E+') > -1 ? dataMaster[j][col.nip] : dispMaster[j][col.nip];
    if (isNipCocok(cellM, nip)) {
      targetRowIdx = j;
      break;
    }
  }

  if (targetRowIdx === -1) {
    const pegInfo = cariDataPegawaiLengkap(ss, nip);
    const namaPeg = (pegInfo && pegInfo.nama.indexOf('Pegawai (') === -1) ? pegInfo.nama : '-';
    const newRowDefault = ["'" + bersihkanNip(nip), namaPeg, 12, 0, 0, 90, 14, 90, 30, 1096, 0, 0, 0, 0, 0, 0, 0, 0];
    sheetMasterCuti.appendRow(newRowDefault);
    dataMaster = sheetMasterCuti.getDataRange().getValues();
    targetRowIdx = dataMaster.length - 1;
  }

  let j = targetRowIdx;
  let jenisLower = jenis.toString().toLowerCase();

  if (jenisLower.indexOf('tahunan') > -1) {
    let sisa2_awal = parseInt(dataMaster[j][col.sisa2], 10) || 0;
    let sisa1_awal = parseInt(dataMaster[j][col.sisa1], 10) || 0;
    let diambilN2 = parseInt(dataMaster[j][col.dN2], 10) || 0;
    let diambilN1 = parseInt(dataMaster[j][col.dN1], 10) || 0;
    let diambilN = parseInt(dataMaster[j][col.dN], 10) || 0;

    if (mode === 'potong') {
      let beban = lama;
      let sisaN2 = Math.max(0, sisa2_awal - diambilN2);
      if (beban > 0 && sisaN2 > 0) {
        let p2 = Math.min(beban, sisaN2);
        diambilN2 += p2;
        beban -= p2;
      }
      let sisaN1 = Math.max(0, sisa1_awal - diambilN1);
      if (beban > 0 && sisaN1 > 0) {
        let p1 = Math.min(beban, sisaN1);
        diambilN1 += p1;
        beban -= p1;
      }
      if (beban > 0) diambilN += beban;
    } else if (mode === 'kembalikan') {
      let refund = lama;
      if (refund > 0 && diambilN > 0) {
        let rN = Math.min(refund, diambilN);
        diambilN -= rN;
        refund -= rN;
      }
      if (refund > 0 && diambilN1 > 0) {
        let rN1 = Math.min(refund, diambilN1);
        diambilN1 -= rN1;
        refund -= rN1;
      }
      if (refund > 0 && diambilN2 > 0) {
        let rN2 = Math.min(refund, diambilN2);
        diambilN2 -= rN2;
        refund -= rN2;
      }
    }

    sheetMasterCuti.getRange(j + 1, col.dN2 + 1).setValue(Math.max(0, diambilN2));
    sheetMasterCuti.getRange(j + 1, col.dN1 + 1).setValue(Math.max(0, diambilN1));
    sheetMasterCuti.getRange(j + 1, col.dN + 1).setValue(Math.max(0, diambilN));
  } else {
    let targetColIdx = -1;
    if (jenisLower.indexOf('sakit') > -1) targetColIdx = col.dSakit;
    else if (jenisLower.indexOf('melahirkan') > -1) targetColIdx = col.dLahir;
    else if (jenisLower.indexOf('besar') > -1) targetColIdx = col.dBesar;
    else if (jenisLower.indexOf('penting') > -1) targetColIdx = col.dPenting;
    else if (jenisLower.indexOf('tanggungan') > -1) targetColIdx = col.dCltn;

    if (targetColIdx > -1) {
      let diambilSkrg = parseInt(dataMaster[j][targetColIdx], 10) || 0;
      let nilaiBaru = (mode === 'potong') ? (diambilSkrg + lama) : Math.max(0, diambilSkrg - lama);
      sheetMasterCuti.getRange(j + 1, targetColIdx + 1).setValue(nilaiBaru);
    }
  }
}

function ubahStatusCutiPro(idCuti, statusBaru, tglAksi, catatan, tglAtasan, tglPejabat, noSurat) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    const ss = getDatabase();
    const sheet = ss.getSheetByName('Pengajuan_Cuti');
    const data = sheet.getDataRange().getValues();
    const displayData = sheet.getDataRange().getDisplayValues();
    const headers = data[0];
  
    let colStatApproval = headers.indexOf('Status_Approval') + 1; 
    let colTglApproval = headers.indexOf('Tgl_Approval') + 1; 
    let colCatApproval = headers.indexOf('Catatan_Approval') + 1;
    let idxTglAtasan = headers.indexOf('Tgl_Atasan') > -1 ? headers.indexOf('Tgl_Atasan') : headers.indexOf('Tanggal_Disetujui_Atasan');
    let colTglAtasan = idxTglAtasan > -1 ? idxTglAtasan + 1 : 18; 
    let idxTglPejabat = headers.indexOf('Tgl_Pejabat') > -1 ? headers.indexOf('Tgl_Pejabat') : (headers.indexOf('Tanggal_Disetujui_Pemberi_Cuti') > -1 ? headers.indexOf('Tanggal_Disetujui_Pemberi_Cuti') : headers.indexOf('Tanggal_Disetujui_Pember_Cuti'));
    let colTglPejabat = idxTglPejabat > -1 ? idxTglPejabat + 1 : 21;
    let colNoSurat = headers.indexOf('No_Surat') + 1;
    if (colNoSurat === 0) { colNoSurat = headers.length + 1; sheet.getRange(1, colNoSurat).setValue('No_Surat'); }

    for (let i = 1; i < data.length; i++) {
      if (data[i][0].toString().trim() === (idCuti || '').toString().trim()) {
        let statusLama = (colStatApproval > 0) ? data[i][colStatApproval - 1].toString().trim().toLowerCase() : '';
        let statusBaruLower = (statusBaru || '').toString().trim().toLowerCase();

        let rawNipCell = displayData[i][2].toString().indexOf('E+') > -1 ? data[i][2] : displayData[i][2];
        let nip = bersihkanNip(rawNipCell);
        let lama = parseInt(data[i][5], 10) || 0;
        let jenis = data[i][6].toString();

        if (statusBaruLower === 'disetujui' && statusLama !== 'disetujui') {
          sesuaikanKuotaMasterCuti(ss, nip, jenis, lama, 'potong');
        } else if (statusLama === 'disetujui' && statusBaruLower !== 'disetujui') {
          sesuaikanKuotaMasterCuti(ss, nip, jenis, lama, 'kembalikan');
        }

        if (colStatApproval > 0) sheet.getRange(i + 1, colStatApproval).setValue(statusBaru);
        if (colTglApproval > 0) sheet.getRange(i + 1, colTglApproval).setValue(tglAksi);
        if (colCatApproval > 0) sheet.getRange(i + 1, colCatApproval).setValue(catatan);
        sheet.getRange(i + 1, colTglAtasan).setValue(tglAtasan || '');
        sheet.getRange(i + 1, colTglPejabat).setValue(tglPejabat || '');
        sheet.getRange(i + 1, colNoSurat).setValue(noSurat || '');

        return { success: true, message: 'Keputusan berhasil disimpan & kuota telah disesuaikan.' };
      }
    }
    return { success: false, message: 'Data cuti tidak ditemukan.' };
  } catch (e) {
    return { success: false, message: 'Sistem sedang memproses persetujuan lain: ' + e.message };
  } finally {
    lock.releaseLock();
  }
}

function hapusPengajuanCuti(idCuti) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const ss = getDatabase();
    const sheet = ss.getSheetByName('Pengajuan_Cuti');
    if (!sheet || sheet.getLastRow() <= 1) return { success: false, message: 'Data tidak ditemukan.' };
    
    const data = sheet.getDataRange().getValues();
    const displayData = sheet.getDataRange().getDisplayValues();
    const headers = data[0];
    let idxStat = headers.indexOf('Status_Approval');
    let idxLampiran = headers.indexOf('Lampiran_File');

    for (let i = 1; i < data.length; i++) {
      if (data[i][0].toString().trim() === (idCuti || '').toString().trim()) {
        let statusSekarang = (idxStat > -1 && data[i][idxStat]) ? data[i][idxStat].toString().trim().toLowerCase() : '';
        
        if (statusSekarang === 'disetujui') {
          let rawNipCell = displayData[i][2].toString().indexOf('E+') > -1 ? data[i][2] : displayData[i][2];
          let nip = bersihkanNip(rawNipCell);
          let lama = parseInt(data[i][5], 10) || 0;
          let jenis = data[i][6].toString();
          sesuaikanKuotaMasterCuti(ss, nip, jenis, lama, 'kembalikan');
        }

        if (idxLampiran > -1 && data[i][idxLampiran]) {
          const lampId = extractDriveFileId(data[i][idxLampiran].toString());
          if (lampId) {
            try { DriveApp.getFileById(lampId).setTrashed(true); } catch (eTrash) {}
          }
        }

        sheet.deleteRow(i + 1);
        return { success: true, message: 'Pengajuan cuti beserta lampirannya berhasil dihapus.' };
      }
    }
    return { success: false, message: 'ID Cuti tidak ditemukan.' };
  } catch (e) {
    return { success: false, message: 'Gagal menghapus pengajuan: ' + e.message };
  } finally {
    lock.releaseLock();
  }
}

function editPengajuanCuti(idCuti, mulaiBaru, sampaiBaru, lamaBaru, alasanBaru) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const ss = getDatabase();
    const sheet = ss.getSheetByName('Pengajuan_Cuti');
    if (!sheet || sheet.getLastRow() <= 1) return { success: false, message: 'Data tidak ditemukan.' };
    
    const data = sheet.getDataRange().getValues();
    const displayData = sheet.getDataRange().getDisplayValues();
    const headers = data[0];
    let idxMulai = headers.indexOf('Mulai');
    let idxSampai = headers.indexOf('Sampai');
    let idxLama = headers.indexOf('Lama_Cuti');
    let idxAlasan = headers.indexOf('Alasan');
    let idxStat = headers.indexOf('Status_Approval');

    for (let i = 1; i < data.length; i++) {
      if (data[i][0].toString().trim() === (idCuti || '').toString().trim()) {
        let statusSekarang = (idxStat > -1 && data[i][idxStat]) ? data[i][idxStat].toString().trim().toLowerCase() : '';
        let lamaLama = parseInt(data[i][idxLama], 10) || 0;
        
        let hitungOtomatis = hitungLamaCuti(mulaiBaru, sampaiBaru);
        let lamaBaruInt = hitungOtomatis > 0 ? hitungOtomatis : (parseInt(lamaBaru, 10) || 0);
        if (lamaBaruInt <= 0) return { success: false, message: 'Lama cuti minimal 1 hari kerja.' };

        let rawNipCell = displayData[i][2].toString().indexOf('E+') > -1 ? data[i][2] : displayData[i][2];
        let nip = bersihkanNip(rawNipCell);
        let jenis = data[i][6].toString();
        let jenisLower = jenis.toLowerCase();

        const infoKuota = getInfoCuti(nip);
        let sisaTersedia = 0;
        if (jenisLower.indexOf('tahunan') > -1) sisaTersedia = infoKuota.sisa;
        else if (jenisLower.indexOf('sakit') > -1) sisaTersedia = infoKuota.sisaSakit;
        else if (jenisLower.indexOf('penting') > -1) sisaTersedia = infoKuota.sisaPenting;
        else if (jenisLower.indexOf('besar') > -1) sisaTersedia = infoKuota.sisaBesar;
        else if (jenisLower.indexOf('melahirkan') > -1) sisaTersedia = infoKuota.sisaMelahirkan;
        else if (jenisLower.indexOf('tanggungan') > -1) sisaTersedia = infoKuota.sisaCLTN;

        const batasMaksimal = (statusSekarang === 'disetujui') ? (sisaTersedia + lamaLama) : sisaTersedia;
        if (lamaBaruInt > batasMaksimal) {
          return { success: false, message: 'Gagal! Lama cuti baru (' + lamaBaruInt + ' hari) melebihi sisa kuota tersedia (' + batasMaksimal + ' hari).' };
        }

        if (statusSekarang === 'disetujui' && lamaLama !== lamaBaruInt) {
          sesuaikanKuotaMasterCuti(ss, nip, jenis, lamaLama, 'kembalikan');
          sesuaikanKuotaMasterCuti(ss, nip, jenis, lamaBaruInt, 'potong');
        }

        if (idxMulai > -1) sheet.getRange(i + 1, idxMulai + 1).setValue(mulaiBaru);
        if (idxSampai > -1) sheet.getRange(i + 1, idxSampai + 1).setValue(sampaiBaru);
        if (idxLama > -1) sheet.getRange(i + 1, idxLama + 1).setValue(lamaBaruInt);
        if (idxAlasan > -1) sheet.getRange(i + 1, idxAlasan + 1).setValue(alasanBaru);
        return { success: true, message: 'Data pengajuan cuti berhasil diperbarui (' + lamaBaruInt + ' hari kerja).' };
      }
    }
    return { success: false, message: 'ID Cuti tidak ditemukan.' };
  } catch (e) {
    return { success: false, message: 'Gagal mengubah pengajuan cuti: ' + e.message };
  } finally {
    lock.releaseLock();
  }
}

function replaceTextAman(body, placeholder, nilai) {
  const safeVal = (nilai !== undefined && nilai !== null) ? nilai.toString().replace(/\$/g, '$$$$') : '-';
  body.replaceText(placeholder, safeVal);
}

// ==========================================
// FUNGSI HELPER CETAK DOKUMEN & SISIPKAN BARCODE
// ==========================================
function ambilBlobBarcode(linkDrive, fallbackText) {
  const isImageBlobValid = function(b) {
    if (!b) return false;
    try {
      const ct = (b.getContentType() || '').toLowerCase();
      return ct.indexOf('image/png') > -1 || ct.indexOf('image/jpeg') > -1 || ct.indexOf('image/jpg') > -1 || ct.indexOf('image/gif') > -1;
    } catch (e) {
      return false;
    }
  };

  if (linkDrive) {
    const fileId = extractDriveFileId(linkDrive);
    if (fileId) {
      try {
        const file = DriveApp.getFileById(fileId);
        const driveBlob = file.getBlob();
        if (isImageBlobValid(driveBlob)) return driveBlob;
      } catch (eDrive) {
        try {
          const thumbUrl = '[https://drive.google.com/thumbnail?id=](https://drive.google.com/thumbnail?id=)' + fileId + '&sz=w300';
          const resp = UrlFetchApp.fetch(thumbUrl, { muteHttpExceptions: true });
          if (resp.getResponseCode() === 200 && isImageBlobValid(resp.getBlob())) {
            return resp.getBlob();
          }
        } catch (eThumb) {}
      }
    } else if (linkDrive.indexOf('http') === 0) {
      try {
        const respDirect = UrlFetchApp.fetch(linkDrive, { muteHttpExceptions: true });
        if (respDirect.getResponseCode() === 200 && isImageBlobValid(respDirect.getBlob())) {
          return respDirect.getBlob();
        }
      } catch (eUrl) {}
    }
  }

  if (fallbackText) {
    try {
      const qrUrl = '[https://api.qrserver.com/v1/create-qr-code/?size=150x150&margin=2&data=](https://api.qrserver.com/v1/create-qr-code/?size=150x150&margin=2&data=)' + encodeURIComponent(fallbackText);
      const response = UrlFetchApp.fetch(qrUrl, { muteHttpExceptions: true });
      if (response.getResponseCode() === 200 && isImageBlobValid(response.getBlob())) {
        return response.getBlob();
      }
    } catch (eQr) {}
  }
  return null;
}

function sisipkanBarcodeKeDokumen(body, placeholder, linkBarcodeDrive, fallbackText, ukuranPx) {
  if (!placeholder) return;
  let searchResult = body.findText(placeholder);
  if (!searchResult) return;

  const blob = ambilBlobBarcode(linkBarcodeDrive, fallbackText);
  if (!blob) {
    replaceTextAman(body, placeholder, '');
    return;
  }

  let maxIter = 10;
  const size = ukuranPx || 45;

  while (searchResult !== null && maxIter > 0) {
    maxIter--;
    try {
      const element = searchResult.getElement();
      const textElem = element.asText();
      const parent = element.getParent();

      if (parent.getType() === DocumentApp.ElementType.PARAGRAPH || parent.getType() === DocumentApp.ElementType.LIST_ITEM) {
        const para = parent.asParagraph();
        const align = para.getAlignment();

        textElem.deleteText(searchResult.getStartOffset(), searchResult.getEndOffsetInclusive());

        const img = para.appendInlineImage(blob);
        img.setWidth(size).setHeight(size);

        if (align !== null) {
          try { para.setAlignment(align); } catch (eAlign) {}
        }
      } else {
        replaceTextAman(body, placeholder, '');
        break;
      }
    } catch (errInsert) {
      try { replaceTextAman(body, placeholder, ''); } catch (e2) {}
      break;
    }
    searchResult = body.findText(placeholder);
  }
}

function gantiBarcodePetugasDiTabelCatatan(body, linkBarcodeDrive, fallbackText, ukuranPx) {
  const daftarTagPetugas = ['<<QR_PETUGAS>>', '<<BARCODE_PETUGAS>>', '<<PARAF_PETUGAS>>', '<<TTD_PETUGAS>>'];
  let tagDitemukan = false;

  for (let i = 0; i < daftarTagPetugas.length; i++) {
    if (body.findText(daftarTagPetugas[i])) {
      sisipkanBarcodeKeDokumen(body, daftarTagPetugas[i], linkBarcodeDrive, fallbackText, ukuranPx || 40);
      tagDitemukan = true;
    }
  }
  if (tagDitemukan) return;

  const blob = ambilBlobBarcode(linkBarcodeDrive, fallbackText);
  if (!blob) return;

  try {
    const tables = body.getTables();
    for (let t = 0; t < tables.length; t++) {
      const table = tables[t];
      for (let r = 0; r < table.getNumRows(); r++) {
        const row = table.getRow(r);
        for (let c = 0; c < row.getNumCells(); c++) {
          const cellText = row.getCell(c).getText().toUpperCase();
          if (cellText.indexOf('PARAF') > -1 && cellText.indexOf('PETUGAS') > -1) {
            for (let targetR = r; targetR < Math.min(table.getNumRows(), r + 4); targetR++) {
              const targetRow = table.getRow(targetR);
              if (c >= targetRow.getNumCells()) continue;
              const targetCell = targetRow.getCell(c);

              for (let ch = 0; ch < targetCell.getNumChildren(); ch++) {
                const child = targetCell.getChild(ch);
                if (child.getType() === DocumentApp.ElementType.PARAGRAPH) {
                  const para = child.asParagraph();
                  for (let el = 0; el < para.getNumChildren(); el++) {
                    if (para.getChild(el).getType() === DocumentApp.ElementType.INLINE_IMAGE) {
                      para.getChild(el).removeFromParent();
                      const newImg = para.insertInlineImage(el, blob);
                      newImg.setWidth(ukuranPx || 40).setHeight(ukuranPx || 40);
                      return;
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  } catch (eTable) {}
}

function bangunDokumenCutiOtomatis(newFileName, formPilihan) {
  const doc = DocumentApp.create(newFileName);
  const body = doc.getBody();
  body.appendParagraph('FORMULIR PERMINTAAN DAN PEMBERIAN CUTI (' + formPilihan + ')').setHeading(DocumentApp.ParagraphHeading.HEADING2);
  body.appendParagraph('Nomor Surat: <<NO_SURAT>> | Tanggal: <<TGL_PENGAJUAN>>');
  body.appendTable([
    ['Nama', '<<NAMA>>', 'NIP', '<<NIP>>'],
    ['Jabatan', '<<JABATAN>>', 'Masa Kerja', '<<MASA_KERJA>>'],
    ['Unit Kerja', '<<UNIT_KERJA>>', 'Golongan', '<<GOLONGAN>>']
  ]);
  body.appendParagraph('Alasan Cuti: <<ALASAN>>');
  body.appendParagraph('Lama Cuti: <<LAMA_CUTI>> Hari (<<TGL_MULAI>> s/d <<TGL_SAMPAI>>)');
  body.appendParagraph('Alamat Selama Cuti: <<ALAMAT_CUTI>> | Telp: <<HP>>');
  body.appendTable([
    ['Pemohon', 'Atasan Langsung', 'Paraf Petugas Cuti', 'Pejabat Pemberi Cuti'],
    ['<<QR_PEGAWAI>>', '<<QR_ATASAN>>', '<<QR_PETUGAS>>', '<<QR_PEJABAT>>'],
    ['<<NAMA>>\nNIP. <<NIP>>', '<<NAMA_ATASAN>>\nNIP. <<NIP_ATASAN>>', '', '<<NAMA_BERI_CUTI>>\nNIP. <<NIP_BERI_CUTI>>']
  ]);
  doc.saveAndClose();
  return DriveApp.getFileById(doc.getId());
}

function cetakFormCuti(idCuti, jenisForm, nipPetugasCuti) {
  try {
    const ss = getDatabase();
    const sheetPengajuan = ss.getSheetByName('Pengajuan_Cuti');
    let pengajuan = {}; 
    let nip = ''; 
    let rawTglPengajuan = null;
    
    if (sheetPengajuan && sheetPengajuan.getLastRow() > 1) {
      const data = sheetPengajuan.getDataRange().getValues();
      const disp = sheetPengajuan.getDataRange().getDisplayValues();
      const idxNoSurat = data[0].indexOf('No_Surat');
      const idxStatus = data[0].indexOf('Status_Approval');

      for (let i = 1; i < data.length; i++) { 
        if (data[i][0].toString().trim() === (idCuti || '').toString().trim()) { 
          let rawNipCell = disp[i][2].toString().indexOf('E+') > -1 ? data[i][2] : disp[i][2];
          nip = bersihkanNip(rawNipCell);
          rawTglPengajuan = data[i][1];
          let noSuratVal = (idxNoSurat > -1 && data[i][idxNoSurat]) ? data[i][idxNoSurat].toString() : '';
          let statusVal = (idxStatus > -1 && data[i][idxStatus]) ? data[i][idxStatus].toString().trim() : 'Menunggu';
          let cleanHpPengajuan = disp[i][14] ? disp[i][14].toString().replace(/^'+/, '').trim() : '';

          pengajuan = {
            tglPengajuan: formatTglAman(data[i][1]), 
            mulai: formatTglAman(data[i][3]), 
            sampai: formatTglAman(data[i][4]), 
            lama: data[i][5] || '0', 
            jenis: data[i][6] ? data[i][6].toString().toLowerCase() : '', 
            alasan: data[i][7] || '-', 
            alamat: data[i][8] || '-', 
            formAsli: data[i][9] || 'PNS',
            statusApproval: statusVal,
            hp: cleanHpPengajuan, 
            namaAtasan: data[i][15] || '-', 
            nipAtasan: bersihkanNip(disp[i][16]),
            tglAtasan: formatTglAman(data[i][17]), 
            namaPejabat: data[i][18] || '-', 
            nipPejabat: bersihkanNip(disp[i][19]), 
            tglPejabat: formatTglAman(data[i][20]), 
            noSurat: noSuratVal || '-'
          }; 
          break;
        }
      }
    }
    
    if (!nip) return { success: false, message: 'Data pengajuan cuti tidak ditemukan.' };

    const targetNipPetugas = nipPetugasCuti ? bersihkanNip(nipPetugasCuti) : DAFTAR_PETUGAS_CUTI_FALLBACK[0].nip;
    let itemFallbackPetugas = {};
    for (let k = 0; k < DAFTAR_PETUGAS_CUTI_FALLBACK.length; k++) {
      if (isNipCocok(DAFTAR_PETUGAS_CUTI_FALLBACK[k].nip, targetNipPetugas)) {
        itemFallbackPetugas = DAFTAR_PETUGAS_CUTI_FALLBACK[k];
        break;
      }
    }

    const dataPegawai = cariDataPegawaiLengkap(ss, nip, rawTglPengajuan);
    const dataAtasan = cariDataPegawaiLengkap(ss, pengajuan.nipAtasan);
    const dataPejabat = cariDataPegawaiLengkap(ss, pengajuan.nipPejabat);
    const dataPetugas = cariPetugasCutiPintar(ss, targetNipPetugas, itemFallbackPetugas.nama, itemFallbackPetugas.jabatan);

    const infoCutiPeg = getInfoCuti(nip);
    let sisa2 = infoCutiPeg.sisa2TahunLalu;
    let sisa1 = infoCutiPeg.sisaTahunLalu;
    let sisaB = infoCutiPeg.tahunBerjalan;
    let sisaTotalTahunan = infoCutiPeg.sisa;
    let sisaBesar = infoCutiPeg.sisaBesar;
    let sisaSakit = infoCutiPeg.sisaSakit;
    let sisaMelahirkan = infoCutiPeg.sisaMelahirkan;
    let sisaPenting = infoCutiPeg.sisaPenting;
    let sisaCLTN = infoCutiPeg.sisaCLTN;

    let formPilihan = (jenisForm || pengajuan.formAsli || 'PNS').toUpperCase();
    let templateId = (formPilihan === 'PPPK') ? TEMPLATE_PPPK_ID : TEMPLATE_PNS_ID; 
    const safeNama = (dataPegawai.nama || 'Pegawai').replace(/[^a-zA-Z0-9]/g, '_');
    const newFileName = 'Form_Cuti_' + formPilihan + '_' + safeNama + '_' + idCuti;
    
    let tempFile = null;
    try {
      if (templateId && templateId.trim() !== '') {
        const fileTemplate = DriveApp.getFileById(templateId.trim());
        tempFile = fileTemplate.makeCopy(newFileName);
      } else {
        tempFile = bangunDokumenCutiOtomatis(newFileName, formPilihan);
      }
    } catch (errCopy) {
      tempFile = bangunDokumenCutiOtomatis(newFileName, formPilihan);
    }

    const docId = tempFile.getId();
    
    try {
      const doc = DocumentApp.openById(docId);
      const body = doc.getBody();
      
      replaceTextAman(body, '<<NAMA>>', dataPegawai.nama || '-'); 
      replaceTextAman(body, '<<NIP>>', dataPegawai.nip || '-'); 
      replaceTextAman(body, '<<JABATAN>>', dataPegawai.jabatan || '-');
      replaceTextAman(body, '<<UNIT_KERJA>>', dataPegawai.unit || '-'); 
      replaceTextAman(body, '<<MASA_KERJA>>', dataPegawai.mk || '-');
      replaceTextAman(body, '<<MK>>', dataPegawai.mk || '-');
      replaceTextAman(body, '<<MASAKERJA>>', dataPegawai.mk || '-'); 
      replaceTextAman(body, '<<GOLONGAN>>', dataPegawai.golongan || '-'); 
      replaceTextAman(body, '<<TGL_PENGAJUAN>>', pengajuan.tglPengajuan || '-'); 
      replaceTextAman(body, '<<NO_SURAT>>', pengajuan.noSurat || '-'); 
      replaceTextAman(body, '<<ALASAN>>', pengajuan.alasan || '-');
      replaceTextAman(body, '<<LAMA_CUTI>>', pengajuan.lama ? pengajuan.lama.toString() : '-'); 
      replaceTextAman(body, '<<TGL_MULAI>>', pengajuan.mulai || '-'); 
      replaceTextAman(body, '<<TGL_SAMPAI>>', pengajuan.sampai || '-'); 
      replaceTextAman(body, '<<ALAMAT_CUTI>>', pengajuan.alamat || '-');
      replaceTextAman(body, '<<HP>>', pengajuan.hp || dataPegawai.hp || '-'); 
      replaceTextAman(body, '<<NAMA_ATASAN>>', pengajuan.namaAtasan || '-'); 
      replaceTextAman(body, '<<NIP_ATASAN>>', pengajuan.nipAtasan || '-'); 
      replaceTextAman(body, '<<TGL_SETUJU_ATASAN>>', pengajuan.tglAtasan || '-');
      replaceTextAman(body, '<<NAMA_BERI_CUTI>>', pengajuan.namaPejabat || '-'); 
      replaceTextAman(body, '<<NIP_BERI_CUTI>>', pengajuan.nipPejabat || '-'); 
      replaceTextAman(body, '<<TGL_SETUJU_BERI_CUTI>>', pengajuan.tglPejabat || '-');
      
      const centang = '✓';
      replaceTextAman(body, '<<CT>>', pengajuan.jenis.indexOf('tahunan') > -1 ? centang : ''); 
      replaceTextAman(body, '<<CS>>', pengajuan.jenis.indexOf('sakit') > -1 ? centang : ''); 
      replaceTextAman(body, '<<CM>>', pengajuan.jenis.indexOf('melahirkan') > -1 ? centang : '');
      replaceTextAman(body, '<<CB>>', pengajuan.jenis.indexOf('besar') > -1 ? centang : ''); 
      replaceTextAman(body, '<<CAP>>', pengajuan.jenis.indexOf('penting') > -1 ? centang : ''); 
      replaceTextAman(body, '<<CLTN>>', pengajuan.jenis.indexOf('tanggungan') > -1 ? centang : '');
      
      replaceTextAman(body, '<<2_TH_LALU>>', sisa2.toString()); 
      replaceTextAman(body, '<<TH_LALU>>', sisa1.toString()); 
      replaceTextAman(body, '<<TH_BERJALAN>>', sisaB.toString()); 
      replaceTextAman(body, '<<SISA_CUTI>>', sisaTotalTahunan.toString());
      
      replaceTextAman(body, '<<S_CB>>', sisaBesar + ' Hari');
      replaceTextAman(body, '<<S_CS>>', sisaSakit + ' Hari');
      replaceTextAman(body, '<<S_CM>>', sisaMelahirkan + ' Hari');
      replaceTextAman(body, '<<S_CAP>>', sisaPenting + ' Hari');
      replaceTextAman(body, '<<S_CLTN>>', sisaCLTN + ' Hari');

      sisipkanBarcodeKeDokumen(body, '<<QR_PEGAWAI>>', dataPegawai.linkBarcode, 'Ditandatangani oleh: ' + dataPegawai.nama + ' (NIP. ' + dataPegawai.nip + ')', 40);
      sisipkanBarcodeKeDokumen(body, '<<QR_ATASAN>>', dataAtasan.linkBarcode, 'Disetujui Atasan: ' + pengajuan.namaAtasan + ' (NIP. ' + pengajuan.nipAtasan + ')', 40);
      gantiBarcodePetugasDiTabelCatatan(body, dataPetugas.linkBarcode, 'Paraf Petugas Cuti: ' + dataPetugas.nama + ' (NIP. ' + dataPetugas.nip + ')', 40);
      sisipkanBarcodeKeDokumen(body, '<<QR_PEJABAT>>', dataPejabat.linkBarcode, 'Disetujui Pejabat: ' + pengajuan.namaPejabat + ' (NIP. ' + pengajuan.nipPejabat + ')', 40);

      body.replaceText('<<[a-zA-Z0-9_]+>>', ''); 
      doc.saveAndClose();
      
      const pdfBlob = tempFile.getAs('application/pdf');
      const pdfBase64 = Utilities.base64Encode(pdfBlob.getBytes());
      
      tempFile.setTrashed(true);
      
      return { 
        success: true, 
        pdfBase64: pdfBase64,
        fileName: newFileName + '.pdf'
      }; 
    } catch (errInner) {
      try { if (tempFile) tempFile.setTrashed(true); } catch (e2) {}
      throw errInner;
    }
  } catch (e) { 
    return { success: false, message: 'Terjadi kesalahan cetak: ' + e.toString() }; 
  }
}

// =========================================================================
// MODUL REKAPITULASI CUTI PEGAWAI PER BULAN, PER TAHUN & SISA CUTI AKHIR DESEMBER
// =========================================================================

/**
 * Mengambil data rekapitulasi permohonan cuti per bulan dan per tahun
 * @param {number|string} tahun - Tahun yang direkap (misal: 2026)
 * @param {number|string} bulan - 'all' atau angka 1-12
 */
function getRekapitulasiCuti(tahun, bulan) {
  try {
    const ss = getDatabase();
    const sheetCuti = ss.getSheetByName('Pengajuan_Cuti');
    const sheetPeg = ss.getSheetByName('Pegawai');
    
    const targetTahun = tahun ? parseInt(tahun, 10) : new Date().getFullYear();
    const targetBulan = (bulan && bulan !== 'all') ? parseInt(bulan, 10) : 'all';

    let listPeg = [];
    if (sheetPeg && sheetPeg.getLastRow() > 1) {
      const pVals = sheetPeg.getDataRange().getDisplayValues();
      const pRaws = sheetPeg.getDataRange().getValues();
      for (let i = 1; i < pVals.length; i++) {
        let rawNip = pVals[i][0].toString().indexOf('E+') > -1 ? pRaws[i][0] : pVals[i][0];
        let cleanN = bersihkanNip(rawNip);
        if (!cleanN || cleanN === '-') continue;
        listPeg.push({
          nip: cleanN,
          nama: pVals[i][1] || '-',
          jabatan: pVals[i][3] || '-',
          golongan: pVals[i][4] || '-',
          unitKerja: pVals[i][5] || 'Pengadilan Agama Lumajang',
          jenisKepegawaian: pVals[i][7] || 'PNS',
          status: pVals[i][8] || 'Aktif'
        });
      }
    }

    let listCuti = [];
    if (sheetCuti && sheetCuti.getLastRow() > 1) {
      const cVals = sheetCuti.getDataRange().getValues();
      const cDisp = sheetCuti.getDataRange().getDisplayValues();
      const headers = cVals[0];
      const iStat = headers.indexOf('Status_Approval');
      const iNoSurat = headers.indexOf('No_Surat');
      
      for (let i = 1; i < cVals.length; i++) {
        let row = cVals[i];
        if (!row[0]) continue;
        let rawNip = cDisp[i][2].toString().indexOf('E+') > -1 ? row[2] : cDisp[i][2];
        let nipPemohon = bersihkanNip(rawNip);
        let status = (iStat > -1 && row[iStat]) ? row[iStat].toString().trim() : 'Menunggu';
        let tglMulai = formatTglAman(row[3]);
        let tglSampai = formatTglAman(row[4]);
        let lama = parseInt(row[5], 10) || 0;
        let jenis = row[6] || 'Tahunan';
        let noSurat = (iNoSurat > -1 && row[iNoSurat]) ? row[iNoSurat] : '';

        let yearMulai = tglMulai ? parseInt(tglMulai.substring(0, 4), 10) : null;
        let monthMulai = tglMulai ? parseInt(tglMulai.substring(5, 7), 10) : null;

        listCuti.push({
          id: row[0],
          tanggalPengajuan: formatTglAman(row[1]),
          nip: nipPemohon,
          mulai: tglMulai,
          sampai: tglSampai,
          lama: lama,
          jenis: jenis,
          alasan: row[7] || '',
          status: status,
          noSurat: noSurat,
          tahun: yearMulai,
          bulan: monthMulai
        });
      }
    }

    // Filter pengajuan cuti yang disetujui pada tahun target
    const cutiDisetujui = listCuti.filter(function(c) {
      if (c.status.toLowerCase() !== 'disetujui') return false;
      if (c.tahun !== targetTahun) return false;
      if (targetBulan !== 'all' && c.bulan !== targetBulan) return false;
      return true;
    });

    // Susun Matriks Pegawai
    let matriks = listPeg.map(function(p) {
      let months = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
      let rincianJenis = { Tahunan: 0, Sakit: 0, AlasanPenting: 0, Melahirkan: 0, Besar: 0, CLTN: 0 };
      let cutiPeg = cutiDisetujui.filter(function(c) { return isNipCocok(c.nip, p.nip); });

      cutiPeg.forEach(function(c) {
        if (c.bulan >= 1 && c.bulan <= 12) {
          months[c.bulan - 1] += c.lama;
        }
        let jLower = (c.jenis || '').toLowerCase();
        if (jLower.indexOf('tahunan') > -1) rincianJenis.Tahunan += c.lama;
        else if (jLower.indexOf('sakit') > -1) rincianJenis.Sakit += c.lama;
        else if (jLower.indexOf('penting') > -1) rincianJenis.AlasanPenting += c.lama;
        else if (jLower.indexOf('lahir') > -1) rincianJenis.Melahirkan += c.lama;
        else if (jLower.indexOf('besar') > -1) rincianJenis.Besar += c.lama;
        else if (jLower.indexOf('tanggung') > -1 || jLower.indexOf('cltn') > -1) rincianJenis.CLTN += c.lama;
      });

      let totalHari = months.reduce(function(a, b) { return a + b; }, 0);
      return {
        nip: p.nip,
        nama: p.nama,
        jabatan: p.jabatan,
        golongan: p.golongan,
        jenisKepegawaian: p.jenisKepegawaian,
        status: p.status,
        months: months,
        totalHari: totalHari,
        totalPengajuan: cutiPeg.length,
        rincianJenis: rincianJenis
      };
    });

    let namaBulan = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    let distribusiBulan = namaBulan.map(function(nama, idx) {
      let blnIdx = idx + 1;
      let items = cutiDisetujui.filter(function(c) { return c.bulan === blnIdx; });
      let totalHariBln = items.reduce(function(a, c) { return a + c.lama; }, 0);
      return {
        bulanIndex: blnIdx,
        nama: nama,
        totalHari: totalHariBln,
        totalPengajuan: items.length
      };
    });

    let totalSemuaHari = cutiDisetujui.reduce(function(a, c) { return a + c.lama; }, 0);

    return {
      success: true,
      tahun: targetTahun,
      bulan: targetBulan,
      totalPegawai: listPeg.length,
      totalPengajuan: cutiDisetujui.length,
      totalHari: totalSemuaHari,
      distribusiBulan: distribusiBulan,
      matriks: matriks,
      daftarDetail: cutiDisetujui
    };
  } catch (err) {
    return { success: false, message: 'Gagal menyusun rekapitulasi cuti: ' + err.toString() };
  }
}

/**
 * Mengambil data rekapitulasi posisi sisa cuti seluruh pegawai pada akhir Desember tahun berjalan
 * Dihitung berdasarkan prinsip regulasi BKN No. 24/2017 & Perma:
 * - Hak cuti tahun berjalan (N) = 12 hari
 * - Pemotongan kuota bertingkat dari N-2 -> N-1 -> N
 * - Sisa N-2 hangus/gugur per 31 Desember
 * - Sisa N-1 dibawa ke tahun depan sebagai N-2 (maksimal 6 hari)
 * - Sisa N dibawa ke tahun depan sebagai N-1 (100%)
 * @param {number|string} tahun - Tahun berjalan yang direkap (misal: 2026)
 */
function getRekapitulasiSisaCutiDesember(tahun) {
  try {
    const ss = getDatabase();
    const sheetPeg = ss.getSheetByName('Pegawai');
    const sheetCuti = ss.getSheetByName('Master_Cuti');
    
    const targetTahun = tahun ? parseInt(tahun, 10) : new Date().getFullYear();

    let listPeg = [];
    if (sheetPeg && sheetPeg.getLastRow() > 1) {
      const pVals = sheetPeg.getDataRange().getDisplayValues();
      const pRaws = sheetPeg.getDataRange().getValues();
      for (let i = 1; i < pVals.length; i++) {
        let rawNip = pVals[i][0].toString().indexOf('E+') > -1 ? pRaws[i][0] : pVals[i][0];
        let cleanN = bersihkanNip(rawNip);
        if (!cleanN || cleanN === '-') continue;
        listPeg.push({
          nip: cleanN,
          nama: pVals[i][1] || '-',
          jabatan: pVals[i][3] || '-',
          golongan: pVals[i][4] || '-',
          unitKerja: pVals[i][5] || 'Pengadilan Agama Lumajang',
          jenisKepegawaian: pVals[i][7] || 'PNS',
          status: pVals[i][8] || 'Aktif'
        });
      }
    }

    let mapMasterCuti = {};
    if (sheetCuti && sheetCuti.getLastRow() > 1) {
      const cVals = sheetCuti.getDataRange().getValues();
      const cDisp = sheetCuti.getDataRange().getDisplayValues();
      const headers = cVals[0];
      const idx = getIndeksKolomMasterCuti(headers);

      for (let i = 1; i < cVals.length; i++) {
        let rawNip = cDisp[i][idx.nip].toString().indexOf('E+') > -1 ? cVals[i][idx.nip] : cDisp[i][idx.nip];
        let cleanN = bersihkanNip(rawNip);
        if (!cleanN) continue;

        mapMasterCuti[cleanN] = {
          n: parseInt(cVals[i][idx.thBerjalan], 10) || 12,
          n1: parseInt(cVals[i][idx.sisa1], 10) || 0,
          n2: parseInt(cVals[i][idx.sisa2], 10) || 0,
          kBesar: parseInt(cVals[i][idx.kBesar], 10) || 90,
          kSakit: parseInt(cVals[i][idx.kSakit], 10) || 14,
          kLahir: parseInt(cVals[i][idx.kLahir], 10) || 90,
          kPenting: parseInt(cVals[i][idx.kPenting], 10) || 30,
          kCltn: parseInt(cVals[i][idx.kCltn], 10) || 1096,
          dN: parseInt(cVals[i][idx.dN], 10) || 0,
          dN1: parseInt(cVals[i][idx.dN1], 10) || 0,
          dN2: parseInt(cVals[i][idx.dN2], 10) || 0,
          dBesar: parseInt(cVals[i][idx.dBesar], 10) || 0,
          dSakit: parseInt(cVals[i][idx.dSakit], 10) || 0,
          dLahir: parseInt(cVals[i][idx.dLahir], 10) || 0,
          dPenting: parseInt(cVals[i][idx.dPenting], 10) || 0,
          dCltn: parseInt(cVals[i][idx.dCltn], 10) || 0
        };
      }
    }

    let rekapPegawai = listPeg.map(function(p) {
      let mc = mapMasterCuti[p.nip] || {
        n: 12, n1: 0, n2: 0,
        kBesar: 90, kSakit: 14, kLahir: 90, kPenting: 30, kCltn: 1096,
        dN: 0, dN1: 0, dN2: 0,
        dBesar: 0, dSakit: 0, dLahir: 0, dPenting: 0, dCltn: 0
      };

      let hakN = mc.n;
      let hakN1 = mc.n1;
      let hakN2 = mc.n2;
      let totalHakAwal = hakN + hakN1 + hakN2;

      let dN = mc.dN;
      let dN1 = mc.dN1;
      let dN2 = mc.dN2;
      let totalTahunanDiambil = dN + dN1 + dN2;

      // Sisa per 31 Desember
      let sisaN2 = Math.max(0, hakN2 - dN2); // HANGUS per 31 Des
      let sisaN1 = Math.max(0, hakN1 - dN1); // Dibawa ke N-2 thn depan (maks 6 hari)
      let sisaN = Math.max(0, hakN - dN);    // Dibawa ke N-1 thn depan (100%)

      let bawaKeN2Depan = Math.min(6, sisaN1);
      let hangusN1 = Math.max(0, sisaN1 - 6);
      let bawaKeN1Depan = sisaN;

      let cutiHangus = sisaN2 + hangusN1;
      let totalSisaDesember = sisaN2 + sisaN1 + sisaN;
      let sisaBisaDibawa = bawaKeN1Depan + bawaKeN2Depan;

      // Proyeksi tahun depan
      let hakBaruDepan = 12;
      let estimasiHakTahunDepan = hakBaruDepan + bawaKeN1Depan + bawaKeN2Depan;

      // Sisa cuti non tahunan
      let sisaSakit = Math.max(0, mc.kSakit - mc.dSakit);
      let sisaPenting = Math.max(0, mc.kPenting - mc.dPenting);
      let sisaBesar = Math.max(0, mc.kBesar - mc.dBesar);
      let sisaLahir = Math.max(0, mc.kLahir - mc.dLahir);
      let sisaCltn = Math.max(0, mc.kCltn - mc.dCltn);

      let catatan = '';
      if (sisaN2 > 0) {
        catatan = '⚠️ ' + sisaN2 + ' hari N-2 hangus per 31 Des';
      } else if (totalTahunanDiambil === 0) {
        catatan = 'ℹ️ Belum menggunakan cuti tahunan';
      } else if (totalSisaDesember === 0) {
        catatan = '✅ Hak cuti tahunan habis terpakai';
      } else {
        catatan = '✅ Sisa ' + sisaBisaDibawa + ' hari dialihkan ke ' + (targetTahun + 1);
      }

      return {
        nip: p.nip,
        nama: p.nama,
        jabatan: p.jabatan,
        golongan: p.golongan,
        jenisKepegawaian: p.jenisKepegawaian,
        status: p.status,
        hakN: hakN,
        hakN1: hakN1,
        hakN2: hakN2,
        totalHakAwal: totalHakAwal,
        diambilN: dN,
        diambilN1: dN1,
        diambilN2: dN2,
        totalTahunanDiambil: totalTahunanDiambil,
        sisaN: sisaN,
        sisaN1: sisaN1,
        sisaN2: sisaN2,
        totalSisaDesember: totalSisaDesember,
        cutiHangus: cutiHangus,
        sisaBisaDibawa: sisaBisaDibawa,
        proyeksiTahunDepan: {
          tahun: targetTahun + 1,
          hakBaruN: hakBaruDepan,
          carryN1: bawaKeN1Depan,
          carryN2: bawaKeN2Depan,
          totalHak: estimasiHakTahunDepan
        },
        sisaSakit: sisaSakit,
        sisaPenting: sisaPenting,
        sisaBesar: sisaBesar,
        sisaLahir: sisaLahir,
        sisaCltn: sisaCltn,
        catatan: catatan
      };
    });

    let totalHakSemua = rekapPegawai.reduce(function(a, b) { return a + b.totalHakAwal; }, 0);
    let totalDiambilSemua = rekapPegawai.reduce(function(a, b) { return a + b.totalTahunanDiambil; }, 0);
    let totalSisaSemua = rekapPegawai.reduce(function(a, b) { return a + b.totalSisaDesember; }, 0);
    let totalHangusSemua = rekapPegawai.reduce(function(a, b) { return a + b.cutiHangus; }, 0);
    let totalDibawaSemua = rekapPegawai.reduce(function(a, b) { return a + b.sisaBisaDibawa; }, 0);
    let totalProyeksiSemua = rekapPegawai.reduce(function(a, b) { return a + b.proyeksiTahunDepan.totalHak; }, 0);

    return {
      success: true,
      tahun: targetTahun,
      tanggalAcuan: '31 Desember ' + targetTahun,
      totalPegawai: rekapPegawai.length,
      totalHakSemua: totalHakSemua,
      totalDiambilSemua: totalDiambilSemua,
      totalSisaSemua: totalSisaSemua,
      totalHangusSemua: totalHangusSemua,
      totalDibawaSemua: totalDibawaSemua,
      totalProyeksiSemua: totalProyeksiSemua,
      data: rekapPegawai
    };
  } catch (err) {
    return { success: false, message: 'Gagal menyusun rekapitulasi sisa cuti Desember: ' + err.toString() };
  }
}

/**
 * Membuat sheet Google Spreadsheet baru berisi Rekap Cuti Bulanan & Tahunan lengkap berformat
 * @param {number|string} tahun - Tahun yang direkap
 */
function generateSheetRekapBulanan(tahun) {
  try {
    const targetTahun = tahun ? parseInt(tahun, 10) : new Date().getFullYear();
    const res = getRekapitulasiCuti(targetTahun, 'all');
    if (!res.success) return res;

    const ss = getDatabase();
    const sheetName = 'Rekap_Cuti_' + targetTahun;
    let sheet = ss.getSheetByName(sheetName);
    if (sheet) {
      sheet.clear();
    } else {
      sheet = ss.insertSheet(sheetName);
    }

    // Judul Header
    sheet.getRange(1, 1).setValue('REKAPITULASI CUTI PEGAWAI PER BULAN & TAHUN ' + targetTahun).setFontWeight('bold').setFontSize(14);
    sheet.getRange(2, 1).setValue('Pengadilan Agama Lumajang — Diterbitkan otomatis oleh KlikCuti pada: ' + formatTglAman(new Date())).setFontSize(10).setFontStyle('italic');

    const headers = [
      'No', 'NIP', 'Nama Pegawai', 'Jabatan', 'Golongan',
      'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des',
      'Total Hari', 'Jml Pengajuan'
    ];
    sheet.getRange(4, 1, 1, headers.length).setValues([headers])
      .setFontWeight('bold')
      .setBackground('#1A3B2B')
      .setFontColor('#FFFFFF')
      .setHorizontalAlignment('center');

    const rows = [];
    res.matriks.forEach(function(m, idx) {
      const r = [
        idx + 1,
        "'" + m.nip,
        m.nama,
        m.jabatan,
        m.golongan
      ];
      for (let b = 0; b < 12; b++) {
        r.push(m.months[b] || 0);
      }
      r.push(m.totalHari);
      r.push(m.totalPengajuan);
      rows.push(r);
    });

    if (rows.length > 0) {
      sheet.getRange(5, 1, rows.length, headers.length).setValues(rows);
      
      // Zebra striping & alignment
      for (let i = 0; i < rows.length; i++) {
        let bg = (i % 2 === 0) ? '#FFFFFF' : '#F9FBFA';
        sheet.getRange(5 + i, 1, 1, headers.length).setBackground(bg);
      }
      sheet.getRange(5, 1, rows.length, 1).setHorizontalAlignment('center');
      sheet.getRange(5, 2, rows.length, 1).setHorizontalAlignment('center');
      sheet.getRange(5, 5, rows.length, headers.length - 4).setHorizontalAlignment('center');

      // Baris Total
      const totalRowIdx = 5 + rows.length;
      sheet.getRange(totalRowIdx, 1, 1, 5).merge().setValue('TOTAL HARI CUTI')
        .setFontWeight('bold')
        .setHorizontalAlignment('right')
        .setBackground('#E2E8F0');

      for (let col = 6; col <= 18; col++) {
        let colLetter = String.fromCharCode(64 + col);
        sheet.getRange(totalRowIdx, col).setFormula('=SUM(' + colLetter + '5:' + colLetter + (totalRowIdx - 1) + ')')
          .setFontWeight('bold')
          .setHorizontalAlignment('center')
          .setBackground('#E2E8F0');
      }
      // Total Pengajuan
      sheet.getRange(totalRowIdx, 19).setFormula('=SUM(S5:S' + (totalRowIdx - 1) + ')')
        .setFontWeight('bold')
        .setHorizontalAlignment('center')
        .setBackground('#E2E8F0');

      // Border tabel
      sheet.getRange(4, 1, rows.length + 2, headers.length).setBorder(true, true, true, true, true, true, '#CBD5E1', SpreadsheetApp.BorderStyle.SOLID);
    }

    // Auto-fit kolom
    for (let c = 1; c <= headers.length; c++) {
      sheet.autoResizeColumn(c);
    }

    return {
      success: true,
      sheetName: sheetName,
      message: 'Sheet "' + sheetName + '" berhasil dibuat dengan ' + rows.length + ' data pegawai!'
    };
  } catch (err) {
    return { success: false, message: 'Gagal membuat sheet rekap bulanan: ' + err.toString() };
  }
}

/**
 * Membuat sheet Google Spreadsheet baru berisi Rekap Sisa Cuti Akhir Desember lengkap berformat
 * @param {number|string} tahun - Tahun berjalan yang direkap
 */
function generateSheetRekapSisaCutiDesember(tahun) {
  try {
    const targetTahun = tahun ? parseInt(tahun, 10) : new Date().getFullYear();
    const res = getRekapitulasiSisaCutiDesember(targetTahun);
    if (!res.success) return res;

    const ss = getDatabase();
    const sheetName = 'Rekap_Sisa_Cuti_Desember_' + targetTahun;
    let sheet = ss.getSheetByName(sheetName);
    if (sheet) {
      sheet.clear();
    } else {
      sheet = ss.insertSheet(sheetName);
    }

    // Header Judul Dokumen Resmi
    sheet.getRange(1, 1).setValue('REKAPITULASI SISA CUTI AKHIR DESEMBER TAHUN ' + targetTahun).setFontWeight('bold').setFontSize(14);
    sheet.getRange(2, 1).setValue('Pengadilan Agama Lumajang — Posisi Hak Cuti, Sisa Akhir Tahun & Proyeksi Tahun ' + (targetTahun + 1) + ' (Perka BKN No. 24/2017)').setFontSize(10).setFontStyle('italic');
    sheet.getRange(3, 1).setValue('Tanggal Acuan: 31 Desember ' + targetTahun + ' | Tanggal Rekap: ' + formatTglAman(new Date())).setFontSize(9).setFontColor('#64748B');

    // Multi-level Header
    // Baris 5 (Kategori Utama)
    sheet.getRange(5, 1, 2, 1).merge().setValue('No');
    sheet.getRange(5, 2, 2, 1).merge().setValue('NIP');
    sheet.getRange(5, 3, 2, 1).merge().setValue('Nama Pegawai');
    sheet.getRange(5, 4, 2, 1).merge().setValue('Jabatan');
    sheet.getRange(5, 5, 2, 1).merge().setValue('Gol');
    sheet.getRange(5, 6, 2, 1).merge().setValue('Jenis');

    sheet.getRange(5, 7, 1, 4).merge().setValue('HAK CUTI AWAL TAHUN ' + targetTahun).setHorizontalAlignment('center');
    sheet.getRange(6, 7).setValue('N-2');
    sheet.getRange(6, 8).setValue('N-1');
    sheet.getRange(6, 9).setValue('N');
    sheet.getRange(6, 10).setValue('Total Hak');

    sheet.getRange(5, 11, 1, 4).merge().setValue('CUTI DIAMBIL TAHUN ' + targetTahun).setHorizontalAlignment('center');
    sheet.getRange(6, 11).setValue('N-2');
    sheet.getRange(6, 12).setValue('N-1');
    sheet.getRange(6, 13).setValue('N');
    sheet.getRange(6, 14).setValue('Total Diambil');

    sheet.getRange(5, 15, 1, 4).merge().setValue('SISA PER 31 DESEMBER ' + targetTahun).setHorizontalAlignment('center');
    sheet.getRange(6, 15).setValue('N-2 (Hangus)');
    sheet.getRange(6, 16).setValue('N-1 (Bawa)');
    sheet.getRange(6, 17).setValue('N (Bawa)');
    sheet.getRange(6, 18).setValue('Total Sisa');

    sheet.getRange(5, 19, 1, 4).merge().setValue('PROYEKSI HAK TAHUN ' + (targetTahun + 1)).setHorizontalAlignment('center');
    sheet.getRange(6, 19).setValue('Hak N (12)');
    sheet.getRange(6, 20).setValue('Dari N (N-1)');
    sheet.getRange(6, 21).setValue('Dari N-1 (N-2)');
    sheet.getRange(6, 22).setValue('Est. Total');

    sheet.getRange(5, 23, 1, 4).merge().setValue('SISA CUTI LAINNYA').setHorizontalAlignment('center');
    sheet.getRange(6, 23).setValue('Sakit');
    sheet.getRange(6, 24).setValue('Penting');
    sheet.getRange(6, 25).setValue('Besar');
    sheet.getRange(6, 26).setValue('Melahirkan');

    sheet.getRange(5, 27, 2, 1).merge().setValue('Keterangan & Status Kepegawaian');

    // Styling Header
    sheet.getRange(5, 1, 2, 27)
      .setFontWeight('bold')
      .setBackground('#1A3B2B')
      .setFontColor('#FFFFFF')
      .setHorizontalAlignment('center')
      .setVerticalAlignment('middle');

    // Highlight kolom penting di header baris 6
    sheet.getRange(6, 15).setBackground('#DC2626'); // Merah untuk N-2 Hangus
    sheet.getRange(6, 18).setBackground('#047857'); // Hijau untuk Total Sisa
    sheet.getRange(6, 22).setBackground('#B55A30'); // Oranye untuk Proyeksi

    const rows = [];
    res.data.forEach(function(d, idx) {
      rows.push([
        idx + 1,
        "'" + d.nip,
        d.nama,
        d.jabatan,
        d.golongan,
        d.jenisKepegawaian,
        d.hakN2,
        d.hakN1,
        d.hakN,
        d.totalHakAwal,
        d.diambilN2,
        d.diambilN1,
        d.diambilN,
        d.totalTahunanDiambil,
        d.sisaN2,
        d.sisaN1,
        d.sisaN,
        d.totalSisaDesember,
        d.proyeksiTahunDepan.hakBaruN,
        d.proyeksiTahunDepan.carryN1,
        d.proyeksiTahunDepan.carryN2,
        d.proyeksiTahunDepan.totalHak,
        d.sisaSakit,
        d.sisaPenting,
        d.sisaBesar,
        d.sisaLahir,
        d.catatan
      ]);
    });

    if (rows.length > 0) {
      sheet.getRange(7, 1, rows.length, 27).setValues(rows);

      // Zebra striping & alignment
      for (let i = 0; i < rows.length; i++) {
        let bg = (i % 2 === 0) ? '#FFFFFF' : '#F9FBFA';
        sheet.getRange(7 + i, 1, 1, 27).setBackground(bg);
        // Highlight cell jika ada cuti hangus
        if (rows[i][14] > 0) {
          sheet.getRange(7 + i, 15).setBackground('#FEE2E2').setFontColor('#991B1B').setFontWeight('bold');
        }
      }

      sheet.getRange(7, 1, rows.length, 1).setHorizontalAlignment('center');
      sheet.getRange(7, 2, rows.length, 1).setHorizontalAlignment('center');
      sheet.getRange(7, 5, rows.length, 22).setHorizontalAlignment('center');

      // Baris Total Ringkasan
      const totalRowIdx = 7 + rows.length;
      sheet.getRange(totalRowIdx, 1, 1, 6).merge().setValue('TOTAL KESELURUHAN APARATUR')
        .setFontWeight('bold')
        .setHorizontalAlignment('right')
        .setBackground('#E2E8F0');

      for (let col = 7; col <= 26; col++) {
        let colLetter = '';
        if (col <= 26) {
          colLetter = String.fromCharCode(64 + col);
        }
        sheet.getRange(totalRowIdx, col).setFormula('=SUM(' + colLetter + '7:' + colLetter + (totalRowIdx - 1) + ')')
          .setFontWeight('bold')
          .setHorizontalAlignment('center')
          .setBackground('#E2E8F0');
      }
      sheet.getRange(totalRowIdx, 27).setValue('-').setHorizontalAlignment('center').setBackground('#E2E8F0');

      sheet.getRange(5, 1, rows.length + 3, 27).setBorder(true, true, true, true, true, true, '#CBD5E1', SpreadsheetApp.BorderStyle.SOLID);
    }

    for (let c = 1; c <= 27; c++) {
      sheet.autoResizeColumn(c);
    }

    return {
      success: true,
      sheetName: sheetName,
      message: 'Sheet "' + sheetName + '" berhasil dibuat dengan ' + rows.length + ' data pegawai!'
    };
  } catch (err) {
    return { success: false, message: 'Gagal membuat sheet rekap sisa cuti: ' + err.toString() };
  }
}

// ==========================================
// MENU GOOGLE SHEETS & DIALOG INTERAKTIF
// ==========================================
function onOpen() {
  try {
    const ui = SpreadsheetApp.getUi();
    ui.createMenu('📊 KlikCuti Rekapitulasi')
      .addItem('📅 Buat Sheet Rekap Cuti Bulanan & Tahunan', 'menuGenerateRekapBulanan')
      .addItem('❄️ Buat Sheet Rekap Sisa Cuti Akhir Desember', 'menuGenerateRekapDesember')
      .addSeparator()
      .addItem('🔄 Sinkronkan Database KlikCuti', 'setupDatabase')
      .addToUi();
  } catch (e) {}
}

function menuGenerateRekapBulanan() {
  const ui = SpreadsheetApp.getUi();
  const res = ui.prompt('Rekap Cuti Bulanan & Tahunan', 'Masukkan Tahun yang akan direkap (contoh: 2026):', ui.ButtonSet.OK_CANCEL);
  if (res.getSelectedButton() === ui.Button.OK) {
    const thn = res.getResponseText().trim() || new Date().getFullYear().toString();
    const hasil = generateSheetRekapBulanan(thn);
    if (hasil.success) {
      ui.alert('Berhasil', hasil.message, ui.ButtonSet.OK);
    } else {
      ui.alert('Peringatan', hasil.message, ui.ButtonSet.OK);
    }
  }
}

function menuGenerateRekapDesember() {
  const ui = SpreadsheetApp.getUi();
  const res = ui.prompt('Rekap Sisa Cuti Akhir Desember', 'Masukkan Tahun Berjalan (contoh: 2026):', ui.ButtonSet.OK_CANCEL);
  if (res.getSelectedButton() === ui.Button.OK) {
    const thn = res.getResponseText().trim() || new Date().getFullYear().toString();
    const hasil = generateSheetRekapSisaCutiDesember(thn);
    if (hasil.success) {
      ui.alert('Berhasil', hasil.message, ui.ButtonSet.OK);
    } else {
      ui.alert('Peringatan', hasil.message, ui.ButtonSet.OK);
    }
  }
}

// ==========================================
// ROUTER UTAMA (LENGKAP SEMUA ACTION)
// ==========================================
function eksekusiAction(p) {
  if (!p || !p.action) {
    return { success: false, message: 'Tidak ada action yang diberikan' };
  }
  const action = p.action;
  try {
    switch (action) {
      case 'ping':
        return pingDatabase();
      case 'setupDatabase':
        return setupDatabase();
      case 'login':
        return loginUser(p.username, p.password);
      case 'register':
        return registerUser(p.username, p.password);
      case 'forgotPassword':
        return forgotPasswordUser(p.username, p.password);
      case 'getInfoCuti':
        return getInfoCuti(p.nip);
      case 'getOptionsPersetujuan':
        return getOptionsPersetujuan();
      case 'getFormDataPengajuan':
        return getFormDataPengajuan(p.nip, p.tglPengajuan);
      case 'hitungLamaCuti':
        return hitungLamaCuti(p.start, p.end);
      case 'submitPengajuanCuti':
        return submitPengajuanCuti(parseAman(p.payloadData, {}));
      case 'getRiwayatCutiUser':
        return getRiwayatCutiUser(p.nip);
      case 'getPersetujuanData':
        return getPersetujuanData(p.role);
      case 'ubahStatusCutiPro':
        return ubahStatusCutiPro(p.idCuti, p.status, p.tglAksi, p.catatan, p.tglAtasan, p.tglPejabat, p.noSurat);
      case 'editPengajuanCuti':
        return editPengajuanCuti(p.idCuti, p.mulai, p.sampai, p.lama, p.alasan);
      case 'hapusPengajuanCuti':
        return hapusPengajuanCuti(p.idCuti);
      case 'getDaftarPetugasCuti':
        return getDaftarPetugasCuti();
      case 'cetakFormCuti':
        return cetakFormCuti(p.idCuti, p.jenisForm, p.nipPetugas);
      case 'getCrudData':
        return getCrudData(p.sheetName);
      case 'saveCrudData':
        return saveCrudData(p.sheetName, parseAman(p.rowDataArray, []), p.rowIndex);
      case 'deleteCrudData':
        return deleteCrudData(p.sheetName, p.rowIndex);
      case 'getRekapitulasiCuti':
        return getRekapitulasiCuti(p.tahun, p.bulan);
      case 'getRekapitulasiSisaCutiDesember':
        return getRekapitulasiSisaCutiDesember(p.tahun);
      case 'generateSheetRekapBulanan':
        return generateSheetRekapBulanan(p.tahun);
      case 'generateSheetRekapSisaCutiDesember':
        return generateSheetRekapSisaCutiDesember(p.tahun);
      default:
        return { success: false, message: 'Action tidak dikenal: ' + action };
    }
  } catch (error) {
    return { success: false, message: 'Error Server: ' + error.message };
  }
}

function doGet(e) {
  if (e && e.parameter && e.parameter.action) {
    const hasil = eksekusiAction(e.parameter);
    return ContentService.createTextOutput(JSON.stringify(hasil)).setMimeType(ContentService.MimeType.JSON);
  }
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Kanal Layanan Informasi Kepegawaian untuk Cuti - Klikcuti')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function doPost(e) {
  let params = (e && e.parameter) ? Object.assign({}, e.parameter) : {};
  if (e && e.postData && e.postData.contents) {
    try {
      const parsed = JSON.parse(e.postData.contents);
      params = Object.assign(params, parsed);
    } catch (errJson) {
      try {
        const pairs = e.postData.contents.split('&');
        pairs.forEach(function(pair) {
          const eqIdx = pair.indexOf('=');
          if (eqIdx > -1) {
            const k = decodeURIComponent(pair.substring(0, eqIdx).replace(/\+/g, ' '));
            const v = decodeURIComponent(pair.substring(eqIdx + 1).replace(/\+/g, ' '));
            params[k] = v;
          }
        });
      } catch (errUrlEnc) {}
    }
  }
  const hasil = eksekusiAction(params);
  return ContentService.createTextOutput(JSON.stringify(hasil)).setMimeType(ContentService.MimeType.JSON);
}

function prosesRequestClient(params) {
  return eksekusiAction(params || {});
}