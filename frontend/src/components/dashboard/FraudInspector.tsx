"use client";

import { AlertTriangle, CheckCircle2, ShieldAlert } from "lucide-react";
import { formatIDR } from "@/data/demoUsers";
import { FraudDecision, TransactionRecord } from "@/types/fraud";

/**
 * [EN] Props for the FraudInspector component.
 * [ID] Properti untuk komponen FraudInspector.
 */
interface FraudInspectorProps {
  transaction: TransactionRecord | null;
}

/**
 * [EN] Visual configuration for each decision banner (solid background, border, text, and label).
 * [ID] Konfigurasi visual solid untuk setiap banner keputusan (latar, border, teks, dan label).
 */
function getBannerConfig(decision: FraudDecision) {
  if (decision === "APPROVED") {
    return {
      container: "border-[#BBF7D0] bg-[#DCFCE7] text-[#15803D]",
      title: "Transaksi Aman (APPROVED)",
      subtitle: "Risiko rendah, transaksi lolos verifikasi otomatis.",
      Icon: CheckCircle2,
    };
  }
  if (decision === "OTP_CHALLENGE") {
    return {
      container: "border-[#FDE68A] bg-[#FEF3C7] text-[#B45309]",
      title: "Perlu Verifikasi OTP (OTP_CHALLENGE)",
      subtitle: "Terdeteksi kejanggalan sedang, butuh konfirmasi nasabah.",
      Icon: AlertTriangle,
    };
  }
  return {
    container: "border-[#FECACA] bg-[#FEE2E2] text-[#B91C1C]",
    title: "Terindikasi Penipuan (BLOCKED_FRAUD)",
    subtitle: "Risiko tinggi, transaksi diblokir otomatis oleh AI.",
    Icon: ShieldAlert,
  };
}

/**
 * [EN] Right-column AI Explainability panel showing transaction details, decision banner, RobustScaler summary, 3 plain-language reasons, and business action.
 * [ID] Panel kanan Penjelasan AI yang menampilkan detail transaksi, banner keputusan, ringkasan RobustScaler, 3 alasan berbahasa sederhana, dan rekomendasi bisnis.
 */
