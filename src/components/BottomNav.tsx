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
    { id: "scan", label: "Scan Absensi", icon: ScanLine },
    { id: "riwayat", label: "Riwayat", icon: History },
    { id: "qr_kantor", label: "QR Kantor", icon: QrCode },
  ];

  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md print:hidden pb-safe"
    >
      <div className="mx-auto grid max-w-5xl grid-cols-4 items-center h-16 px-1.5 sm:px-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeTab(tab.id)}
              aria-current={isActive ? "page" : undefined}
              className={`flex flex-col items-center justify-center min-h-[48px] rounded-xl px-1 py-1 transition-colors cursor-pointer ${
                isActive
                  ? "text-blue-800"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <div
                className={`flex items-center justify-center rounded-lg px-2.5 py-1 transition-colors ${
                  isActive ? "bg-blue-50 text-blue-800" : "bg-transparent"
                }`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <span
                className={`mt-0.5 text-[11px] whitespace-nowrap tracking-tight ${
                  isActive ? "font-bold text-blue-900" : "font-medium"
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
          className="flex flex-col items-center justify-center min-h-[48px] rounded-xl px-1 py-1 text-slate-500 transition-colors hover:text-red-700 cursor-pointer"
        >
          <div className="flex items-center justify-center rounded-lg px-2.5 py-1">
            <LogOut className="h-5 w-5" />
          </div>
          <span className="mt-0.5 text-[11px] font-medium whitespace-nowrap tracking-tight">
            Keluar
          </span>
        </button>
      </div>
    </nav>
  );
};
