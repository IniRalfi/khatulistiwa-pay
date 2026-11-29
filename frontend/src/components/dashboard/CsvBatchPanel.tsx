"use client";

import { useState } from "react";
import { Loader2, Upload } from "lucide-react";
import { formatIDR } from "@/data/demoUsers";
import { CsvBatchResponse, CsvRowResult, FraudDecision } from "@/types/fraud";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

/**
 * [EN] Props for the CsvBatchPanel component.
 * [ID] Properti untuk komponen CsvBatchPanel.
 */
interface CsvBatchPanelProps {
  modelLoaded: boolean | undefined;
  onInspectRow: (row: CsvRowResult) => void;
  selectedRowId: string | null;
}

/**
 * [EN] Return solid badge classes matching each fraud decision tier.
 * [ID] Mengembalikan kelas warna badge solid sesuai tingkat keputusan fraud.
 */
function getDecisionBadge(decision: FraudDecision): string {
  if (decision === "APPROVED") {
    return "border-[#BBF7D0] bg-[#DCFCE7] text-[#15803D]";
  }
  if (decision === "OTP_CHALLENGE") {
    return "border-[#FDE68A] bg-[#FEF3C7] text-[#B45309]";
  }
  return "border-[#FECACA] bg-[#FEE2E2] text-[#B91C1C]";
}

/**
 * [EN] Generate and download a 3-row sample CSV test case file matching Time, V1..V28, Amount, Class.
 * [ID] Membuat dan mengunduh contoh file CSV test case (3 baris) berkolom Time, V1..V28, Amount, Class.
 */
