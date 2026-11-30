export const APPS_SCRIPT_CODE = `/**
 * Google Apps Script - Sistem Absensi Pegawai DAPEN BPDMM
 * Sheet Target : "Absensi"
 * Zona Waktu   : "Asia/Jayapura" (WIT)
 * Kolom        : Timestamp | Tanggal | Bulan | Jam Masuk | NIP/ID | Nama Pegawai | Status | Kode QR
 */

const NAMA_SHEET = "Absensi";
const ZONA_WAKTU = "Asia/Jayapura";
const KODE_QR_RESMI = "DAPEN-BPDMM-KANTOR-2026";

function getOrCreateSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(NAMA_SHEET);

  if (!sheet) {
    sheet = ss.insertSheet(NAMA_SHEET);
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      "Timestamp",
      "Tanggal",
      "Bulan",
      "Jam Masuk",
      "NIP/ID",
      "Nama Pegawai",
      "Status",
      "Kode QR"
    ]);
    sheet.getRange(1, 1, 1, 8).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }

  return sheet;
}

function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({
      ok: true,
      service: "Absensi DAPEN BPDMM",
      sheet: NAMA_SHEET,
      timezone: ZONA_WAKTU
    }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const rawBody = e && e.postData && e.postData.contents ? e.postData.contents : "{}";
    const payload = JSON.parse(rawBody);

    const nip = String(payload.nip || "").trim();
    const nama = String(payload.nama || "").trim();
    const kodeQr = String(payload.kode_qr || "").trim();
    const batasJam = String(payload.batas_jam || "08:00").trim();

    if (!nip || !nama) {
      return jsonResponse({
        status: "Gagal",
        tanggal: "-",
        bulan: "-",
        jam: "-",
        keterangan: "NIP/ID dan Nama Pegawai wajib diisi."
      });
    }

    if (kodeQr !== KODE_QR_RESMI) {
      return jsonResponse({
        status: "Gagal",
        tanggal: "-",
        bulan: "-",
        jam: "-",
        keterangan: "Kode QR lokasi kantor tidak valid."
      });
    }

    const sekarang = new Date();
    const tanggal = Utilities.formatDate(sekarang, ZONA_WAKTU, "dd/MM/yyyy");
    const bulan = Utilities.formatDate(sekarang, ZONA_WAKTU, "MMMM yyyy");
    const jam = Utilities.formatDate(sekarang, ZONA_WAKTU, "HH:mm:ss");
    const jamMenit = Utilities.formatDate(sekarang, ZONA_WAKTU, "HH:mm");

    const status = jamMenit <= batasJam ? "Tepat Waktu" : "Terlambat";
    const keterangan = status === "Tepat Waktu"
      ? "Absen masuk tercatat tepat waktu pada pukul " + jam + " WIT."
      : "Absen masuk tercatat terlambat (batas masuk pukul " + batasJam + " WIT).";

    const sheet = getOrCreateSheet();
    sheet.appendRow([
      sekarang,
      tanggal,
      bulan,
      jam,
      nip,
      nama,
      status,
      kodeQr
    ]);

    return jsonResponse({
      status: status,
      tanggal: tanggal,
      bulan: bulan,
      jam: jam,
      keterangan: keterangan
    });
  } catch (err) {
    return jsonResponse({
      status: "Gagal",
      tanggal: "-",
      bulan: "-",
      jam: "-",
      keterangan: "Terjadi kesalahan pada server Apps Script: " + err.message
    });
  }
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}`;
