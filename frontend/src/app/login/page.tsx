"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, MapPin, ShieldCheck, Wallet } from "lucide-react";
import { DEMO_USERS, formatIDR } from "@/data/demoUsers";
import { useUser } from "@/context/UserContext";

export default function LoginPage() {
  const router = useRouter();
  const { currentUser, selectUser } = useUser();
  const [selectedId, setSelectedId] = useState<string>(DEMO_USERS[0].id);

  useEffect(() => {
    if (currentUser) {
      setSelectedId(currentUser.id);
    }
  }, [currentUser]);

  const selectedPersona = DEMO_USERS.find((u) => u.id === selectedId) ?? DEMO_USERS[0];

  const handleLogin = () => {
    selectUser(selectedPersona.id);
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] px-6 py-10 text-[#1B365D]">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition-colors hover:text-[#005A9C]"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Beranda
          </Link>

          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#005A9C]" />
            <span className="text-sm font-bold text-[#1B365D]">KhatulistiwaPay Demo</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="text-center">
            <span className="inline-block rounded-full bg-[#A0E0EF]/30 px-3.5 py-1 text-xs font-semibold text-[#1B365D]">
              Simulasi Tanpa Password
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#1B365D] sm:text-3xl">
              Pilih Persona Nasabah untuk Simulasi
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Setiap persona memiliki profil saldo, rata-rata transaksi, dan domisili berbeda untuk menguji deteksi fraud.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {DEMO_USERS.map((user) => {
              const isSelected = user.id === selectedId;
              return (
                <button
                  key={user.id}
                  type="button"
                  onClick={() => setSelectedId(user.id)}
                  className={`relative flex flex-col rounded-2xl p-5 text-left transition-all ${
                    isSelected
                      ? "border-2 border-[#005A9C] bg-[#A0E0EF]/15 shadow-sm"
                      : "border border-slate-200 bg-white hover:border-[#60C1E5]"
                  }`}
                >
                  {isSelected && (
                    <CheckCircle2 className="absolute right-4 top-4 h-5 w-5 text-[#005A9C]" />
                  )}

                  <div className="flex items-center gap-4">
                    <img
                      src={user.avatarUrl}
                      alt={user.name}
                      className="h-16 w-16 rounded-full border-2 border-[#60C1E5] bg-white object-cover"
                    />
                    <div>
                      <span className="font-mono text-xs font-semibold text-[#005A9C]">
                        {user.id}
                      </span>
                      <h2 className="text-lg font-bold text-[#1B365D]">{user.name}</h2>
                      <p className="text-xs font-medium text-slate-500">{user.role}</p>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-white/80 p-3 text-xs border border-slate-100">
                    <div>
                      <span className="flex items-center gap-1 text-slate-500">
                        <Wallet className="h-3.5 w-3.5 text-[#005A9C]" />
                        Saldo Aktif
                      </span>
                      <p className="mt-0.5 font-mono font-bold tabular-nums text-[#1B365D]">
                        {formatIDR(user.balance)}
                      </p>
                    </div>
                    <div>
                      <span className="flex items-center gap-1 text-slate-500">
                        <MapPin className="h-3.5 w-3.5 text-[#005A9C]" />
                        Rata-rata
                      </span>
                      <p className="mt-0.5 font-mono font-bold tabular-nums text-[#1B365D]">
                        {formatIDR(user.avgTransaction)}
                      </p>
                    </div>
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-slate-600">
                    Domisili: <strong className="text-[#1B365D]">{user.city}</strong> — {user.description}
                  </p>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleLogin}
            className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1B365D] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#005A9C]"
          >
            Masuk ke Dashboard sebagai {selectedPersona.name}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
