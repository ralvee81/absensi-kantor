import React, { useState } from "react";
import { Edit3, IdCard, Save, User, X } from "lucide-react";
import { EmployeeProfile } from "../types";

interface EmployeeCardProps {
  employee: EmployeeProfile | null;
  onSave: (profile: EmployeeProfile) => void;
}

export const EmployeeCard: React.FC<EmployeeCardProps> = ({
  employee,
  onSave,
}) => {
  const [isEditing, setIsEditing] = useState(!employee);
  const [nip, setNip] = useState(employee?.nip ?? "");
  const [nama, setNama] = useState(employee?.nama ?? "");
  const [errorMsg, setErrorMsg] = useState("");

  const handleOpenEdit = () => {
    setNip(employee?.nip ?? "");
    setNama(employee?.nama ?? "");
    setErrorMsg("");
    setIsEditing(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanNip = nip.trim();
    const cleanNama = nama.trim();

    if (!cleanNip) {
      setErrorMsg("NIP / ID Pegawai wajib diisi.");
      return;
    }
    if (!cleanNama) {
      setErrorMsg("Nama Lengkap Pegawai wajib diisi.");
      return;
    }

    onSave({
      nip: cleanNip,
      nama: cleanNama,
      updatedAt: new Date().toISOString(),
    });
    setErrorMsg("");
    setIsEditing(false);
  };

  if (!isEditing && employee) {
    const initials = employee.nama
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0]?.toUpperCase() ?? "")
      .join("");

    return (
      <section className="rounded-2xl bg-white p-4 sm:p-5 border border-slate-200 shadow-xs">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-900 text-sm font-bold text-white">
              {initials || <User className="h-5 w-5" />}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-500">
                Identitas Pegawai Terdaftar
              </p>
              <h2 className="text-base font-bold text-slate-900 truncate">
                {employee.nama}
              </h2>
              <p className="mt-0.5 text-xs text-slate-600 font-mono tabular-nums">
                NIP / ID: {employee.nip}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleOpenEdit}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 shrink-0 whitespace-nowrap cursor-pointer"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>Ubah Data</span>
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-2xl bg-white p-5 border border-slate-200 shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            {employee ? "Perbarui Identitas Pegawai" : "Registrasi Perangkat Pegawai"}
          </h2>
          <p className="mt-1 text-xs text-slate-600 leading-relaxed">
            Masukkan NIP / ID dan Nama Lengkap Anda. Data disimpan pada perangkat
            ini untuk keperluan absensi harian.
          </p>
        </div>
        {employee && (
          <button
            type="button"
            onClick={() => {
              setIsEditing(false);
              setErrorMsg("");
            }}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 cursor-pointer"
            aria-label="Batal ubah data"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
        <div>
          <label
            htmlFor="input-nip"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            NIP / ID Pegawai
          </label>
          <div className="relative">
            <IdCard className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="input-nip"
              type="text"
              value={nip}
              onChange={(e) => setNip(e.target.value)}
              placeholder="Contoh: 19900412001"
              autoComplete="off"
              className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white pl-10 pr-3.5 py-2.5 text-sm text-slate-900 font-mono placeholder:font-sans placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="input-nama"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            Nama Lengkap Pegawai
          </label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="input-nama"
              type="text"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Contoh: Ahmad Pattimura, S.E."
              autoComplete="name"
              className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20"
            />
          </div>
        </div>

        {errorMsg && (
          <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
            {errorMsg}
          </p>
        )}

        <button
          type="submit"
          className="inline-flex w-full min-h-[48px] items-center justify-center gap-2 rounded-xl bg-blue-800 px-4 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-900 active:scale-[0.99] cursor-pointer"
        >
          <Save className="h-4 w-4" />
          <span>Simpan Identitas Pegawai</span>
        </button>
      </form>
    </section>
  );
};
