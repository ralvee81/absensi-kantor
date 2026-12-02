import React, { useEffect, useState } from "react";
import { Download, Plus, Share, ShieldCheck, Smartphone, WifiOff, X } from "lucide-react";
import { usePWAInstall } from "../hooks/usePWAInstall";
import { useOnlineStatus } from "../hooks/useOnlineStatus";
import { getWitDateParts } from "../utils/date";

interface HeaderProps {
  namaInstansi: string;
}

export const Header: React.FC<HeaderProps> = ({ namaInstansi }) => {
  const [now, setNow] = useState<Date>(() => new Date());
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [showAndroidGuide, setShowAndroidGuide] = useState(false);
  const { isInstallable, isInstalled, isIOS, isAndroid, install } =
    usePWAInstall();
  const isOnline = useOnlineStatus();

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const wit = getWitDateParts(now);

  return (
    <>
      <header className="bg-gradient-to-br from-blue-900 via-blue-900 to-blue-950 text-white shadow-sm print:hidden pt-safe">
        <div className="mx-auto max-w-5xl px-3.5 py-3.5 sm:px-6 sm:py-4">
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex flex-1 items-center gap-2.5 sm:gap-3 min-w-0">
              <div className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 border border-white/15">
                <ShieldCheck className="h-5 w-5 sm:h-6 sm:w-6 text-amber-300" />
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="text-sm sm:text-lg font-bold tracking-tight text-white truncate">
                  {namaInstansi}
                </h1>
                <p className="text-[11px] sm:text-xs text-blue-100/90 truncate">
                  Dana Pensiun PT. Bank Maluku dan Maluku Utara
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {!isInstalled && isInstallable && (
                <button
                  type="button"
                  onClick={install}
                  className="inline-flex min-h-[38px] sm:min-h-[40px] items-center gap-1 rounded-xl bg-amber-400 px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold text-blue-950 shadow-sm transition hover:bg-amber-300 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Instal</span>
                </button>
              )}

              {!isInstalled && !isInstallable && isIOS && (
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(true)}
                  className="inline-flex min-h-[38px] sm:min-h-[40px] items-center gap-1 rounded-xl bg-white/15 border border-white/20 px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-medium text-white transition hover:bg-white/25 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Instal iOS</span>
                </button>
              )}

              {!isInstalled && !isInstallable && isAndroid && (
                <button
                  type="button"
                  onClick={() => setShowAndroidGuide(true)}
                  className="inline-flex min-h-[38px] sm:min-h-[40px] items-center gap-1 rounded-xl bg-white/15 border border-white/20 px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-medium text-white transition hover:bg-white/25 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Smartphone className="h-3.5 w-3.5" />
                  <span>Cara Instal</span>
                </button>
              )}
            </div>
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-white/15 pt-2.5">
            <p className="text-[11px] sm:text-sm font-medium text-blue-100 truncate">
              {wit.fullDate}
            </p>
            <div className="flex items-baseline gap-1 shrink-0">
              <span className="font-mono text-base sm:text-xl font-bold tracking-tight tabular-nums text-white">
                {wit.time}
              </span>
              <span className="text-[10px] sm:text-[11px] font-semibold text-amber-300">
                WIT
              </span>
            </div>
          </div>

          {!isOnline && (
            <div className="mt-3 flex items-center gap-2 rounded-xl bg-amber-500/20 border border-amber-300/30 px-3 py-2 text-xs text-amber-100">
              <WifiOff className="h-4 w-4 shrink-0 text-amber-300" />
              <span>
                Perangkat sedang luring (offline). Pastikan koneksi internet aktif
                saat mengirim absensi.
              </span>
            </div>
          )}
        </div>
      </header>

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 print:hidden"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-guide-title"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl border border-slate-200">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="ios-guide-title"
                  className="text-base font-bold text-slate-900"
                >
                  Pasang Aplikasi di iPhone / iPad
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Panduan instalasi PWA melalui Safari iOS
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 cursor-pointer"
                aria-label="Tutup panduan"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <ol className="mt-4 space-y-3 text-sm text-slate-700">
              <li className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-900 text-xs font-bold text-white">
                  1
                </span>
                <span>
                  Ketuk tombol{" "}
                  <strong className="inline-flex items-center gap-1 font-semibold text-slate-900">
                    <Share className="h-3.5 w-3.5 text-blue-700" /> Bagikan
                  </strong>{" "}
                  pada bilah bawah peramban Safari.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-900 text-xs font-bold text-white">
                  2
                </span>
                <span>
                  Gulir ke bawah lalu pilih{" "}
                  <strong className="font-semibold text-slate-900">
                    Tambah ke Layar Utama
                  </strong>{" "}
                  (Add to Home Screen).
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-900 text-xs font-bold text-white">
                  3
                </span>
                <span>
                  Ketuk <strong className="font-semibold text-slate-900">Tambah</strong>{" "}
                  di pojok kanan atas untuk menyelesaikan pemasangan.
                </span>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-5 w-full min-h-[44px] rounded-xl bg-blue-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-900 cursor-pointer"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}

      {showAndroidGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 print:hidden"
          role="dialog"
          aria-modal="true"
          aria-labelledby="android-guide-title"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl border border-slate-200">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="android-guide-title"
                  className="text-base font-bold text-slate-900"
                >
                  Cara Instal di Android / Xiaomi
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Jika tombol instal otomatis tidak muncul
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAndroidGuide(false)}
                className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 cursor-pointer"
                aria-label="Tutup panduan"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <ol className="mt-4 space-y-3 text-sm text-slate-700">
              <li className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-900 text-xs font-bold text-white">
                  1
                </span>
                <span>
                  Pastikan membuka alamat Vercel melalui aplikasi{" "}
                  <strong className="font-semibold text-slate-900">
                    Google Chrome
                  </strong>
                  , bukan browser bawaan MIUI atau peramban di dalam WhatsApp.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-900 text-xs font-bold text-white">
                  2
                </span>
                <span>
                  Ketuk ikon{" "}
                  <strong className="font-semibold text-slate-900">
                    titik tiga (⋮)
                  </strong>{" "}
                  di pojok kanan atas Chrome, lalu pilih{" "}
                  <strong className="font-semibold text-slate-900">
                    Tambahkan ke Layar utama
                  </strong>{" "}
                  atau{" "}
                  <strong className="font-semibold text-slate-900">
                    Instal aplikasi
                  </strong>
                  .
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-900 text-xs font-bold text-white">
                  3
                </span>
                <span>
                  <strong>Khusus HP Xiaomi / Redmi (MIUI):</strong> Jika ikon
                  tidak muncul di layar utama, buka{" "}
                  <em>
                    Setelan &rarr; Aplikasi &rarr; Kelola aplikasi &rarr; Chrome
                    &rarr; Perizinan lainnya &rarr; Pintasan layar utama
                  </em>{" "}
                  lalu pilih <strong>Selalu izinkan</strong>.
                </span>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowAndroidGuide(false)}
              className="mt-5 w-full min-h-[44px] rounded-xl bg-blue-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-900 cursor-pointer"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </>
  );
};
