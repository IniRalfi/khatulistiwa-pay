"use client";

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
 * [EN] Left-column customer profile panel displaying avatar, balance, active hours, card mask, and domicile.
 * [ID] Panel kiri profil nasabah yang menampilkan avatar, saldo, jam aktif biasa, nomor kartu tersamarkan, dan domisili.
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
        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
          <p className="text-xs text-slate-600">Saldo Aktif</p>
          <p className="mt-0.5 font-mono text-sm font-bold tabular-nums text-[#1B365D]">
            {formatIDR(user.balance)}
          </p>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
          <p className="text-xs text-slate-600">Rata-rata Transaksi</p>
          <p className="mt-0.5 font-mono text-sm font-bold tabular-nums text-[#1B365D]">
            {formatIDR(user.avgTransaction)}
          </p>
        </div>

        <div className="space-y-2.5 border-t border-[#E2E8F0] pt-4 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-600">Jam Aktif Biasa</span>
            <span className="font-mono font-semibold text-[#1B365D]">{user.activeHours}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-600">Nomor Kartu</span>
            <span className="font-mono font-semibold text-[#1B365D]">{user.maskedCard}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-600">Domisili</span>
            <span className="font-semibold text-[#1B365D]">{user.city}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-600">Perlindungan</span>
            <span className="rounded-md bg-[#DCFCE7] px-2 py-0.5 font-semibold text-[#15803D]">
              {user.protectionStatus}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onSwitchAccount}
          className="mt-2 w-full rounded-xl border border-[#1B365D] bg-white px-4 py-2.5 text-xs font-semibold text-[#1B365D] transition-colors hover:bg-[#E6F7FB]"
        >
          Ganti Akun Nasabah
        </button>
      </div>
    </section>
  );
}
