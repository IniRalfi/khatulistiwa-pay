"use client";

import { Clock, History } from "lucide-react";
import { formatIDR } from "@/data/demoUsers";
import { FraudDecision, TransactionRecord } from "@/types/fraud";

/**
 * [EN] Props for the TransactionList component.
 * [ID] Properti untuk komponen TransactionList.
 */
interface TransactionListProps {
  transactions: TransactionRecord[];
  selectedId: string | null;
  onSelect: (tx: TransactionRecord) => void;
}

/**
 * [EN] Return solid badge color classes matching the ML decision tier.
 * [ID] Mengembalikan kelas warna badge solid sesuai tingkat keputusan ML.
 */
function getDecisionBadgeClasses(decision: FraudDecision): string {
  if (decision === "APPROVED") {
    return "border-[#BBF7D0] bg-[#DCFCE7] text-[#15803D]";
  }
  if (decision === "OTP_CHALLENGE") {
    return "border-[#FDE68A] bg-[#FEF3C7] text-[#B45309]";
  }
  return "border-[#FECACA] bg-[#FEE2E2] text-[#B91C1C]";
}

/**
 * [EN] Scrollable transaction history list for the active user; clicking a row opens it in FraudInspector.
 * [ID] Daftar riwayat transaksi milik user aktif; klik baris untuk membuka detail analisisnya di FraudInspector.
 */
export function TransactionList({ transactions, selectedId, onSelect }: TransactionListProps) {
  return (
    <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-[#005A9C]" />
          <h2 className="text-base font-bold text-[#1B365D] lg:text-lg">Riwayat Transaksi</h2>
        </div>
        <span className="rounded-full bg-[#E6F7FB] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#1B365D]">
          {transactions.length} item
        </span>
      </div>

      {transactions.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC] p-6 text-center">
          <p className="text-sm font-semibold text-[#1B365D]">Belum ada transaksi disimulasikan</p>
          <p className="mt-1 text-xs text-slate-500">
            Jalankan formulir di atas untuk melihat riwayat dan hasil skor risiko AI.
          </p>
        </div>
      ) : (
        <div className="mt-4 space-y-2.5">
          {transactions.map((tx) => {
            const isActive = tx.id === selectedId;
            return (
              <button
                key={tx.id}
                type="button"
                onClick={() => onSelect(tx)}
                className={`flex w-full items-center justify-between rounded-xl border p-3.5 text-left transition-colors ${
                  isActive
                    ? "border-[#60C1E5] bg-[#EDF9FD]"
                    : "border-[#E2E8F0] bg-white hover:border-[#60C1E5]"
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#005A9C]">{tx.id}</span>
                    <span className="text-xs font-semibold text-[#1B365D]">
                      {tx.merchantCategory}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                    <Clock className="h-3 w-3 text-[#005A9C]" />
                    <span>{tx.timestampLabel}</span>
                    <span>•</span>
                    <span className="font-mono font-semibold text-[#1B365D]">
                      {(tx.prediction.fraud_probability * 100).toFixed(1)}% risiko
                    </span>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1.5 pl-3">
                  <span className="font-mono text-sm font-bold tabular-nums text-[#1B365D]">
                    {formatIDR(tx.amountIdr)}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${getDecisionBadgeClasses(
                      tx.prediction.decision
                    )}`}
                  >
                    {tx.prediction.decision}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
