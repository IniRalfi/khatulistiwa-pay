"use client";

import Link from "next/link";
import { ShieldCheck } from "lucide-react";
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
 * [EN] Top navigation bar for the dashboard displaying brand logo, live ML model connection badge, and logout button.
 * [ID] Bilah atas dashboard yang menampilkan logo brand, indikator koneksi model ML (.joblib), dan tombol keluar akun.
 */
export function DashboardHeader({ health, apiError, onLogout }: DashboardHeaderProps) {
  const isModelConnected = !apiError && Boolean(health?.model_loaded);

  const statusLabel = apiError
    ? "API Backend Offline"
    : isModelConnected
      ? "Model ML Terhubung (Produksi)"
      : "Mode Heuristik (.joblib Belum Terpasang)";

  const badgeStyle = apiError
    ? "border-[#FECACA] bg-[#FEE2E2] text-[#B91C1C]"
    : isModelConnected
      ? "border-[#BBF7D0] bg-[#DCFCE7] text-[#15803D]"
      : "border-[#FDE68A] bg-[#FEF3C7] text-[#B45309]";

  const dotStyle = apiError
    ? "bg-[#B91C1C]"
    : isModelConnected
      ? "bg-[#15803D]"
      : "bg-[#B45309]";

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
            <span>{statusLabel}</span>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#1B365D] transition-colors hover:border-[#005A9C] hover:bg-[#E6F7FB]"
          >
            Ganti Akun / Keluar
          </button>
        </div>
      </div>
    </header>
  );
}