function downloadSampleCsv() {
  const headers = ["Time", ...Array.from({ length: 28 }, (_, i) => `V${i + 1}`), "Amount", "Class"];
  const normalRow = [
    160760, -0.45, 0.92, 0.34, -0.21, 0.65, -0.18, 0.72, 0.14, -0.12, 0.65, 0.11, 0.42,
    0.19, 0.27, -0.33, 0.21, -0.61, 0.12, -0.05, 0.04, -0.11, -0.28, 0.08, -0.14, 0.12,
    0.09, -0.01, 0.02, 23.0, 0,
  ];
  const anomalyRow = [
    64468, -1.42, 1.12, -1.68, 3.05, -0.54, -0.89, -1.14, 0.41, -1.23, -1.85, 1.92, -2.14,
    0.21, -2.85, -0.18, -1.52, 2.14, -0.68, 0.51, 0.29, 0.34, -0.11, -0.09, -0.24, 0.18,
    0.09, 0.24, 0.11, 1.0, 1,
  ];
  const fraudRow = [
    57007, -1.27, 2.46, -2.85, 2.32, -1.37, -0.94, -3.06, 1.16, -2.26, -4.88, 3.12, -4.69,
    0.14, -6.17, -0.32, -4.85, -6.54, -2.41, 0.89, 0.56, 0.65, 0.08, -0.22, -0.52, 0.22,
    0.75, 0.63, 0.25, 0.01, 1,
  ];
  const csvText = [headers.join(","), normalRow.join(","), anomalyRow.join(","), fraudRow.join(",")].join("\n");
  const blob = new Blob([csvText], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "contoh_test_case.csv";
  link.click();
  URL.revokeObjectURL(url);
}

/**
 * [EN] Batch CSV upload panel for evaluating Colab test-case CSV files and inspecting each row.
 * [ID] Panel unggah CSV batch untuk menguji file test case dari Colab dan menginspeksi tiap barisnya.
 */
export function CsvBatchPanel({ modelLoaded, onInspectRow, selectedRowId }: CsvBatchPanelProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [batchData, setBatchData] = useState<CsvBatchResponse | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    setError(null);

    try {
      const csvContent = await file.text();
      const res = await fetch(`${API_BASE_URL}/api/predict-csv`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: file.name, csv_content: csvContent }),
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => null);
        throw new Error(errBody?.detail ?? `Gagal memproses CSV (HTTP ${res.status})`);
      }

      const data: CsvBatchResponse = await res.json();
      setBatchData(data);
      if (data.results.length > 0) {
        onInspectRow(data.results[0]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal membaca atau memproses file CSV.");
    } finally {
      setIsLoading(false);
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#1B365D] lg:text-lg">
              Uji Batch Test Case (.CSV)
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Unggah file <code className="font-mono font-semibold text-[#005A9C]">.csv</code> berisi
              kolom <code className="font-mono">Time, V1..V28, Amount</code> (opsional{" "}
              <code className="font-mono">Class</code>).
            </p>
          </div>
          <button
            type="button"
            onClick={downloadSampleCsv}
            className="rounded-xl border border-[#1B365D] bg-white px-3 py-2 text-xs font-semibold text-[#1B365D] transition-colors hover:bg-[#E6F7FB]"
          >
            Unduh Contoh CSV
          </button>
        </div>

        {/* Status apakah batch akan diproses oleh Model asli atau Fallback */}
        <div
          className={`mt-4 rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
            modelLoaded
              ? "border-[#BBF7D0] bg-[#DCFCE7] text-[#15803D]"
              : "border-[#FDE68A] bg-[#FEF3C7] text-[#B45309]"
          }`}
        >
          {modelLoaded
            ? "Status Mesin: Evaluasi CSV akan dijalankan langsung oleh model fraud_pipeline.joblib."
            : "Status Mesin: Model .joblib belum terpasang — evaluasi CSV akan memakai Mode Heuristik Fallback."}
        </div>

        <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#60C1E5] bg-[#F8FAFC] p-6 text-center transition-colors hover:bg-[#E6F7FB]">
          {isLoading ? (
            <>
              <Loader2 className="h-7 w-7 animate-spin text-[#005A9C]" />
              <span className="mt-2 text-xs font-semibold text-[#1B365D]">
                Mengevaluasi baris CSV...
              </span>
            </>
          ) : (
            <>
              <Upload className="h-7 w-7 text-[#005A9C]" />
              <span className="mt-2 text-sm font-bold text-[#1B365D]">
                Pilih File Test Case (.csv)
              </span>
              <span className="mt-1 text-xs text-slate-600">
                Maksimal 500 baris per unggahan untuk hasil instan
              </span>
            </>
          )}
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileChange}
            disabled={isLoading}
            className="hidden"
          />
        </label>

        {error && (
          <div className="mt-4 rounded-xl border border-[#FECACA] bg-[#FEE2E2] p-3 text-xs font-semibold text-[#B91C1C]">
            {error}
          </div>
        )}
      </section>

      {batchData && (
        <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#1B365D]">
                Hasil Uji: <span className="font-mono text-[#005A9C]">{batchData.filename}</span>
              </h3>
              <p className="text-xs text-slate-600">
                {batchData.total_rows} baris diproses dalam{" "}
                <span className="font-mono font-semibold">{batchData.latency_ms} ms</span> •{" "}
                <strong className={batchData.model_used ? "text-[#15803D]" : "text-[#B45309]"}>
                  {batchData.model_used ? "Model .joblib Aktif" : "Mode Heuristik Fallback"}
                </strong>
              </p>
            </div>
            {batchData.summary.has_ground_truth && (
              <span className="rounded-full border border-[#60C1E5] bg-[#EDF9FD] px-3 py-1 font-mono text-xs font-bold text-[#1B365D]">
                Fraud Tertangkap: {batchData.summary.caught_fraud_count}/
                {batchData.summary.actual_fraud_count}
              </span>
            )}
          </div>

          {/* 4 Kartu Ringkasan Solid */}
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
              <span className="text-[11px] text-slate-600">Total Baris</span>
              <p className="mt-0.5 font-mono text-lg font-bold text-[#1B365D]">
                {batchData.total_rows}
              </p>
            </div>
            <div className="rounded-xl border border-[#BBF7D0] bg-[#DCFCE7] p-3">
              <span className="text-[11px] font-semibold text-[#15803D]">APPROVED</span>
              <p className="mt-0.5 font-mono text-lg font-bold text-[#15803D]">
                {batchData.summary.approved_count}
              </p>
            </div>
            <div className="rounded-xl border border-[#FDE68A] bg-[#FEF3C7] p-3">
              <span className="text-[11px] font-semibold text-[#B45309]">OTP_CHALLENGE</span>
              <p className="mt-0.5 font-mono text-lg font-bold text-[#B45309]">
                {batchData.summary.otp_count}
              </p>
            </div>
            <div className="rounded-xl border border-[#FECACA] bg-[#FEE2E2] p-3">
              <span className="text-[11px] font-semibold text-[#B91C1C]">BLOCKED</span>
              <p className="mt-0.5 font-mono text-lg font-bold text-[#B91C1C]">
                {batchData.summary.blocked_count}
              </p>
            </div>
          </div>

          {/* Tabel Hasil Interaktif */}
          <div className="mt-4 max-h-80 overflow-y-auto rounded-xl border border-[#E2E8F0]">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="sticky top-0 border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#1B365D]">
                <tr>
                  <th className="px-3 py-2.5 font-bold">Baris</th>
                  <th className="px-3 py-2.5 font-bold">Nominal</th>
                  <th className="px-3 py-2.5 font-bold">Risiko</th>
                  <th className="px-3 py-2.5 font-bold">Keputusan</th>
                  {batchData.summary.has_ground_truth && (
                    <th className="px-3 py-2.5 font-bold">Asli</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {batchData.results.map((row) => {
                  const isActive = row.transaction_id === selectedRowId;
                  return (
                    <tr
                      key={row.transaction_id}
                      onClick={() => onInspectRow(row)}
                      className={`cursor-pointer transition-colors ${
                        isActive ? "bg-[#EDF9FD]" : "bg-white hover:bg-[#F8FAFC]"
                      }`}
                    >
                      <td className="px-3 py-2.5 font-mono font-bold text-[#005A9C]">
                        #{row.row_index}
                      </td>
                      <td className="px-3 py-2.5 font-mono font-semibold text-[#1B365D]">
                        {formatIDR(row.preprocessing.amount_idr)}
                      </td>
                      <td className="px-3 py-2.5 font-mono font-bold text-[#1B365D]">
                        {(row.fraud_probability * 100).toFixed(1)}%
                      </td>
                      <td className="px-3 py-2.5">
                        <span
                          className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold ${getDecisionBadge(
                            row.decision
                          )}`}
                        >
                          {row.decision}
                        </span>
                      </td>
                      {batchData.summary.has_ground_truth && (
                        <td className="px-3 py-2.5 font-mono font-bold">
                          {row.actual_class === 1 ? (
                            <span className="text-[#B91C1C]">Fraud (1)</span>
                          ) : (
                            <span className="text-[#15803D]">Normal (0)</span>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-[11px] text-slate-600">
            Klik baris mana saja pada tabel untuk melihat alasan detailnya di panel{" "}
            <strong className="text-[#1B365D]">Fraud Inspector</strong>.
          </p>
        </section>
      )}
    </div>
  );
}
