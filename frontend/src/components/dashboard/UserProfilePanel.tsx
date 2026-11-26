"use client";

import { CreditCard, MapPin, RefreshCw, Shield, TrendingUp, Wallet } from "lucide-react";
import { DemoUser } from "@/types/fraud";
import { formatIDR } from "@/data/demoUsers";

/**
 * [EN] Props for the UserProfilePanel component.
 * [ID] Properti untuk komponen UserProfilePanel.
 */
interface UserProfilePanelProps {
  user: DemoUser;
  onSwitchAccount: () => void;
}

/**
 * [EN] Left-column customer profile panel displaying avatar, balance, card mask, domicile, and switch button.
 * [ID] Panel kiri profil nasabah yang menampilkan avatar, saldo, nomor kartu tersamarkan, domisili, dan tombol ganti akun.
 */
export function UserProfilePanel({ user, onSwitchAccount }: UserProfilePanelProps) {
  return (
    <section className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white">
      <div className="border-b border-[#E2E8F0] bg-[#E6F7FB] p-6">
        <div className="flex flex-col items-center text-center">
          <img
            src={user.avatarUrl}
            alt={user.name}
            className="h-24 w-24 rounded-2xl border-2 border-[#60C1E5] bg-white object-cover"
          />
          <span className="mt-3 rounded-full bg-[#1B365D] px-3 py-0.5 font-mono text-xs font-semibold text-white">
            {user.id}
          </span>
          <h2 className="mt-2 text-lg font-bold text-[#1B365D]">{user.name}</h2>
          <p className="text-xs font-medium text-[#005A9C]">{user.role}</p>
        </div>
      </div>

      <div className="space-y-4 p-5">
        <div className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
          <Wallet className="mt-0.5 h-4 w-4 shrink-0 text-[#005A9C]" />
          <div className="min-w-0 flex-1">
            <p className="text-xs text-slate-500">Saldo Aktif</p>
            <p className="font-mono text-sm font-bold tabular-nums text-[#1B365D]">
              {formatIDR(user.balance)}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
          <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-[#005A9C]" />
          <div className="min-w-0 flex-1">
            <p className="text-xs text-slate-500">Rata-rata Transaksi</p>
            <p className="font-mono text-sm font-bold tabular-nums text-[#1B365D]">
              {formatIDR(user.avgTransaction)}
            </p>
          </div>
        </div>

        <div className="space-y-2.5 border-t border-[#E2E8F0] pt-4 text-xs">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-slate-500">
              <CreditCard className="h-3.5 w-3.5 text-[#005A9C]" />
              Nomor Kartu
            </span>
            <span className="font-mono font-semibold text-[#1B365D]">{user.maskedCard}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-slate-500">
              <MapPin className="h-3.5 w-3.5 text-[#005A9C]" />
              Domisili
            </span>
            <span className="font-semibold text-[#1B365D]">{user.city}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-slate-500">
              <Shield className="h-3.5 w-3.5 text-[#005A9C]" />
              Perlindungan
            </span>
            <span className="rounded-md bg-[#DCFCE7] px-2 py-0.5 font-semibold text-[#15803D]">
              {user.protectionStatus}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onSwitchAccount}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-[#1B365D] bg-white px-4 py-2.5 text-xs font-semibold text-[#1B365D] transition-colors hover:bg-[#E6F7FB]"
        >
          <RefreshCw className="h-3.5 w-3.5 text-[#005A9C]" />
          Ganti Akun Nasabah
        </button>
      </div>
    </section>
  );
}
