import React, { useCallback, useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import {
  AlertCircle,
  Camera,
  CameraOff,
  CheckCircle2,
  Clock,
  Loader2,
  RotateCcw,
  Settings,
  ShieldAlert,
} from "lucide-react";
import { AppRuntimeConfig } from "../config";
import { AppsScriptResponse, AttendanceRecord, EmployeeProfile } from "../types";
import {
  playErrorBeep,
  playSuccessBeep,
  triggerErrorVibration,
  triggerSuccessVibration,
} from "../utils/audio";
import { getWitDateParts } from "../utils/date";

interface ScannerPanelProps {
  employee: EmployeeProfile | null;
  config: AppRuntimeConfig;
  todayRecord: AttendanceRecord | null;
  onRecordSaved: (record: AttendanceRecord) => void;
  onNavigateToAdmin: () => void;
}

const READER_ELEMENT_ID = "dapen-qr-reader";

export const ScannerPanel: React.FC<ScannerPanelProps> = ({
  employee,
  config,
  todayRecord,
  onRecordSaved,
  onNavigateToAdmin,
}) => {
  const [isScanning, setIsScanning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [pendingQrCode, setPendingQrCode] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const scannerRef = useRef<Html5Qrcode | null>(null);
  const lockRef = useRef(false);

  const stopScanner = useCallback(async () => {
    const instance = scannerRef.current;
    scannerRef.current = null;
    if (instance) {
      try {
        if (instance.isScanning) {
          await instance.stop();
        }
      } catch {
        // Abaikan error saat menghentikan kamera yang sudah berhenti
      }
      try {
        instance.clear();
      } catch {
        // Abaikan error saat membersihkan DOM scanner
      }
    }
    setIsScanning(false);
  }, []);

  useEffect(() => {
    return () => {
      void stopScanner();
    };
  }, [stopScanner]);

  useEffect(() => {
    if (todayRecord && isScanning) {
      void stopScanner();
    }
  }, [todayRecord, isScanning, stopScanner]);

  const submitAttendance = useCallback(
    async (scannedQr: string) => {
      if (!employee) return;
      setIsSubmitting(true);
      setScanError(null);
      setSubmitError(null);
      setPendingQrCode(scannedQr);

      try {
        const response = await fetch(config.scriptUrl, {
          method: "POST",
          redirect: "follow",
          body: JSON.stringify({
            nip: employee.nip,
            nama: employee.nama,
            kode_qr: scannedQr,
            batas_jam: config.batasJamMasuk,
          }),
        });

        const rawText = await response.text();
        let data: AppsScriptResponse;
        try {
          data = JSON.parse(rawText) as AppsScriptResponse;
        } catch {
          throw new Error(
            "Respons Google Apps Script bukan JSON yang valid (kemungkinan akses Web App belum diatur ke 'Siapa saja / Anyone')."
          );
        }

        if (!response.ok || data.status === "Gagal" || data.error) {
          throw new Error(
            data.keterangan ||
              data.error ||
              "Server menolak pencatatan absensi. Periksa konfigurasi Apps Script."
          );
        }

        const wit = getWitDateParts(new Date());
        const newRecord: AttendanceRecord = {
          id: `${wit.isoDate}-${employee.nip}-${Date.now()}`,
          isoDate: wit.isoDate,
          tanggal: data.tanggal || wit.shortDate,
          bulan: data.bulan || wit.monthYear,
          jam: data.jam || wit.time,
          nip: employee.nip,
          nama: employee.nama,
          status: data.status || "Tepat Waktu",
          keterangan:
            data.keterangan || "Absensi masuk kantor berhasil dicatat.",
          kodeQr: scannedQr,
        };

        setPendingQrCode(null);
        onRecordSaved(newRecord);
      } catch (err) {
        const rawMsg = err instanceof Error ? err.message : "";
        const isFetchBlocked =
          /failed to fetch|networkerror|load failed/i.test(rawMsg);
        const message = isFetchBlocked
          ? "Gagal terhubung ke Google Apps Script (Failed to fetch). Pastikan internet aktif dan pada Google Apps Script > Deploy > Kelola deployment, bagian 'Yang memiliki akses' (Who has access) sudah dipilih 'Siapa saja' (Anyone)."
          : rawMsg ||
            "Gagal mengirim data ke server Google Sheets. Periksa koneksi internet Anda.";
        setSubmitError(message);
      } finally {
        setIsSubmitting(false);
        lockRef.current = false;
      }
    },
    [config.batasJamMasuk, config.scriptUrl, employee, onRecordSaved]
  );

  const handleDecodedQr = useCallback(
    async (decodedText: string) => {
      if (lockRef.current) return;
      lockRef.current = true;

      const trimmedCode = decodedText.trim();
      await stopScanner();

      if (trimmedCode !== config.officeQrCode) {
        playErrorBeep();
        triggerErrorVibration();
        setSubmitError(null);
        setPendingQrCode(null);
        setScanError(
          `QR Code tidak valid ("${trimmedCode.slice(0, 48)}${trimmedCode.length > 48 ? "..." : ""}"). Pastikan Anda memindai QR Code resmi lokasi kantor DAPEN BPDMM.`
        );
        lockRef.current = false;
        return;
      }

      playSuccessBeep();
      triggerSuccessVibration();
      await submitAttendance(trimmedCode);
    },
    [config.officeQrCode, stopScanner, submitAttendance]
  );

  const startScanner = async () => {
    if (!employee || todayRecord || isSubmitting) return;

    if (!config.isScriptConfigured) {
      setScanError(
        "URL Google Apps Script belum diatur. Silakan buka tab QR Kantor lalu masuk ke Pengaturan Admin."
      );
      return;
    }

    setScanError(null);
    setSubmitError(null);
    setPendingQrCode(null);
    setCameraError(null);
    lockRef.current = false;

    await stopScanner();
    setIsScanning(true);

    // Tunggu satu frame agar container #dapen-qr-reader sudah terpasang di DOM
    await new Promise((resolve) => setTimeout(resolve, 60));

    try {
      const html5Qr = new Html5Qrcode(READER_ELEMENT_ID, { verbose: false });
      scannerRef.current = html5Qr;

      const scanConfig = {
        fps: 10,
        qrbox: { width: 220, height: 220 },
        aspectRatio: 1.0,
      };

      try {
        await html5Qr.start(
          { facingMode: "environment" },
          scanConfig,
          (decoded) => {
            void handleDecodedQr(decoded);
          },
          () => {}
        );
      } catch {
        // Fallback jika perangkat tidak memiliki kamera belakang (mis. laptop)
        const devices = await Html5Qrcode.getCameras();
        if (!devices || devices.length === 0) {
          throw new Error("Kamera tidak ditemukan pada perangkat ini.");
        }
        await html5Qr.start(
          devices[0].id,
          scanConfig,
          (decoded) => {
            void handleDecodedQr(decoded);
          },
          () => {}
        );
      }
    } catch (err) {
      await stopScanner();
      const rawMsg = err instanceof Error ? err.message : String(err);
      if (/permission|denied|notallowed/i.test(rawMsg)) {
        setCameraError(
          "Akses kamera ditolak oleh peramban. Mohon izinkan akses kamera pada pengaturan peramban Anda, lalu coba kembali."
        );
      } else {
        setCameraError(
          `Kamera tidak dapat dibuka: ${rawMsg || "Pastikan halaman dibuka melalui HTTPS dan kamera tersedia."}`
        );
      }
    }
  };

  if (todayRecord) {
    const isOnTime = todayRecord.status.toLowerCase().includes("tepat");
    return (
      <section
        className={`rounded-2xl border p-5 shadow-xs ${
          isOnTime
            ? "bg-emerald-50 border-emerald-200 text-emerald-950"
            : "bg-amber-50 border-amber-200 text-amber-950"
        }`}
      >
        <div className="flex items-start gap-3.5">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
              isOnTime
                ? "bg-emerald-600 text-white"
                : "bg-amber-600 text-white"
            }`}
          >
            {isOnTime ? (
              <CheckCircle2 className="h-6 w-6" />
            ) : (
              <Clock className="h-6 w-6" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p
              className={`text-xs font-semibold ${
                isOnTime ? "text-emerald-800" : "text-amber-800"
              }`}
            >
              Status Kehadiran Hari Ini · Terkunci
            </p>
            <h2 className="mt-0.5 text-lg font-bold">
              {todayRecord.status}
            </h2>
            <p className="mt-1 text-xs leading-relaxed opacity-90">
              {todayRecord.keterangan}
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-white/85 p-4 border border-slate-200/70">
          <div>
            <p className="text-[11px] font-medium text-slate-500">Tanggal</p>
            <p className="mt-0.5 text-sm font-semibold text-slate-900 tabular-nums">
              {todayRecord.tanggal}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-slate-500">Jam Masuk</p>
            <p className="mt-0.5 font-mono text-sm font-bold text-slate-900 tabular-nums">
              {todayRecord.jam} WIT
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-slate-500">Bulan</p>
            <p className="mt-0.5 text-sm font-medium text-slate-800">
              {todayRecord.bulan}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-slate-500">
              NIP / Pegawai
            </p>
            <p className="mt-0.5 text-sm font-medium text-slate-800 truncate">
              {todayRecord.nip} · {todayRecord.nama}
            </p>
          </div>
        </div>

        <p className="mt-3 text-xs text-slate-600">
          Anda telah melakukan absensi masuk hari ini. Pemindaian QR akan aktif
          kembali pada hari kerja berikutnya.
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-2xl bg-white p-5 border border-slate-200 shadow-xs space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Pemindaian QR Lokasi Kantor
          </h2>
          <p className="mt-1 text-xs text-slate-600 leading-relaxed">
            Arahkan kamera belakang ke QR Code resmi yang terpasang di pintu
            masuk kantor · Batas masuk pukul{" "}
            <span className="font-mono font-semibold text-slate-800">
              {config.batasJamMasuk} WIT
            </span>
          </p>
        </div>
      </div>

      {!config.isScriptConfigured && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold">
                URL Google Apps Script Belum Dikonfigurasi
              </p>
              <p className="mt-1 text-amber-800 leading-relaxed">
                Admin perlu menempelkan URL Web App Apps Script pada menu
                Pengaturan Admin sebelum absensi dapat dikirim ke Google Sheets.
              </p>
              <button
                type="button"
                onClick={onNavigateToAdmin}
                className="mt-2.5 inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-amber-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-800 cursor-pointer"
              >
                <Settings className="h-3.5 w-3.5" />
                <span>Buka Pengaturan Admin</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {!employee && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700">
          Lengkapi dan simpan <strong>NIP / ID</strong> serta{" "}
          <strong>Nama Pegawai</strong> pada kartu di atas terlebih dahulu
          untuk mengaktifkan pemindai absensi.
        </div>
      )}

      {isSubmitting && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-blue-200 bg-blue-50 py-10 px-4 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-800" />
          <p className="mt-3 text-sm font-semibold text-blue-950">
            Mengirim Data Absensi...
          </p>
          <p className="mt-1 text-xs text-blue-800">
            Mohon tunggu, sedang mencatat kehadiran ke Google Sheets DAPEN BPDMM.
          </p>
        </div>
      )}

      {!isSubmitting && (
        <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-900">
          <div
            id={READER_ELEMENT_ID}
            className={`w-full ${isScanning ? "min-h-[290px]" : "hidden"}`}
          />

          {!isScanning && (
            <div className="flex flex-col items-center justify-center py-12 px-5 text-center bg-slate-50 text-slate-600">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-900/10 text-blue-900">
                <Camera className="h-8 w-8" />
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-900">
                Kamera Pemindai Siap
              </p>
              <p className="mt-1 max-w-xs text-xs text-slate-500 leading-relaxed">
                Tekan tombol di bawah untuk mengaktifkan kamera belakang dan
                memindai QR Code lokasi kantor.
              </p>
            </div>
          )}
        </div>
      )}

      {scanError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-900"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-700 mt-0.5" />
            <div className="flex-1">
              <p className="font-bold text-red-900">QR Code Tidak Valid</p>
              <p className="mt-1 leading-relaxed text-red-800">{scanError}</p>
            </div>
          </div>
        </div>
      )}

      {submitError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-900"
        >
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="h-4 w-4 shrink-0 text-red-700 mt-0.5" />
            <div className="flex-1">
              <p className="font-bold text-red-900">
                Gagal Mengirim ke Google Sheets
              </p>
              <p className="mt-1 leading-relaxed text-red-800">{submitError}</p>
              {pendingQrCode && !isSubmitting && (
                <button
                  type="button"
                  onClick={() => void submitAttendance(pendingQrCode)}
                  className="mt-2.5 inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-red-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-800 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Coba Kirim Ulang</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {cameraError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-900"
        >
          <div className="flex items-start gap-2.5">
            <CameraOff className="h-4 w-4 shrink-0 text-red-700 mt-0.5" />
            <div className="flex-1">
              <p className="font-bold text-red-900">Kendala Akses Kamera</p>
              <p className="mt-1 leading-relaxed text-red-800">{cameraError}</p>
            </div>
          </div>
        </div>
      )}

      <div className="pt-1">
        {!isScanning ? (
          <button
            type="button"
            disabled={!employee || isSubmitting}
            onClick={() => void startScanner()}
            className="inline-flex w-full min-h-[48px] items-center justify-center gap-2 rounded-xl bg-blue-800 px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-900 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 active:scale-[0.99] cursor-pointer"
          >
            {scanError || submitError ? (
              <>
                <RotateCcw className="h-4 w-4" />
                <span>Scan Ulang QR Kantor</span>
              </>
            ) : (
              <>
                <Camera className="h-4 w-4" />
                <span>Mulai Scan QR Kantor</span>
              </>
            )}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => void stopScanner()}
            className="inline-flex w-full min-h-[48px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-100 active:scale-[0.99] cursor-pointer"
          >
            <CameraOff className="h-4 w-4" />
            <span>Tutup Kamera</span>
          </button>
        )}
      </div>
    </section>
  );
};
