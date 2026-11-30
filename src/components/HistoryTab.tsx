import React, { useMemo, useState } from "react";
import { Calendar, CheckCircle2, Clock, Trash2 } from "lucide-react";
import { AttendanceRecord } from "../types";

interface HistoryTabProps {
  records: AttendanceRecord[];
  onClearHistory: () => void;
}

type StatusFilter = "semua" | "tepat" | "terlambat";

export const HistoryTab: React.FC<HistoryTabProps> = ({
  records,
  onClearHistory,
}) => {
  const [filter, setFilter] = useState<StatusFilter>("semua");
  const [confirmClear, setConfirmClear] = useState(false);

  const stats = useMemo(() => {
    const total = records.length;
    const tepat = records.filter((r) =>
      r.status.toLowerCase().includes("tepat")
    ).length;
    const terlambat = total - tepat;
    return { total, tepat, terlambat };
  }, [records]);

  const filteredRecords = useMemo(() => {
    if (filter === "tepat") {
      return records.filter((r) => r.status.toLowerCase().includes("tepat"));
    }
    if (filter === "terlambat") {
      return records.filter((r) => !r.status.toLowerCase().includes("tepat"));
    }
    return records;
  }, [records, filter]);

  return (
    <div className="space-y-4">
      <section className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl bg-white p-4 border border-slate-200 shadow-xs">
          <p className="text-[11px] font-medium text-slate-500">Total Hadir</p>
          <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">
            {stats.total}
          </p>
        </div>
        <div className="rounded-2xl bg-white p-4 border border-slate-200 shadow-xs">
          <p className="text-[11px] font-medium text-emerald-700">
            Tepat Waktu
          </p>
          <p className="mt-1 text-2xl font-bold text-emerald-700 tabular-nums">
            {stats.tepat}
          </p>
        </div>
        <div className="rounded-2xl bg-white p-4 border border-slate-200 shadow-xs">
          <p className="text-[11px] font-medium text-amber-700">Terlambat</p>
          <p className="mt-1 text-2xl font-bold text-amber-700 tabular-nums">
            {stats.terlambat}
          </p>
        </div>
      </section>

      <section className="rounded-2xl bg-white p-4 sm:p-5 border border-slate-200 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Riwayat Absensi Perangkat
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Catatan kehadiran lokal yang tersimpan di peramban HP ini
            </p>
          </div>

          {records.length > 0 && !confirmClear && (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-red-700 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Hapus Riwayat</span>
            </button>
          )}
        </div>

        {confirmClear && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-900">
            <span>Hapus seluruh riwayat lokal di perangkat ini?</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="min-h-[36px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-700 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  onClearHistory();
                  setConfirmClear(false);
                }}
                className="min-h-[36px] rounded-lg bg-red-700 px-3 py-1.5 font-semibold text-white hover:bg-red-800 cursor-pointer"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        )}

        <div className="mt-4 flex items-center gap-1 rounded-xl bg-slate-100 p-1">
          {(
            [
              { id: "semua", label: "Semua" },
              { id: "tepat", label: "Tepat Waktu" },
              { id: "terlambat", label: "Terlambat" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`flex-1 min-h-[38px] rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                filter === item.id
                  ? "bg-white text-blue-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {filteredRecords.length === 0 ? (
          <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 py-10 px-4 text-center">
            <Calendar className="h-8 w-8 text-slate-300" />
            <p className="mt-2.5 text-sm font-semibold text-slate-700">
              Belum Ada Catatan Absensi
            </p>
            <p className="mt-1 max-w-xs text-xs text-slate-500">
              Riwayat kehadiran Anda akan muncul di sini setelah berhasil
              melakukan scan QR lokasi kantor.
            </p>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-slate-100">
            {filteredRecords.map((item) => {
              const isOnTime = item.status.toLowerCase().includes("tepat");
              return (
                <li key={item.id} className="py-3.5 first:pt-1 last:pb-1">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div
                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                          isOnTime
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-amber-50 text-amber-700 border border-amber-200"
                        }`}
                      >
                        {isOnTime ? (
                          <CheckCircle2 className="h-4.5 w-4.5" />
                        ) : (
                          <Clock className="h-4.5 w-4.5" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 tabular-nums">
                          {item.tanggal}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-600 truncate">
                          {item.nip} · {item.nama}
                        </p>
                        <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                          {item.keterangan}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                        {item.jam}
                      </p>
                      <p
                        className={`mt-0.5 text-xs font-semibold ${
                          isOnTime ? "text-emerald-700" : "text-amber-700"
                        }`}
                      >
                        {item.status}
                      </p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
};
