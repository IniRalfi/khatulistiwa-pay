import Link from "next/link";
import { ArrowRight, ShieldAlert, CheckCircle2, Lock } from "lucide-react";
import { DEMO_USERS } from "@/data/demoUsers";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-white py-16 lg:py-24">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="mb-6 inline-flex items-center gap-3 rounded-full border border-[#60C1E5]/50 bg-[#A0E0EF]/30 px-3.5 py-1.5">
            <div className="flex -space-x-2">
              {DEMO_USERS.slice(0, 3).map((user) => (
                <img
                  key={user.id}
                  src={user.avatarUrl}
                  alt={user.name}
                  className="h-6 w-6 rounded-full border-2 border-white bg-white object-cover"
                />
              ))}
            </div>
            <span className="text-xs font-semibold text-[#1B365D]">
              Dilindungi Random Forest + SMOTE
            </span>
          </div>

          <h1 className="text-5xl font-bold leading-[1.1] tracking-tight text-[#1B365D] lg:text-6xl">
            Deteksi Penipuan Transaksi{" "}
            <span className="text-[#005A9C]">Real-Time</span> Tanpa Hambatan.
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 lg:text-lg">
            Purwarupa sistem pembayaran digital dengan mesin Machine Learning yang memaksimalkan{" "}
            <strong className="font-semibold text-[#1B365D]">Recall</strong> pada data tidak seimbang,
            mengubah probabilitas risiko menjadi keputusan bisnis otomatis dalam hitungan milidetik.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-full bg-[#005A9C] px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1B365D]"
            >
              Mulai Simulasi
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#cara-kerja"
              className="inline-flex items-center gap-2 rounded-full border-2 border-[#1B365D] px-7 py-3 text-sm font-semibold text-[#1B365D] transition-colors hover:bg-[#A0E0EF]/20"
            >
              Pelajari Cara Kerja
            </a>
          </div>
        </div>

        <div className="relative lg:col-span-5">
          <div className="pointer-events-none absolute -right-8 -top-8 h-64 w-64 rounded-full bg-[#A0E0EF]/35" />
          <div className="pointer-events-none absolute -bottom-10 -left-6 h-48 w-48 rounded-full bg-[#60C1E5]/30" />

          <div className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Simulasi Inspeksi AI
                </p>
                <p className="font-mono text-sm font-bold text-[#1B365D]">TRX-984210</p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FECACA] bg-[#FEE2E2] px-3 py-1 text-xs font-bold text-[#B91C1C]">
                <ShieldAlert className="h-3.5 w-3.5" />
                BLOCKED_FRAUD
              </span>
            </div>

            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between rounded-xl bg-[#F8FAFC] p-3">
                <span className="text-xs text-slate-500">Nominal Transaksi</span>
                <span className="font-mono text-sm font-bold tabular-nums text-[#1B365D]">
                  Rp 160 (€0.01)
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-[#F8FAFC] p-3">
                <span className="text-xs text-slate-500">Probabilitas Penipuan</span>
                <span className="font-mono text-sm font-bold tabular-nums text-[#B91C1C]">
                  99.0%
                </span>
              </div>
              <div className="rounded-xl border border-[#60C1E5]/40 bg-[#A0E0EF]/20 p-3">
                <p className="text-xs font-semibold text-[#1B365D]">Sinyal PCA Kritis</p>
                <p className="mt-1 font-mono text-xs text-[#005A9C]">
                  V14 (-6.17) • V17 (-6.54) • V10 (-4.88)
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between rounded-xl bg-[#1B365D] px-4 py-3 text-white">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-[#60C1E5]" />
                <span className="text-xs font-medium">Kartu dibekukan otomatis</span>
              </div>
              <CheckCircle2 className="h-4 w-4 text-[#60C1E5]" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
