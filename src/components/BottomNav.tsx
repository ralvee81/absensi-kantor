import React from "react";
import { History, LogOut, QrCode, ScanLine } from "lucide-react";
import { AppTab } from "../types";

interface BottomNavProps {
  activeTab: AppTab;
  onChangeTab: (tab: AppTab) => void;
  onRequestExit: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onChangeTab,
  onRequestExit,
}) => {
  const tabs: {
    id: AppTab;
    label: string;
    icon: React.FC<{ className?: string }>;
  }[] = [
    { id: "scan", label: "Scan Absen", icon: ScanLine },
    { id: "riwayat", label: "Riwayat", icon: History },
    { id: "qr_kantor", label: "QR Kantor", icon: QrCode },
  ];

  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed bottom-0 left-0 right-0 z-40 w-full border-t border-slate-200 bg-white/95 backdrop-blur-md shadow-[0_-4px_16px_rgba(15,23,42,0.06)] print:hidden pb-safe"
    >
      <div className="mx-auto grid w-full max-w-5xl grid-cols-4 items-center min-h-[64px] px-1 sm:px-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeTab(tab.id)}
              aria-current={isActive ? "page" : undefined}
              className={`flex min-w-0 flex-col items-center justify-center min-h-[52px] rounded-xl px-0.5 py-1 transition-colors cursor-pointer ${
                isActive
                  ? "text-blue-900"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <div
                className={`flex items-center justify-center rounded-lg px-2.5 py-1 transition-colors ${
                  isActive ? "bg-blue-100 text-blue-900" : "bg-transparent"
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
              </div>
              <span
                className={`mt-0.5 max-w-full truncate px-0.5 text-[10.5px] sm:text-xs leading-tight tracking-tight ${
                  isActive ? "font-bold text-blue-950" : "font-medium"
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={onRequestExit}
          className="flex min-w-0 flex-col items-center justify-center min-h-[52px] rounded-xl px-0.5 py-1 text-slate-600 transition-colors hover:text-red-700 cursor-pointer"
        >
          <div className="flex items-center justify-center rounded-lg px-2.5 py-1">
            <LogOut className="h-5 w-5 shrink-0" />
          </div>
          <span className="mt-0.5 max-w-full truncate px-0.5 text-[10.5px] sm:text-xs font-medium leading-tight tracking-tight">
            Keluar
          </span>
        </button>
      </div>
    </nav>
  );
};
