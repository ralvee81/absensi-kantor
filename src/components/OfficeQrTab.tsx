import React, { useRef, useState } from "react";
import { QRCodeCanvas, QRCodeSVG } from "qrcode.react";
import {
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Printer,
  RotateCcw,
  Save,
  Unlock,
  Wifi,
} from "lucide-react";
import {
  AppRuntimeConfig,
  resetConfigOverrides,
  saveConfigOverrides,
} from "../config";
import { APPS_SCRIPT_CODE } from "../utils/appsScriptTemplate";

interface OfficeQrTabProps {
  config: AppRuntimeConfig;
  onConfigUpdated: (newConfig: AppRuntimeConfig) => void;
}

export const OfficeQrTab: React.FC<OfficeQrTabProps> = ({
  config,
  onConfigUpdated,
}) => {
  const qrCanvasWrapperRef = useRef<HTMLDivElement | null>(null);

  // Admin PIN Lock state
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [pinError, setPinError] = useState("");

  // Admin Settings Form state
  const [scriptUrlInput, setScriptUrlInput] = useState(config.scriptUrl);
  const [officeQrInput, setOfficeQrInput] = useState(config.officeQrCode);
  const [batasJamInput, setBatasJamInput] = useState(config.batasJamMasuk);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  // Connection test state
  const [testStatus, setTestStatus] = useState<{
    type: "idle" | "loading" | "success" | "error";
    message: string;
  }>({ type: "idle", message: "" });

  // Copy Apps Script state
  const [copiedScript, setCopiedScript] = useState(false);

  const handleDownloadPng = () => {
    const sourceCanvas = qrCanvasWrapperRef.current?.querySelector("canvas");
    if (!sourceCanvas) return;

    // Buat kartu QR resolusi tinggi agar siap tempel atau cetak
    const outCanvas = document.createElement("canvas");
    const width = 900;
    const height = 1120;
    outCanvas.width = width;
    outCanvas.height = height;

    const ctx = outCanvas.getContext("2d");
    if (!ctx) return;

    // Latar belakang putih bersih
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);

    // Header biru korporat
    ctx.fillStyle = "#1e3a8a";
    ctx.fillRect(0, 0, width, 190);

    // Garis aksen emas
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(0, 190, width, 10);

    // Teks header
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.font = "bold 36px sans-serif";
    ctx.fillText("ABSENSI PEGAWAI", width / 2, 82);
    ctx.font = "600 24px sans-serif";
    ctx.fillStyle = "#dbeafe";
    ctx.fillText("Dana Pensiun PT. Bank Maluku dan Maluku Utara", width / 2, 134);

    // Gambar QR di tengah
    const qrSize = 600;
    const qrX = (width - qrSize) / 2;
    const qrY = 260;
    ctx.drawImage(sourceCanvas, qrX, qrY, qrSize, qrSize);

    // Label kode QR & petunjuk
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 26px monospace";
    ctx.fillText(config.officeQrCode, width / 2, 935);

    ctx.fillStyle = "#475569";
    ctx.font = "500 22px sans-serif";
    ctx.fillText(
      `Pindai menggunakan aplikasi PWA Absensi · Batas Masuk ${config.batasJamMasuk} WIT`,
      width / 2,
      995
    );

    ctx.fillStyle = "#64748b";
    ctx.font = "400 18px sans-serif";
    ctx.fillText(
      "DAPEN BPDMM · Lokasi Resmi Kantor",
      width / 2,
      1055
    );

    const link = document.createElement("a");
    link.download = `QR-Absensi-DAPEN-BPDMM-${config.officeQrCode}.png`;
    link.href = outCanvas.toDataURL("image/png");
    link.click();
  };

  const handlePrintPoster = () => {
    window.print();
  };

  const handleUnlockPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === config.adminPin) {
      setIsUnlocked(true);
      setPinError("");
      setPinInput("");
      setScriptUrlInput(config.scriptUrl);
      setOfficeQrInput(config.officeQrCode);
      setBatasJamInput(config.batasJamMasuk);
    } else {
      setPinError("PIN Admin tidak sesuai. Silakan periksa kembali.");
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = saveConfigOverrides({
      scriptUrl: scriptUrlInput,
      officeQrCode: officeQrInput,
      batasJamMasuk: batasJamInput,
    });
    onConfigUpdated(updated);
    setSaveNotice("Pengaturan berhasil disimpan di perangkat ini.");
    setTestStatus({ type: "idle", message: "" });
    setTimeout(() => setSaveNotice(null), 3500);
  };

  const handleResetSettings = () => {
    const reset = resetConfigOverrides();
    onConfigUpdated(reset);
    setScriptUrlInput(reset.scriptUrl);
    setOfficeQrInput(reset.officeQrCode);
    setBatasJamInput(reset.batasJamMasuk);
    setSaveNotice("Konfigurasi dikembalikan ke nilai bawaan (src/config.ts).");
    setTestStatus({ type: "idle", message: "" });
  };

  const handleTestConnection = async () => {
    const targetUrl = scriptUrlInput.trim();
    if (!targetUrl || targetUrl === "TEMPEL_URL_WEB_APP_APPS_SCRIPT_DISINI") {
      setTestStatus({
        type: "error",
        message: "Masukkan URL Web App Google Apps Script yang valid terlebih dahulu.",
      });
      return;
    }

    setTestStatus({
      type: "loading",
      message: "Menguji koneksi ke Google Apps Script...",
    });

    try {
      const res = await fetch(targetUrl, { method: "GET" });
      const text = await res.text();
      try {
        const json = JSON.parse(text) as { ok?: boolean; service?: string; sheet?: string };
        if (res.ok && json.ok) {
          setTestStatus({
            type: "success",
            message: `Koneksi berhasil! Layanan "${json.service || "Absensi"}" aktif (Sheet: ${json.sheet || "Absensi"}).`,
          });
          return;
        }
      } catch {
        if (res.ok) {
          setTestStatus({
            type: "success",
            message: "Server merespons dengan status OK (200).",
          });
          return;
        }
      }
      setTestStatus({
        type: "error",
        message: `Server merespons status ${res.status}. Pastikan akses Web App diatur ke "Anyone" (Siapa saja).`,
      });
    } catch (err) {
      const rawMsg = err instanceof Error ? err.message : "";
      const isFetchBlocked =
        /failed to fetch|networkerror|load failed/i.test(rawMsg);
      setTestStatus({
        type: "error",
        message: isFetchBlocked
          ? "Gagal terhubung (Failed to fetch). Pastikan Web App Google Apps Script di-deploy dengan 'Yang memiliki akses: Siapa saja (Anyone)', bukan 'Hanya saya'."
          : rawMsg
          ? `Gagal terhubung: ${rawMsg}`
          : "Tidak dapat menghubungi URL Google Apps Script.",
      });
    }
  };

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(APPS_SCRIPT_CODE);
      setCopiedScript(true);
      setTimeout(() => setCopiedScript(false), 2500);
    } catch {
      setCopiedScript(false);
    }
  };

  return (
    <>
      <div className="space-y-5 print:hidden">
        {/* Kartu QR Code Lokasi Kantor */}
        <section className="rounded-2xl bg-white p-5 sm:p-6 border border-slate-200 shadow-xs">
          <div className="text-center">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              QR Code Resmi Lokasi Kantor
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Dana Pensiun PT. Bank Maluku dan Maluku Utara (DAPEN BPDMM)
            </p>
          </div>

          <div className="mt-5 flex flex-col items-center">
            <div
              ref={qrCanvasWrapperRef}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <QRCodeCanvas
                value={config.officeQrCode}
                size={240}
                level="H"
                includeMargin={true}
                bgColor="#ffffff"
                fgColor="#0f172a"
              />
            </div>

            <p className="mt-3 font-mono text-xs font-bold tracking-wide text-slate-800 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
              {config.officeQrCode}
            </p>
            <p className="mt-1.5 text-xs text-slate-500">
              Batas jam masuk tercatat: {config.batasJamMasuk} WIT
            </p>
          </div>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleDownloadPng}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-blue-800 px-4 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-900 active:scale-[0.99] cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>Unduh Gambar QR (PNG)</span>
            </button>
            <button
              type="button"
              onClick={handlePrintPoster}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 active:scale-[0.99] cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              <span>Cetak Poster QR (A4)</span>
            </button>
          </div>
        </section>

        {/* Panel Pengaturan Admin (Dilindungi PIN) */}
        <section className="rounded-2xl bg-white p-5 sm:p-6 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-blue-900">
                {isUnlocked ? (
                  <Unlock className="h-5 w-5" />
                ) : (
                  <Lock className="h-5 w-5" />
                )}
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Pengaturan Admin & Integrasi Sheets
                </h3>
                <p className="text-xs text-slate-500">
                  {isUnlocked
                    ? "Mode Admin aktif · Kelola URL Web App dan salin kode Apps Script"
                    : "Masukkan PIN Admin untuk mengubah konfigurasi dan menyalin kode server"}
                </p>
              </div>
            </div>

            {isUnlocked && (
              <button
                type="button"
                onClick={() => setIsUnlocked(false)}
                className="min-h-[40px] rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Kunci Panel
              </button>
            )}
          </div>

          {!isUnlocked ? (
            <form onSubmit={handleUnlockPin} className="mt-4 space-y-3">
              <div>
                <label
                  htmlFor="admin-pin-input"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  PIN Admin
                </label>
                <div className="relative">
                  <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="admin-pin-input"
                    type={showPin ? "text" : "password"}
                    inputMode="numeric"
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                    placeholder="Masukkan PIN 6 digit"
                    className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white pl-10 pr-11 py-2.5 text-sm font-mono text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPin((v) => !v)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                    aria-label={showPin ? "Sembunyikan PIN" : "Tampilkan PIN"}
                  >
                    {showPin ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {pinError && (
                <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                  {pinError}
                </p>
              )}

              <button
                type="submit"
                className="inline-flex w-full min-h-[44px] items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 cursor-pointer"
              >
                <Unlock className="h-4 w-4" />
                <span>Buka Pengaturan Admin</span>
              </button>
            </form>
          ) : (
            <div className="mt-5 space-y-6 border-t border-slate-100 pt-5">
              {/* Form Override Konfigurasi */}
              <form onSubmit={handleSaveSettings} className="space-y-4">
                <div>
                  <label
                    htmlFor="script-url-input"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    URL Web App Google Apps Script (`SCRIPT_URL`)
                  </label>
                  <input
                    id="script-url-input"
                    type="url"
                    value={scriptUrlInput}
                    onChange={(e) => setScriptUrlInput(e.target.value)}
                    placeholder="https://script.google.com/macros/s/.../exec"
                    className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-mono text-slate-900 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="batas-jam-input"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Batas Jam Masuk (WIT)
                    </label>
                    <input
                      id="batas-jam-input"
                      type="time"
                      value={batasJamInput}
                      onChange={(e) => setBatasJamInput(e.target.value)}
                      className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono text-slate-900 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="office-qr-input"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Kode QR Lokasi Kantor
                    </label>
                    <input
                      id="office-qr-input"
                      type="text"
                      value={officeQrInput}
                      onChange={(e) => setOfficeQrInput(e.target.value)}
                      className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-mono text-slate-900 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20"
                    />
                  </div>
                </div>

                {saveNotice && (
                  <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
                    {saveNotice}
                  </p>
                )}

                {testStatus.type !== "idle" && (
                  <p
                    className={`rounded-xl border px-3 py-2 text-xs font-medium ${
                      testStatus.type === "success"
                        ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                        : testStatus.type === "error"
                        ? "border-red-200 bg-red-50 text-red-800"
                        : "border-blue-200 bg-blue-50 text-blue-800"
                    }`}
                  >
                    {testStatus.message}
                  </p>
                )}

                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="submit"
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-blue-800 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-900 cursor-pointer whitespace-nowrap"
                  >
                    <Save className="h-4 w-4" />
                    <span>Simpan Pengaturan</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleTestConnection()}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                  >
                    <Wifi className="h-4 w-4" />
                    <span>Uji Koneksi</span>
                  </button>
                  {config.hasOverrides && (
                    <button
                      type="button"
                      onClick={handleResetSettings}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Reset Default</span>
                    </button>
                  )}
                </div>
              </form>

              {/* Kode Google Apps Script */}
              <div className="border-t border-slate-100 pt-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">
                      Kode Google Apps Script (`Code.gs`)
                    </h4>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Menulis ke sheet &quot;Absensi&quot; (zona waktu
                      Asia/Jayapura) dengan 8 kolom terstruktur.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCopyScript()}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                  >
                    {copiedScript ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span>Kode Tersalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Salin Kode Apps Script</span>
                      </>
                    )}
                  </button>
                </div>

                <ol className="mt-3 list-decimal pl-4 space-y-1 text-xs text-slate-600">
                  <li>
                    Buka Google Sheets, lalu klik menu{" "}
                    <strong>Ekstensi &rarr; Apps Script</strong>.
                  </li>
                  <li>
                    Hapus kode lama, tempel kode di bawah ini ke{" "}
                    <code>Code.gs</code>, lalu simpan.
                  </li>
                  <li>
                    Klik <strong>Deploy &rarr; New deployment</strong>, pilih
                    jenis <strong>Web app</strong>.
                  </li>
                  <li>
                    Atur <em>Execute as</em>: <strong>Me</strong> dan{" "}
                    <em>Who has access</em>: <strong>Anyone</strong>, lalu salin
                    URL Web App ke kolom di atas atau ke <code>src/config.ts</code>.
                  </li>
                </ol>

                <pre className="mt-3 max-h-64 overflow-auto rounded-xl border border-slate-200 bg-slate-950 p-3.5 text-[11px] leading-relaxed text-slate-100 font-mono">
                  <code>{APPS_SCRIPT_CODE}</code>
                </pre>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Layout Khusus Cetak Poster QR A4 */}
      <div className="hidden print:flex flex-col items-center justify-between min-h-[265mm] w-full bg-white text-slate-900 p-6 border-4 border-blue-900 rounded-2xl">
        <div className="w-full text-center border-b-2 border-blue-900 pb-6">
          <p className="text-sm font-bold tracking-widest text-blue-900 uppercase">
            Dana Pensiun PT. Bank Maluku dan Maluku Utara
          </p>
          <h1 className="mt-2 text-3xl font-extrabold text-slate-950">
            TITIK ABSENSI PEGAWAI
          </h1>
          <p className="mt-2 text-base text-slate-600">
            Silakan pindai QR Code di bawah ini menggunakan aplikasi Absensi
            DAPEN BPDMM pada ponsel Anda.
          </p>
        </div>

        <div className="my-8 flex flex-col items-center">
          <div className="rounded-3xl border-4 border-slate-900 p-6 bg-white">
            <QRCodeSVG
              value={config.officeQrCode}
              size={340}
              level="H"
              includeMargin={true}
              bgColor="#ffffff"
              fgColor="#0f172a"
            />
          </div>
          <p className="mt-5 font-mono text-xl font-bold tracking-wider text-slate-900">
            {config.officeQrCode}
          </p>
        </div>

        <div className="w-full rounded-2xl bg-slate-100 p-5 border border-slate-300">
          <p className="text-sm font-bold text-slate-900">
            Ketentuan Absensi Masuk:
          </p>
          <ul className="mt-2 space-y-1 text-sm text-slate-700 list-disc pl-5">
            <li>
              Batas jam masuk tepat waktu adalah pukul{" "}
              <strong>{config.batasJamMasuk} WIT</strong>.
            </li>
            <li>
              Pastikan NIP dan Nama Pegawai pada perangkat Anda sudah benar
              sebelum memindai.
            </li>
            <li>
              Setiap pegawai hanya melakukan absen masuk satu kali per hari
              kerja.
            </li>
          </ul>
        </div>
      </div>
    </>
  );
};
