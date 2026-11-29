"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2 } from "lucide-react";
import { getPresetsForUser, MERCHANT_CATEGORIES } from "@/data/demoUsers";
import { DemoUser, PresetMetadata, ScenarioPreset } from "@/types/fraud";

/**
 * [EN] Input values emitted when the user submits a transaction simulation.
 * [ID] Nilai input yang dikirim saat pengguna menjalankan simulasi transaksi.
 */
export interface TransactionFormPayload {
  amountIdr: number;
  merchantCategory: string;
  timeSeconds: number;
  scenarioPreset?: ScenarioPreset;
  rawAmountEur?: number;
}

/**
 * [EN] Props for the TransactionForm component.
 * [ID] Properti untuk komponen TransactionForm.
 */
interface TransactionFormProps {
  user: DemoUser;
  isSubmitting: boolean;
  onSubmit: (payload: TransactionFormPayload) => Promise<void>;
}

/**
 * [EN] Persona-aware transaction simulation form with IDR amount, merchant category, hour slider, and 3 quick presets.
 * [ID] Formulir simulasi transaksi berbasis persona dengan nominal IDR, kategori merchant, jam transaksi, dan 3 preset cepat.
 */
export function TransactionForm({ user, isSubmitting, onSubmit }: TransactionFormProps) {
  const presets = useMemo(() => getPresetsForUser(user), [user]);

  const [activePreset, setActivePreset] = useState<ScenarioPreset | null>("normal");
  const [amountIdr, setAmountIdr] = useState<string>(String(presets[0].defaultAmountIdr));
  const [rawAmountEur, setRawAmountEur] = useState<number | undefined>(presets[0].rawAmountEur);
  const [merchantCategory, setMerchantCategory] = useState<string>(presets[0].defaultCategory);
  const [hourOfDay, setHourOfDay] = useState<number>(13);
  const [timeSeconds, setTimeSeconds] = useState<number>(presets[0].defaultTimeSeconds);

  /**
   * [EN] Populate form fields with one of the 3 persona-specific test scenario presets.
   * [ID] Mengisi field formulir dengan salah satu dari 3 preset skenario uji sesuai persona aktif.
   */
  const applyPreset = (preset: PresetMetadata) => {
    setActivePreset(preset.id);
    setAmountIdr(String(preset.defaultAmountIdr));
    setRawAmountEur(preset.rawAmountEur);
    setMerchantCategory(preset.defaultCategory);
    setTimeSeconds(preset.defaultTimeSeconds);
    setHourOfDay(Math.min(23, Math.floor((preset.defaultTimeSeconds % 86400) / 3600)));
  };

  useEffect(() => {
    applyPreset(presets[0]);
  }, [presets]);

  const handleAmountChange = (val: string) => {
    setActivePreset(null);
    setAmountIdr(val);
    setRawAmountEur(undefined);
  };

  const handleCategoryChange = (cat: string) => {
    setActivePreset(null);
    setMerchantCategory(cat);
  };

  const handleHourChange = (hour: number) => {
    const clamped = Math.max(0, Math.min(23, hour));
    setActivePreset(null);
    setHourOfDay(clamped);
    setTimeSeconds(clamped * 3600);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = Math.max(0, Number(amountIdr) || 0);
    await onSubmit({
      amountIdr: parsedAmount,
      merchantCategory,
      timeSeconds,
      scenarioPreset: activePreset ?? undefined,
      rawAmountEur,
    });
  };

  const selectedPresetMeta = activePreset ? presets.find((p) => p.id === activePreset) : null;

  return (
    <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
      <div>
        <h2 className="text-base font-bold text-[#1B365D] lg:text-lg">
          Simulasi Transaksi Real-Time
        </h2>
        <p className="mt-0.5 text-xs text-slate-600">
          Preset otomatis menyesuaikan kebiasaan <strong className="text-[#1B365D]">{user.name}</strong>.
        </p>
      </div>

      {/* 3 Preset Skenario Cepat */}
      <div className="mt-4">
        <p className="mb-2 text-xs font-semibold text-[#1B365D]">Preset Skenario Uji:</p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {presets.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset)}
                className={`rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition-colors ${
                  isActive
                    ? "border-[#005A9C] bg-[#EDF9FD] text-[#005A9C]"
                    : "border-[#E2E8F0] bg-[#F8FAFC] text-[#1B365D] hover:border-[#60C1E5]"
                }`}
              >
                {preset.shortLabel}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-slate-600">
          {selectedPresetMeta
            ? selectedPresetMeta.description
            : "Mode Input Manual: nilai diubah secara manual, evaluasi mengikuti input aktual & profil nasabah."}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="amount-idr"
              className="mb-1.5 block text-xs font-semibold text-[#1B365D]"
            >
              Nominal Transaksi (IDR)
            </label>
            <input
              id="amount-idr"
              type="number"
              min={0}
              step={1}
              value={amountIdr}
              onChange={(e) => handleAmountChange(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 font-mono text-sm font-semibold tabular-nums text-[#1B365D] focus:border-[#005A9C] focus:outline-none"
              required
            />
          </div>

          <div>
            <label
              htmlFor="merchant-category"
              className="mb-1.5 block text-xs font-semibold text-[#1B365D]"
            >
              Kategori Merchant
            </label>
            <select
              id="merchant-category"
              value={merchantCategory}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm font-medium text-[#1B365D] focus:border-[#005A9C] focus:outline-none"
            >
              {MERCHANT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <label htmlFor="tx-hour" className="font-semibold text-[#1B365D]">
              Jam Transaksi
            </label>
            <span className="font-mono font-bold tabular-nums text-[#005A9C]">
              {String(hourOfDay).padStart(2, "0")}:00 WIB ({timeSeconds}s)
            </span>
          </div>
          <input
            id="tx-hour"
            type="range"
            min={0}
            max={23}
            value={hourOfDay}
            onChange={(e) => handleHourChange(Number(e.target.value))}
            className="w-full accent-[#005A9C]"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#005A9C] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1B365D] disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Menganalisis Transaksi...
            </>
          ) : (
            "Proses & Analisis Transaksi"
          )}
        </button>
      </form>
    </section>
  );
}
