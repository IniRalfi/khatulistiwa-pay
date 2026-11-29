"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { useUser } from "@/context/UserContext";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { UserProfilePanel } from "@/components/dashboard/UserProfilePanel";
import {
  TransactionForm,
  TransactionFormPayload,
} from "@/components/dashboard/TransactionForm";
import { TransactionList } from "@/components/dashboard/TransactionList";
import { FraudInspector } from "@/components/dashboard/FraudInspector";
import { CsvBatchPanel } from "@/components/dashboard/CsvBatchPanel";
import {
  CsvRowResult,
  HealthResponse,
  PredictFraudRequest,
  PredictFraudResponse,
  TransactionRecord,
} from "@/types/fraud";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

/**
 * [EN] Main 3-column Bento Dashboard page connecting customer profile, transaction simulator, and Fraud Inspector to FastAPI.
 * [ID] Halaman utama Dashboard 3 Kolom Bento yang menghubungkan profil nasabah, simulator transaksi, dan Fraud Inspector ke FastAPI.
 */
export default function DashboardPage() {
  const router = useRouter();
  const { currentUser, isHydrated, logout } = useUser();

  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [apiError, setApiError] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [selectedTx, setSelectedTx] = useState<TransactionRecord | null>(null);
  const [activeTab, setActiveTab] = useState<"single" | "csv">("single");

  useEffect(() => {
    if (isHydrated && !currentUser) {
      router.replace("/login");
    }
  }, [isHydrated, currentUser, router]);

  useEffect(() => {
    let active = true;
    const checkHealth = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/health`);
        if (!res.ok) throw new Error("Health check failed");
        const data: HealthResponse = await res.json();
        if (active) {
          setHealth(data);
          setApiError(false);
        }
      } catch {
        if (active) {
          setApiError(true);
        }
      }
    };
    checkHealth();
    return () => {
      active = false;
    };
  }, []);

  /**
   * [EN] Send simulated transaction to FastAPI /api/predict-fraud and update history & inspector.
   * [ID] Mengirim simulasi transaksi ke FastAPI /api/predict-fraud lalu memperbarui riwayat & inspector.
   */
  const handleSimulateTransaction = async (formPayload: TransactionFormPayload) => {
    if (!currentUser) return;
    setIsSubmitting(true);
    setSubmitError(null);

    const requestBody: PredictFraudRequest = {
      user_id: currentUser.id,
      amount_idr: formPayload.amountIdr,
      merchant_category: formPayload.merchantCategory,
      time_seconds: formPayload.timeSeconds,
      scenario_preset: formPayload.scenarioPreset,
      raw_amount_eur: formPayload.rawAmountEur,
      user_profile: {
        name: currentUser.name,
        avg_transaction_idr: currentUser.avgTransaction,
        balance_idr: currentUser.balance,
        active_start_hour: currentUser.activeStartHour,
        active_end_hour: currentUser.activeEndHour,
      },
    };

    try {
      const response = await fetch(`${API_BASE_URL}/api/predict-fraud`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        throw new Error(`Server merespons status ${response.status}`);
      }

      const prediction: PredictFraudResponse = await response.json();
      const nowLabel = new Date().toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });

      const newRecord: TransactionRecord = {
        id: prediction.transaction_id,
        userId: currentUser.id,
        merchantCategory: formPayload.merchantCategory,
        amountIdr: formPayload.amountIdr,
        timeSeconds: formPayload.timeSeconds,
        preset: formPayload.scenarioPreset,
        timestampLabel: nowLabel,
        prediction,
      };

      setTransactions((prev) => [newRecord, ...prev]);
      setSelectedTx(newRecord);
      setApiError(false);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Gagal terhubung ke server FastAPI.";
      setSubmitError(
        `Tidak dapat memproses transaksi (${msg}). Pastikan backend FastAPI berjalan di ${API_BASE_URL}.`
      );
      setApiError(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInspectCsvRow = (row: CsvRowResult) => {
    const timeVal = row.preprocessing.scaled_time;
    const record: TransactionRecord = {
      id: row.transaction_id,
      userId: currentUser?.id ?? "CSV",
      merchantCategory: row.actual_class === 1 ? "Uji CSV (Label: Fraud)" : "Uji CSV",
      amountIdr: row.preprocessing.amount_idr,
      timeSeconds: Number.isFinite(timeVal) ? 43200 : 43200,
      timestampLabel: `Baris #${row.row_index}`,
      prediction: row,
    };
    setSelectedTx(record);
  };

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  if (!isHydrated || !currentUser) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] text-sm font-semibold text-[#1B365D]">
        Memuat sesi nasabah...
      </div>
    );
  }

  const userTransactions = transactions.filter((t) => t.userId === currentUser.id);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1B365D]">
      <DashboardHeader health={health} apiError={apiError} onLogout={handleLogout} />

      <main className="mx-auto max-w-[1440px] p-6">
        {submitError && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-[#FECACA] bg-[#FEE2E2] p-4 text-xs font-medium text-[#B91C1C]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Kolom Kiri: Profil Nasabah */}
          <div className="lg:col-span-3">
            <UserProfilePanel user={currentUser} onSwitchAccount={handleLogout} />
          </div>

          {/* Kolom Tengah: Simulasi Satuan atau Uji Batch CSV */}
          <div className="space-y-6 lg:col-span-5">
            <div className="grid grid-cols-2 gap-2 rounded-2xl border border-[#E2E8F0] bg-white p-1.5">
              <button
                type="button"
                onClick={() => setActiveTab("single")}
                className={`rounded-xl py-2.5 text-xs font-bold transition-colors ${
                  activeTab === "single"
                    ? "bg-[#1B365D] text-white"
                    : "bg-white text-[#1B365D] hover:bg-[#E6F7FB]"
                }`}
              >
                Simulasi Satuan
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("csv")}
                className={`rounded-xl py-2.5 text-xs font-bold transition-colors ${
                  activeTab === "csv"
                    ? "bg-[#1B365D] text-white"
                    : "bg-white text-[#1B365D] hover:bg-[#E6F7FB]"
                }`}
              >
                Uji Batch CSV
              </button>
            </div>

            {activeTab === "single" ? (
              <>
                <TransactionForm
                  user={currentUser}
                  isSubmitting={isSubmitting}
                  onSubmit={handleSimulateTransaction}
                />
                <TransactionList
                  transactions={userTransactions}
                  selectedId={selectedTx?.id ?? null}
                  onSelect={setSelectedTx}
                />
              </>
            ) : (
              <CsvBatchPanel
                modelLoaded={health?.model_loaded}
                onInspectRow={handleInspectCsvRow}
                selectedRowId={selectedTx?.id ?? null}
              />
            )}
          </div>

          {/* Kolom Kanan: Panel Penjelasan AI / Fraud Inspector */}
          <div className="lg:col-span-4">
            <FraudInspector transaction={selectedTx} />
          </div>
        </div>
      </main>
    </div>
  );
}
