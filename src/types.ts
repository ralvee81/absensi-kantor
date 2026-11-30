export type AppTab = "scan" | "riwayat" | "qr_kantor";

export interface EmployeeProfile {
  nip: string;
  nama: string;
  updatedAt: string;
}

export interface AttendanceRecord {
  id: string;
  isoDate: string; // YYYY-MM-DD (Asia/Jayapura)
  tanggal: string;
  bulan: string;
  jam: string;
  nip: string;
  nama: string;
  status: string; // "Hadir" | "Tepat Waktu" | "Terlambat"
  keterangan: string;
  kodeQr: string;
}

export interface AppsScriptResponse {
  status: string;
  tanggal: string;
  bulan: string;
  jam: string;
  keterangan: string;
  error?: string;
}
