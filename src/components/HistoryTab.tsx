import React, { useMemo, useState } from "react";
import { Calendar, CheckCircle2, Clock, Trash2 } from "lucide-react";
import { AttendanceRecord } from "../types";

interface HistoryTabProps {
  records: AttendanceRecord[];
  onClearHistory: () => void;
}

export const HistoryTab: React.FC<HistoryTabProps> = ({
  records,
  onClearHistory,
}) => {
  const [confirmClear, setConfirmClear] = useState(false);

  const stats = useMemo(() => {
    const total = records.length;
    const latestTime = records[0]?.jam ? `${records[0].jam} WIT` : "—";
    const latestDate = records[0]?.tanggal || "—";
    return { total, latestTime, latestDate };
  }, [records]);

  return (
    <div className="space-y-4">
      <section className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-white p-4 border border-slate-200 shadow-xs">
          <p className="text-[11px] font-medium text-slate-500">
            Total Kehadiran
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">
            {stats.total}
          </p>
        </div>
        <div className="rounded-2xl bg-white p-4 border border-slate-200 shadow-xs">
          <p className="text-[11px] font-medium text-slate-500">
            Absen Terakhir
          </p>
          <p className="mt-1 font-mono text-base sm:text-lg font-bold text-blue-900 tabular-nums truncate">
            {stats.latestTime}
          </p>
          <p className="text-[11px] text-slate-500 truncate">
            {stats.latestDate}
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

        {records.length === 0 ? (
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
            {records.map((item) => {
              const isLate = item.status.toLowerCase().includes("terlambat");
              return (
                <li key={item.id} className="py-3.5 first:pt-1 last:pb-1">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div
                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                          isLate
                            ? "bg-amber-50 text-amber-700 border border-amber-200"
                            : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        }`}
                      >
                        {isLate ? (
                          <Clock className="h-4.5 w-4.5" />
                        ) : (
                          <CheckCircle2 className="h-4.5 w-4.5" />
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
                          isLate ? "text-amber-700" : "text-emerald-700"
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
