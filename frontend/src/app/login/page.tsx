"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, Plus, ShieldCheck } from "lucide-react";
import { formatIDR } from "@/data/demoUsers";
import { useUser } from "@/context/UserContext";

const SAMPLE_NAMES = [
  "Dewi Lestari",
  "Fajar Nugroho",
  "Nadia Putri",
  "Rizky Maulana",
  "Taufik Hidayat",
  "Maya Sari",
];
const SAMPLE_ROLES = [
  "Desainer Grafis",
  "Karyawan Swasta",
  "Pekerja Shift Malam",
  "Pedagang Online",
  "Konsultan IT",
];
const SAMPLE_CITIES = ["Yogyakarta", "Medan", "Makassar", "Semarang", "Denpasar", "Balikpapan"];

const DEFAULT_PERSONA_FORM = {
  name: "Dewi Lestari",
  role: "Desainer Grafis",
  balance: "5000000",
  avgTransaction: "250000",
  city: "Yogyakarta",
  activeStartHour: "9",
  activeEndHour: "22",
};

/**
 * [EN] Generate realistic randomized form values for a new custom persona.
 * [ID] Menghasilkan nilai acak yang realistis untuk formulir pembuatan persona nasabah baru.
 */
function generateRandomPersona() {
  const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
  const avgOptions = [100000, 250000, 500000, 1200000, 3000000];
  const avg = pick(avgOptions);
  const balance = avg * (10 + Math.floor(Math.random() * 15));
  const hourWindows = [
    [7, 20],
    [9, 22],
    [10, 23],
    [20, 4],
  ];
  const [startHour, endHour] = pick(hourWindows);

  return {
    name: pick(SAMPLE_NAMES),
    role: pick(SAMPLE_ROLES),
    balance: String(balance),
    avgTransaction: String(avg),
    city: pick(SAMPLE_CITIES),
    activeStartHour: String(startHour),
    activeEndHour: String(endHour),
  };
}

/**
 * [EN] Demo & custom persona selection page backed by SQLite storage.
 * [ID] Halaman pemilihan persona demo & pembuatan nasabah kustom yang tersimpan di SQLite.
 */