export function FraudInspector({ transaction }: FraudInspectorProps) {
  if (!transaction) {
    return (
      <section className="flex h-full min-h-[420px] flex-col items-center justify-center rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center">
        <h2 className="text-base font-bold text-[#1B365D]">Panel Inspeksi AI Siap</h2>
        <p className="mt-2 max-w-xs text-xs leading-relaxed text-slate-600">
          Proses transaksi di panel tengah atau pilih baris pada riwayat transaksi untuk melihat
          alasan keputusan model secara jelas.
        </p>
      </section>
    );
  }

  const { prediction } = transaction;
  const banner = getBannerConfig(prediction.decision);
  const BannerIcon = banner.Icon;
  const txHour = String(Math.floor((transaction.timeSeconds % 86400) / 3600)).padStart(2, "0");

  return (
    <section className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-bold text-[#1B365D] lg:text-lg">Fraud Inspector</h2>
        <div className="flex items-center gap-2">
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
              prediction.model_used
                ? "border-[#BBF7D0] bg-[#DCFCE7] text-[#15803D]"
                : "border-[#FDE68A] bg-[#FEF3C7] text-[#B45309]"
            }`}
          >
            {prediction.model_used ? "Model .joblib Aktif" : "Fallback Heuristik"}
          </span>
          <span className="font-mono text-xs font-semibold text-[#005A9C]">
            {prediction.latency_ms} ms
          </span>
        </div>
      </div>

      {/* Ringkasan Detail Transaksi yang Dipilih */}
      <div className="grid grid-cols-3 gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs">
        <div>
          <span className="text-slate-600">ID Transaksi</span>
          <p className="mt-0.5 font-mono font-bold text-[#1B365D]">{transaction.id}</p>
        </div>
        <div>
          <span className="text-slate-600">Kategori</span>
          <p className="mt-0.5 font-semibold text-[#1B365D]">{transaction.merchantCategory}</p>
        </div>
        <div>
          <span className="text-slate-600">Jam Transaksi</span>
          <p className="mt-0.5 font-mono font-bold text-[#005A9C]">{txHour}:00 WIB</p>
        </div>
      </div>

      {!prediction.model_used && (
        <div className="rounded-xl border border-[#FDE68A] bg-[#FEF3C7] p-3 text-xs font-medium text-[#B45309]">
          <strong>Peringatan Mode Fallback:</strong> File{" "}
          <code className="font-mono font-bold">fraud_pipeline.joblib</code> belum terpasang,
          sehingga hasil ini dihitung memakai rumus heuristik cadangan (bukan model Random Forest).
        </div>
      )}

      {/* 1. Banner Status Keputusan & Skor Probabilitas */}
      <div className={`rounded-2xl border p-4 ${banner.container}`}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <BannerIcon className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="text-sm font-bold">{banner.title}</p>
              <p className="mt-0.5 text-xs">{banner.subtitle}</p>
            </div>
          </div>
          <span className="font-mono text-xl font-extrabold tabular-nums">
            {(prediction.fraud_probability * 100).toFixed(1)}%
          </span>
        </div>
      </div>

      {/* Rincian Skor Murni ML vs Penyesuaian Profil */}
      <div className="grid grid-cols-2 gap-2.5 text-xs">
        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
          <span className="text-slate-600">Skor Murni Model ML</span>
          <p className="mt-0.5 font-mono text-sm font-bold tabular-nums text-[#1B365D]">
            {(prediction.ml_probability * 100).toFixed(1)}%
          </p>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
          <span className="text-slate-600">Penyesuaian Profil</span>
          <p className="mt-0.5 font-mono text-sm font-bold tabular-nums text-[#005A9C]">
            {prediction.behavior_adjustment > 0
              ? `+${(prediction.behavior_adjustment * 100).toFixed(1)}%`
              : "0.0%"}
          </p>
        </div>
      </div>

      {/* 2. Kotak Praproses ML (RobustScaler) */}
      <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
        <p className="text-xs font-bold uppercase tracking-wider text-[#1B365D]">
          Konversi &amp; Skala Data (RobustScaler)
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs">
          <div className="rounded-lg border border-[#E2E8F0] bg-white p-2.5">
            <span className="text-slate-600">Nominal IDR</span>
            <p className="mt-0.5 font-mono font-bold tabular-nums text-[#1B365D]">
              {formatIDR(prediction.preprocessing.amount_idr)}
            </p>
          </div>
          <div className="rounded-lg border border-[#E2E8F0] bg-white p-2.5">
            <span className="text-slate-600">Skala Dataset (EUR)</span>
            <p className="mt-0.5 font-mono font-bold tabular-nums text-[#1B365D]">
              €{prediction.preprocessing.amount_eur.toFixed(2)}
            </p>
          </div>
          <div className="rounded-lg border border-[#E2E8F0] bg-white p-2.5">
            <span className="text-slate-600">Amount_Scaled</span>
            <p className="mt-0.5 font-mono font-bold tabular-nums text-[#005A9C]">
              {prediction.preprocessing.scaled_amount}
            </p>
          </div>
          <div className="rounded-lg border border-[#E2E8F0] bg-white p-2.5">
            <span className="text-slate-600">Time_Scaled</span>
            <p className="mt-0.5 font-mono font-bold tabular-nums text-[#005A9C]">
              {prediction.preprocessing.scaled_time}
            </p>
          </div>
        </div>
        <div className="mt-2.5 rounded-lg border border-[#60C1E5] bg-[#EDF9FD] px-3 py-2">
          <span className="text-[11px] font-semibold text-[#1B365D]">Indikator Utama: </span>
          <span className="font-mono text-[11px] font-bold text-[#005A9C]">
            {prediction.preprocessing.key_pca_signals}
          </span>
        </div>
      </div>

      {/* 3. Daftar Alasan (Kenapa Fraud / Aman?) */}
      <div>
        <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[#1B365D]">
          Kenapa Keputusan Ini Diambil?
        </p>
        <div className="space-y-2.5">
          {prediction.reasons.map((reason, idx) => {
            const pct = Math.round(reason.impact_score * 100);
            const barColor =
              prediction.decision === "APPROVED"
                ? "bg-[#60C1E5]"
                : prediction.decision === "OTP_CHALLENGE"
                  ? "bg-[#B45309]"
                  : "bg-[#B91C1C]";
            return (
              <div
                key={idx}
                className="rounded-xl border border-[#E2E8F0] bg-white p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-[#1B365D]">{reason.title}</p>
                  <span className="font-mono text-xs font-bold tabular-nums text-[#005A9C]">
                    {pct}%
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{reason.detail}</p>
                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                  <div
                    className={`h-full rounded-full ${barColor}`}
                    style={{ width: `${Math.min(100, Math.max(8, pct))}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Kotak Rekomendasi Tindakan Bisnis */}
      <div className="rounded-2xl bg-[#1B365D] p-4 text-white">
        <p className="text-xs font-bold uppercase tracking-wider text-[#60C1E5]">
          Rekomendasi Tindakan Bisnis
        </p>
        <p className="mt-2 text-xs leading-relaxed text-white">{prediction.business_action}</p>
      </div>
    </section>
  );
}
