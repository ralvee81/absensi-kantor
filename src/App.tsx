import { useMemo, useState } from "react";
import { LogOut, RotateCcw, ShieldCheck } from "lucide-react";
import { BottomNav } from "./components/BottomNav";
import { EmployeeCard } from "./components/EmployeeCard";
import { Header } from "./components/Header";
import { HistoryTab } from "./components/HistoryTab";
import { OfficeQrTab } from "./components/OfficeQrTab";
import { ScannerPanel } from "./components/ScannerPanel";
import { AppRuntimeConfig, getActiveConfig, STORAGE_KEYS } from "./config";
import { AppTab, AttendanceRecord, EmployeeProfile } from "./types";
import { getWitDateParts } from "./utils/date";

function loadEmployee(): EmployeeProfile | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.EMPLOYEE);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as EmployeeProfile;
    if (parsed && parsed.nip && parsed.nama) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function loadHistory(): AttendanceRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.HISTORY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as AttendanceRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>("scan");
  const [config, setConfig] = useState<AppRuntimeConfig>(() => getActiveConfig());
  const [employee, setEmployee] = useState<EmployeeProfile | null>(() =>
    loadEmployee()
  );
  const [history, setHistory] = useState<AttendanceRecord[]>(() =>
    loadHistory()
  );
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [isExited, setIsExited] = useState(false);

  const todayIso = getWitDateParts(new Date()).isoDate;

  const todayRecord = useMemo(() => {
    if (!employee) return null;
    return (
      history.find(
        (rec) => rec.isoDate === todayIso && rec.nip === employee.nip
      ) ?? null
    );
  }, [employee, history, todayIso]);

  const handleSaveEmployee = (profile: EmployeeProfile) => {
    localStorage.setItem(STORAGE_KEYS.EMPLOYEE, JSON.stringify(profile));
    setEmployee(profile);
  };

  const handleRecordSaved = (record: AttendanceRecord) => {
    setHistory((prev) => {
      const next = [record, ...prev].slice(0, 100);
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(next));
      return next;
    });
  };

  const handleResetApplication = () => {
    localStorage.removeItem(STORAGE_KEYS.EMPLOYEE);
    localStorage.removeItem(STORAGE_KEYS.HISTORY);
    localStorage.removeItem(STORAGE_KEYS.CONFIG_OVERRIDES);

    if ("caches" in window) {
      caches
        .keys()
        .then((keys) => Promise.all(keys.map((key) => caches.delete(key))))
        .catch(() => {});
    }

    setEmployee(null);
    setHistory([]);
    setConfig(getActiveConfig());
    setActiveTab("scan");
  };

  const handleConfirmExit = () => {
    setShowExitConfirm(false);
    setIsExited(true);
    try {
      window.close();
    } catch {
      // Browser dapat membatasi window.close() jika bukan jendela pop-up
    }
  };

  if (isExited) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-100 px-4 py-8 text-center">
        <div className="w-full max-w-sm rounded-2xl bg-white p-6 border border-slate-200 shadow-xs">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-900 text-amber-300">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-lg font-bold text-slate-900">
            Anda Telah Keluar dari Aplikasi
          </h1>
          <p className="mt-2 text-xs text-slate-600 leading-relaxed">
            Sesi <strong>{config.namaInstansi}</strong> telah ditutup dengan
            aman. Data identitas pegawai dan riwayat absensi Anda tetap
            tersimpan di perangkat ini.
          </p>
          <p className="mt-2 text-xs text-slate-500 leading-relaxed">
            Silakan tutup tab peramban atau geser aplikasi untuk menutup
            jendela sepenuhnya.
          </p>

          <button
            type="button"
            onClick={() => {
              setIsExited(false);
              setActiveTab("scan");
            }}
            className="mt-5 inline-flex w-full min-h-[46px] items-center justify-center gap-2 rounded-xl bg-blue-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-900 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Buka Kembali Aplikasi</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh w-full max-w-full overflow-x-hidden flex flex-col bg-slate-100 text-slate-900">
      <Header namaInstansi={config.namaInstansi} />

      <main className="mx-auto w-full max-w-5xl flex-1 px-3.5 py-4 pb-28 sm:px-6 sm:py-5 print:p-0 print:max-w-none">
        {activeTab === "scan" && (
          <div className="space-y-4 lg:grid lg:grid-cols-12 lg:gap-6 lg:space-y-0 items-start">
            <div className="space-y-4 lg:col-span-5">
              <EmployeeCard
                employee={employee}
                adminUsername={config.adminUsername}
                adminPassword={config.adminPassword}
                onSave={handleSaveEmployee}
              />

              <section className="hidden lg:block rounded-2xl bg-white p-5 border border-slate-200 shadow-xs">
                <h3 className="text-sm font-bold text-slate-900">
                  Ketentuan Absensi Masuk
                </h3>
                <ul className="mt-2.5 space-y-2 text-xs text-slate-600 leading-relaxed list-disc pl-4">
                  <li>
                    Pastikan NIP / ID dan Nama Pegawai sudah sesuai sebelum
                    melakukan pemindaian.
                  </li>
                  <li>
                    Pindai QR Code resmi yang terpasang di lokasi kantor DAPEN
                    BPDMM.
                  </li>
                  <li>
                    Sistem mengunci pemindaian secara otomatis setelah absensi
                    hari ini berhasil dicatat.
                  </li>
                </ul>
              </section>
            </div>

            <div className="lg:col-span-7">
              <ScannerPanel
                employee={employee}
                config={config}
                todayRecord={todayRecord}
                onRecordSaved={handleRecordSaved}
                onNavigateToAdmin={() => setActiveTab("qr_kantor")}
              />
            </div>
          </div>
        )}

        {activeTab === "riwayat" && <HistoryTab records={history} />}

        {activeTab === "qr_kantor" && (
          <OfficeQrTab
            config={config}
            onConfigUpdated={(updated) => setConfig(updated)}
            onResetApplication={handleResetApplication}
          />
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        onRequestExit={() => setShowExitConfirm(true)}
      />

      {showExitConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 print:hidden"
          role="dialog"
          aria-modal="true"
          aria-labelledby="exit-app-title"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl border border-slate-200">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                <LogOut className="h-5 w-5" />
              </div>
              <div>
                <h2
                  id="exit-app-title"
                  className="text-base font-bold text-slate-900"
                >
                  Keluar dari Aplikasi?
                </h2>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  Pastikan aktivitas absensi Anda sudah selesai. Identitas
                  pegawai dan riwayat lokal tetap tersimpan aman di perangkat.
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowExitConfirm(false)}
                className="flex-1 min-h-[44px] rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmExit}
                className="flex-1 min-h-[44px] rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
              >
                Keluar Aplikasi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
