import React, { useEffect, useState } from "react";
import { Eye, EyeOff, IdCard, Lock, Save, ShieldCheck, User, X } from "lucide-react";
import { EmployeeProfile } from "../types";

interface EmployeeCardProps {
  employee: EmployeeProfile | null;
  adminUsername: string;
  adminPassword: string;
  onSave: (profile: EmployeeProfile) => void;
}

export const EmployeeCard: React.FC<EmployeeCardProps> = ({
  employee,
  adminUsername,
  adminPassword,
  onSave,
}) => {
  const [isEditing, setIsEditing] = useState(!employee);
  const [nip, setNip] = useState(employee?.nip ?? "");
  const [nama, setNama] = useState(employee?.nama ?? "");
  const [errorMsg, setErrorMsg] = useState("");

  // Modal verifikasi admin sebelum boleh mengubah data yang sudah terkunci
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authUsername, setAuthUsername] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [showAuthPassword, setShowAuthPassword] = useState(false);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    if (!employee) {
      setNip("");
      setNama("");
      setIsEditing(true);
      setShowAuthModal(false);
    }
  }, [employee]);

  const handleRequestAdminEdit = () => {
    setAuthUsername("");
    setAuthPassword("");
    setAuthError("");
    setShowAuthPassword(false);
    setShowAuthModal(true);
  };

  const handleVerifyAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      authUsername.trim() !== adminUsername ||
      authPassword !== adminPassword
    ) {
      setAuthError(
        "Username atau Password Admin tidak sesuai. Perubahan identitas ditolak."
      );
      return;
    }

    setShowAuthModal(false);
    setAuthUsername("");
    setAuthPassword("");
    setAuthError("");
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
      <>
        <section className="rounded-2xl bg-white p-4 sm:p-5 border border-slate-200 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-1 items-center gap-3 min-w-[200px]">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-900 text-sm font-bold text-white">
                {initials || <User className="h-5 w-5" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-slate-500 flex items-center gap-1">
                  <Lock className="h-3 w-3 shrink-0 text-slate-400" />
                  <span className="truncate">Identitas Pegawai · Terkunci</span>
                </p>
                <h2 className="text-base font-bold text-slate-900 truncate">
                  {employee.nama}
                </h2>
                <p className="mt-0.5 text-xs text-slate-600 font-mono tabular-nums truncate">
                  NIP / ID: {employee.nip}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleRequestAdminEdit}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 shrink-0 whitespace-nowrap cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5 text-blue-800" />
              <span>Ubah (Admin)</span>
            </button>
          </div>
        </section>

        {showAuthModal && (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 print:hidden"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-edit-auth-title"
          >
            <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl border border-slate-200">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-900">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h2
                    id="admin-edit-auth-title"
                    className="text-base font-bold text-slate-900"
                  >
                    Login Admin Diperlukan
                  </h2>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    Perubahan NIP / ID dan Nama Pegawai hanya dapat dilakukan
                    oleh Admin. Masukkan User dan Password Admin untuk
                    melanjutkan.
                  </p>
                </div>
              </div>

              <form onSubmit={handleVerifyAdmin} className="mt-4 space-y-3">
                <div>
                  <label
                    htmlFor="admin-edit-username"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    User Admin
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="admin-edit-username"
                      type="text"
                      value={authUsername}
                      onChange={(e) => setAuthUsername(e.target.value)}
                      placeholder="Masukkan User Admin"
                      autoComplete="off"
                      autoFocus
                      className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="admin-edit-password"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Password Admin
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="admin-edit-password"
                      type={showAuthPassword ? "text" : "password"}
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      placeholder="Masukkan Password Admin"
                      className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white pl-10 pr-11 py-2.5 text-sm font-mono text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowAuthPassword((v) => !v)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                      aria-label={
                        showAuthPassword
                          ? "Sembunyikan password"
                          : "Tampilkan password"
                      }
                    >
                      {showAuthPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {authError && (
                  <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                    {authError}
                  </p>
                )}

                <div className="flex items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAuthModal(false);
                      setAuthUsername("");
                      setAuthPassword("");
                      setAuthError("");
                    }}
                    className="flex-1 min-h-[44px] rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="flex-1 min-h-[44px] rounded-xl bg-blue-800 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-900 cursor-pointer"
                  >
                    Verifikasi
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <section className="rounded-2xl bg-white p-5 border border-slate-200 shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            {employee
              ? "Perbarui Identitas Pegawai (Mode Admin)"
              : "Registrasi Perangkat Pegawai"}
          </h2>
          <p className="mt-1 text-xs text-slate-600 leading-relaxed">
            {employee
              ? "Silakan koreksi NIP / ID atau Nama Lengkap Pegawai, lalu simpan kembali."
              : "Masukkan NIP / ID dan Nama Lengkap Anda. Setelah disimpan, identitas akan dikunci dan hanya dapat diubah oleh Admin."}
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
              className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20"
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
