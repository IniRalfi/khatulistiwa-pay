import Link from "next/link";
import { ShieldCheck, Cpu, Layers, ArrowRight } from "lucide-react";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { HeroSection } from "@/components/landing/HeroSection";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white text-[#1B365D]">
      <LandingNavbar />

      <main>
        <HeroSection />

        {/* Trust Metrics Bar */}
        <section className="border-y border-slate-200 bg-[#F8FAFC]">
          <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-slate-200 px-6 py-8 md:grid-cols-3 md:divide-x md:divide-y-0">
            <div className="py-3 md:px-6 md:py-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#005A9C]">
                Mesin Deteksi
              </p>
              <p className="mt-1 text-xl font-bold text-[#1B365D]">
                High Recall Fraud Detection
              </p>
              <p className="mt-1 text-sm text-slate-600">
                Random Forest (100 trees) + SMOTE untuk data transaksi sangat tidak seimbang.
              </p>
            </div>
            <div className="py-3 md:px-6 md:py-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#005A9C]">
                Reliabilitas Sistem
              </p>
              <p className="mt-1 font-mono text-xl font-bold tabular-nums text-[#1B365D]">
                99.9% Uptime
              </p>
              <p className="mt-1 text-sm text-slate-600">
                Didukung praproses RobustScaler khusus kolom Time dan Amount.
              </p>
            </div>
            <div className="py-3 md:px-6 md:py-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#005A9C]">
                Kecepatan Inferensi
              </p>
              <p className="mt-1 font-mono text-xl font-bold tabular-nums text-[#1B365D]">
                &lt; 20ms Latency
              </p>
              <p className="mt-1 text-sm text-slate-600">
                Penilaian risiko instan sebelum transaksi diselesaikan.
              </p>
            </div>
          </div>
        </section>

        {/* Fitur & 3 Tingkat Keputusan */}
        <section id="fitur" className="mx-auto max-w-7xl px-6 py-16">
          <div className="max-w-2xl">
            <span className="rounded-full bg-[#A0E0EF]/30 px-3 py-1 text-xs font-semibold text-[#1B365D]">
              Keputusan Bisnis Otomatis
            </span>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#1B365D]">
              3 Tingkat Mitigasi Risiko Berbasis Probabilitas
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Setiap transaksi dipetakan ke dalam aksi otomatis yang menjaga keamanan tanpa mengorbankan kenyamanan nasabah sah.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-[#BBF7D0] bg-[#DCFCE7]/40 p-6">
              <span className="font-mono text-xs font-bold text-[#15803D]">
                P(fraud) &lt; 0.30
              </span>
              <h3 className="mt-2 text-lg font-bold text-[#1B365D]">APPROVED (Aman)</h3>
              <p className="mt-2 text-sm text-slate-600">
                Transaksi diproses instan tanpa hambatan karena pola fitur dan nominal sesuai profil normal.
              </p>
            </div>
            <div className="rounded-2xl border border-[#FDE68A] bg-[#FEF3C7]/40 p-6">
              <span className="font-mono text-xs font-bold text-[#B45309]">
                0.30 &le; P(fraud) &le; 0.75
              </span>
              <h3 className="mt-2 text-lg font-bold text-[#1B365D]">OTP_CHALLENGE (Waspada)</h3>
              <p className="mt-2 text-sm text-slate-600">
                Transaksi ditahan sementara dan sistem meminta verifikasi OTP atau biometrik nasabah.
              </p>
            </div>
            <div className="rounded-2xl border border-[#FECACA] bg-[#FEE2E2]/40 p-6">
              <span className="font-mono text-xs font-bold text-[#B91C1C]">
                P(fraud) &gt; 0.75
              </span>
              <h3 className="mt-2 text-lg font-bold text-[#1B365D]">BLOCKED_FRAUD (Bahaya)</h3>
              <p className="mt-2 text-sm text-slate-600">
                Transaksi diblokir otomatis, kartu dibekukan sementara, dan peringatan darurat dikirimkan.
              </p>
            </div>
          </div>
        </section>

        {/* Cara Kerja AI & Arsitektur */}
        <section id="cara-kerja" className="border-t border-slate-200 bg-[#F8FAFC] py-16">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-8">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#A0E0EF]/30 text-[#005A9C]">
                <Cpu className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-xl font-bold text-[#1B365D]">
                Cara Kerja AI &amp; RobustScaler
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Input nominal Rupiah dikonversi ke skala Euro/USD, lalu hanya kolom{" "}
                <code className="font-mono text-xs font-semibold text-[#005A9C]">Time</code> dan{" "}
                <code className="font-mono text-xs font-semibold text-[#005A9C]">Amount</code>{" "}
                yang diskalakan dengan <code className="font-mono text-xs">RobustScaler</code> sebelum
                digabungkan dengan 28 komponen PCA (<code className="font-mono text-xs">V1–V28</code>).
              </p>
            </div>

            <div id="arsitektur" className="rounded-2xl border border-slate-200 bg-white p-8">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#A0E0EF]/30 text-[#005A9C]">
                <Layers className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-xl font-bold text-[#1B365D]">
                Arsitektur Full-Stack Terpisah
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Frontend Next.js (App Router, TypeScript, Tailwind CSS) berkomunikasi langsung dengan
                REST API FastAPI yang memuat artefak{" "}
                <code className="font-mono text-xs font-semibold text-[#005A9C]">
                  fraud_pipeline.joblib
                </code>{" "}
                serta menyediakan mode heuristik cadangan.
              </p>
            </div>
          </div>

          <div className="mx-auto mt-10 flex max-w-7xl justify-center px-6">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-full bg-[#1B365D] px-8 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#005A9C]"
            >
              <ShieldCheck className="h-4 w-4 text-[#60C1E5]" />
              Masuk ke Demo Simulasi Nasabah
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