export default function LoginPage() {
  const router = useRouter();
  const { users, currentUser, selectUser, createUser } = useUser();
  const [selectedId, setSelectedId] = useState<string>(users[0]?.id ?? "USR-001");
  const [showCreateForm, setShowCreateForm] = useState<boolean>(false);
  const [formState, setFormState] = useState(DEFAULT_PERSONA_FORM);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (currentUser) {
      setSelectedId(currentUser.id);
    } else if (users.length > 0 && !users.some((u) => u.id === selectedId)) {
      setSelectedId(users[0].id);
    }
  }, [currentUser, users, selectedId]);

  const selectedPersona = users.find((u) => u.id === selectedId) ?? users[0];

  const handleLogin = () => {
    if (!selectedPersona) return;
    selectUser(selectedPersona.id);
    router.push("/dashboard");
  };

  const handleRandomize = () => {
    setFormState(generateRandomPersona());
    setFormError(null);
  };

  const handleCreateAndLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setFormError(null);
    try {
      await createUser({
        name: formState.name,
        role: formState.role,
        balance: Math.max(0, Number(formState.balance) || 0),
        avg_transaction: Math.max(1000, Number(formState.avgTransaction) || 100000),
        city: formState.city,
        active_start_hour: Math.min(23, Math.max(0, Number(formState.activeStartHour) || 0)),
        active_end_hour: Math.min(23, Math.max(0, Number(formState.activeEndHour) || 23)),
      });
      router.push("/dashboard");
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Gagal menyimpan user ke SQLite.");
    } finally {
      setIsSaving(false);
    }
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

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8">
          <div className="text-center">
            <span className="inline-block rounded-full bg-[#E6F7FB] px-3.5 py-1 text-xs font-semibold text-[#1B365D]">
              Simulasi Tanpa Password • Tersimpan di SQLite
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#1B365D] sm:text-3xl">
              Pilih Persona Nasabah untuk Simulasi
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Pilih persona bawaan atau buat nasabah kustom dengan nilai acak untuk menguji deteksi fraud.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {users.map((user) => {
              const isSelected = !showCreateForm && user.id === selectedId;
              return (
                <button
                  key={user.id}
                  type="button"
                  onClick={() => {
                    setShowCreateForm(false);
                    setSelectedId(user.id);
                  }}
                  className={`relative flex flex-col rounded-2xl p-5 text-left transition-all ${
                    isSelected
                      ? "border-2 border-[#005A9C] bg-[#EDF9FD] shadow-sm"
                      : "border border-[#E2E8F0] bg-white hover:border-[#60C1E5]"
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
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-[#005A9C]">
                          {user.id}
                        </span>
                        {user.isCustom && (
                          <span className="rounded-md bg-[#E6F7FB] px-2 py-0.5 text-[10px] font-bold text-[#1B365D]">
                            Kustom
                          </span>
                        )}
                      </div>
                      <h2 className="text-lg font-bold text-[#1B365D]">{user.name}</h2>
                      <p className="text-xs font-medium text-slate-500">{user.role}</p>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs">
                    <div>
                      <span className="text-slate-600">Saldo Aktif</span>
                      <p className="mt-0.5 font-mono font-bold tabular-nums text-[#1B365D]">
                        {formatIDR(user.balance)}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-600">Rata-rata</span>
                      <p className="mt-0.5 font-mono font-bold tabular-nums text-[#1B365D]">
                        {formatIDR(user.avgTransaction)}
                      </p>
                    </div>
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-slate-600">
                    <strong className="text-[#1B365D]">{user.city}</strong> • Jam aktif{" "}
                    <span className="font-mono font-semibold text-[#005A9C]">
                      {user.activeHours}
                    </span>
                  </p>
                </button>
              );
            })}

            {/* Kartu Kosong: Buat Persona Nasabah Sendiri */}
            <button
              type="button"
              onClick={() => {
                setShowCreateForm(true);
                setFormState(generateRandomPersona());
                setFormError(null);
              }}
              className={`flex min-h-[180px] flex-col items-center justify-center rounded-2xl border-2 border-dashed p-5 text-center transition-colors ${
                showCreateForm
                  ? "border-[#005A9C] bg-[#EDF9FD]"
                  : "border-[#60C1E5] bg-[#F8FAFC] hover:bg-[#E6F7FB]"
              }`}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#1B365D] text-white">
                <Plus className="h-6 w-6" />
              </div>
              <h2 className="mt-3 text-base font-bold text-[#1B365D]">
                Buat Nasabah Sendiri
              </h2>
              <p className="mt-1 max-w-xs text-xs text-slate-600">
                Slot kosong dengan nilai acak otomatis yang bisa diubah dan disimpan ke SQLite.
              </p>
            </button>
          </div>

          {showCreateForm ? (
            <form
              onSubmit={handleCreateAndLogin}
              className="mt-6 rounded-2xl border border-[#60C1E5] bg-[#F8FAFC] p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-[#1B365D]">
                    Buat Persona Nasabah Baru (SQLite)
                  </h2>
                  <p className="text-xs text-slate-600">
                    Nilai awal sudah terisi acak—ubah sesuai kebutuhan atau klik Acak Nilai.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleRandomize}
                  className="rounded-xl border border-[#1B365D] bg-white px-3.5 py-2 text-xs font-semibold text-[#1B365D] transition-colors hover:bg-[#E6F7FB]"
                >
                  Acak Nilai
                </button>
              </div>

              {formError && (
                <div className="mt-4 rounded-xl border border-[#FECACA] bg-[#FEE2E2] p-3 text-xs font-semibold text-[#B91C1C]">
                  {formError}
                </div>
              )}

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#1B365D]">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={formState.name}
                    onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm font-medium text-[#1B365D] focus:border-[#005A9C] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#1B365D]">
                    Peran / Profesi
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={formState.role}
                    onChange={(e) => setFormState({ ...formState, role: e.target.value })}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm font-medium text-[#1B365D] focus:border-[#005A9C] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#1B365D]">
                    Saldo Aktif (IDR)
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    step={1}
                    value={formState.balance}
                    onChange={(e) => setFormState({ ...formState, balance: e.target.value })}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 font-mono text-sm font-semibold text-[#1B365D] focus:border-[#005A9C] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#1B365D]">
                    Rata-rata Transaksi (IDR)
                  </label>
                  <input
                    type="number"
                    required
                    min={1000}
                    step={1}
                    value={formState.avgTransaction}
                    onChange={(e) =>
                      setFormState({ ...formState, avgTransaction: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 font-mono text-sm font-semibold text-[#1B365D] focus:border-[#005A9C] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#1B365D]">
                    Domisili
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={formState.city}
                    onChange={(e) => setFormState({ ...formState, city: e.target.value })}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm font-medium text-[#1B365D] focus:border-[#005A9C] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#1B365D]">
                      Jam Mulai Aktif
                    </label>
                    <input
                      type="number"
                      required
                      min={0}
                      max={23}
                      value={formState.activeStartHour}
                      onChange={(e) =>
                        setFormState({ ...formState, activeStartHour: e.target.value })
                      }
                      className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 font-mono text-sm font-semibold text-[#1B365D] focus:border-[#005A9C] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#1B365D]">
                      Jam Selesai Aktif
                    </label>
                    <input
                      type="number"
                      required
                      min={0}
                      max={23}
                      value={formState.activeEndHour}
                      onChange={(e) =>
                        setFormState({ ...formState, activeEndHour: e.target.value })
                      }
                      className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 font-mono text-sm font-semibold text-[#1B365D] focus:border-[#005A9C] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="rounded-xl border border-[#E2E8F0] bg-white px-5 py-3 text-sm font-semibold text-[#1B365D] transition-colors hover:bg-[#E6F7FB]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#005A9C] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1B365D] disabled:bg-slate-400"
                >
                  {isSaving ? "Menyimpan ke SQLite..." : "Simpan & Masuk ke Dashboard"}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          ) : (
            <button
              type="button"
              onClick={handleLogin}
              disabled={!selectedPersona}
              className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1B365D] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#005A9C]"
            >
              Masuk ke Dashboard sebagai {selectedPersona?.name ?? "Nasabah"}
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
