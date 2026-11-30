import { useMemo, useState } from "react";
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

  const handleClearHistory = () => {
    localStorage.removeItem(STORAGE_KEYS.HISTORY);
    setHistory([]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 text-slate-900">
      <Header namaInstansi={config.namaInstansi} />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-5 pb-24 sm:px-6 print:p-0 print:max-w-none">
        {activeTab === "scan" && (
          <div className="space-y-4 lg:grid lg:grid-cols-12 lg:gap-6 lg:space-y-0 items-start">
            <div className="space-y-4 lg:col-span-5">
              <EmployeeCard
                employee={employee}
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
                    Batas waktu absensi tepat waktu ditetapkan pukul{" "}
                    <span className="font-mono font-semibold text-slate-900">
                      {config.batasJamMasuk} WIT
                    </span>
                    .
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

        {activeTab === "riwayat" && (
          <HistoryTab
            records={history}
            onClearHistory={handleClearHistory}
          />
        )}

        {activeTab === "qr_kantor" && (
          <OfficeQrTab
            config={config}
            onConfigUpdated={(updated) => setConfig(updated)}
          />
        )}
      </main>

      <BottomNav activeTab={activeTab} onChangeTab={setActiveTab} />
    </div>
  );
}
