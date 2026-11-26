"use client";

import Link from "next/link";
import { Activity, LogOut, ShieldCheck } from "lucide-react";
import { HealthResponse } from "@/types/fraud";

/**
 * [EN] Props for the DashboardHeader component.
 * [ID] Properti untuk komponen DashboardHeader.
 */
interface DashboardHeaderProps {
  health: HealthResponse | null;
  apiError: boolean;
  onLogout: () => void;
}

/**
 * [EN] Top navigation bar for the dashboard displaying brand logo, live ML engine status, and logout button.
 * [ID] Bilah atas dashboard yang menampilkan logo brand, status mesin ML aktif, dan tombol keluar akun.
 */
export function DashboardHeader({ health, apiError, onLogout }: DashboardHeaderProps) {
  const statusLabel = apiError
    ? "API Offline"
    : health?.model_loaded
      ? "Engine: Random Forest + SMOTE (Produksi)"
      : "Engine: Random Forest + SMOTE (Mode Heuristik)";

  const badgeStyle = apiError
    ? "border-[#FECACA] bg-[#FEE2E2] text-[#B91C1C]"
    : "border-[#60C1E5] bg-[#E6F7FB] text-[#1B365D]";

  const dotStyle = apiError ? "bg-[#B91C1C]" : "bg-[#15803D]";

  return (
    <header className="h-16 border-b border-[#E2E8F0] bg-white">
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E6F7FB] text-[#005A9C]">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-base font-bold tracking-tight text-[#1B365D]">
              KhatulistiwaPay
            </span>
            <span className="text-[10px] font-semibold tracking-wider text-[#005A9C] uppercase">
              Fraud Shield Dashboard
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-3">
          <div
            className={`hidden items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold sm:inline-flex ${badgeStyle}`}
          >
            <span className={`h-2 w-2 rounded-full ${dotStyle}`} />
            <Activity className="h-3.5 w-3.5 text-[#005A9C]" />
            <span>{statusLabel}</span>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#1B365D] transition-colors hover:border-[#005A9C] hover:bg-[#E6F7FB]"
          >
            <LogOut className="h-3.5 w-3.5 text-[#005A9C]" />
            <span>Ganti Akun / Keluar</span>
          </button>
        </div>
      </div>
    </header>
  );
}
