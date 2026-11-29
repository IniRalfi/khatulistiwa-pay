import { DemoUser, PresetMetadata } from "@/types/fraud";

/**
 * [EN] Four deterministic demo customer personas with distinct balances and spending profiles.
 * [ID] Empat persona nasabah demo dengan saldo, rata-rata transaksi, dan profil risiko berbeda.
 */
export const DEMO_USERS: DemoUser[] = [
  {
    id: "USR-001",
    name: "Andi Pratama",
    role: "Mahasiswa / Reguler",
    balance: 3500000,
    avgTransaction: 75000,
    city: "Pontianak",
    activeHours: "08:00 – 21:00 WIB",
    activeStartHour: 8,
    activeEndHour: 21,
    maskedCard: "**** 4829",
    avatarUrl: "https://api.dicebear.com/9.x/avataaars/svg?seed=AndiPratama&backgroundColor=a0e0ef",
    protectionStatus: "Aktif — Shield Standar",
    description: "Transaksi harian nominal kecil hingga menengah untuk kebutuhan kampus & digital.",
  },
  {
    id: "USR-002",
    name: "Siti Rahma",
    role: "Pemilik UMKM",
    balance: 48500000,
    avgTransaction: 2500000,
    city: "Jakarta Selatan",
    activeHours: "07:00 – 19:00 WIB",
    activeStartHour: 7,
    activeEndHour: 19,
    maskedCard: "**** 7314",
    avatarUrl: "https://api.dicebear.com/9.x/avataaars/svg?seed=SitiRahma&backgroundColor=a0e0ef",
    protectionStatus: "Aktif — Shield Bisnis",
    description: "Frekuensi pembayaran supplier tinggi dengan variasi kategori belanja usaha.",
  },
  {
    id: "USR-003",
    name: "Budi Santoso",
    role: "Eksekutif Prioritas",
    balance: 145000000,
    avgTransaction: 8000000,
    city: "Surabaya",
    activeHours: "08:00 – 22:00 WIB",
    activeStartHour: 8,
    activeEndHour: 22,
    maskedCard: "**** 9052",
    avatarUrl: "https://api.dicebear.com/9.x/avataaars/svg?seed=BudiSantoso&backgroundColor=a0e0ef",
    protectionStatus: "Aktif — Shield Prioritas",
    description: "Limit transaksi besar dengan pemantauan ekstra terhadap pola anomali lintas waktu.",
  },
  {
    id: "USR-004",
    name: "Rina Kusuma",
    role: "Freelancer / Akun Baru",
    balance: 6200000,
    avgTransaction: 250000,
    city: "Bandung",
    activeHours: "10:00 – 23:00 WIB",
    activeStartHour: 10,
    activeEndHour: 23,
    maskedCard: "**** 2186",
    avatarUrl: "https://api.dicebear.com/9.x/avataaars/svg?seed=RinaKusuma&backgroundColor=a0e0ef",
    protectionStatus: "Aktif — Pengawasan Ketat",
    description: "Akun baru dengan sensitivitas tinggi terhadap indikasi card testing nominal mikro.",
  },
];

/**
 * [EN] Supported merchant categories in the transaction simulation form.
 * [ID] Daftar kategori merchant yang didukung pada formulir simulasi transaksi.
 */
export const MERCHANT_CATEGORIES: string[] = [
  "Belanja Harian",
  "Elektronik",
  "Voucher Digital",
  "Transfer",
];

/**
 * [EN] Three real-world test scenario presets (normal, anomaly, fraud) aligned with backend samples.
 * [ID] Tiga preset skenario uji nyata (normal, anomali, fraud) yang selaras dengan sampel backend.
 */
export const SCENARIO_PRESETS: PresetMetadata[] = [
  {
    id: "normal",
    label: "Transaksi Normal",
    shortLabel: "Normal",
    description: "Sampel uji normal (Amount setara Rp 368.000, deviasi PCA minimal).",
    defaultAmountIdr: 368000,
    rawAmountEur: 23.0,
    defaultTimeSeconds: 43200,
    defaultCategory: "Belanja Harian",
  },
  {
    id: "anomaly",
    label: "Pola Anomali (OTP)",
    shortLabel: "Anomali / OTP",
    description: "Sampel uji anomali sedang (V14: -2.85, V4: +3.05) memicu tantangan OTP.",
    defaultAmountIdr: 2960000,
    rawAmountEur: 185.0,
    defaultTimeSeconds: 82450,
    defaultCategory: "Elektronik",
  },
  {
    id: "fraud",
    label: "Potensi Fraud (Card Testing)",
    shortLabel: "Fraud: Card Testing",
    description: "Sampel uji fraud nominal mikro (Rp 160 / €0.01) dengan deviasi ekstrem V14 & V17.",
    defaultAmountIdr: 160,
    rawAmountEur: 0.01,
    defaultTimeSeconds: 57007,
    defaultCategory: "Voucher Digital",
  },
];

/**
 * [EN] Generate persona-aware scenario presets so normal/anomaly/fraud hours and amounts match the user's profile.
 * [ID] Menghasilkan preset skenario sesuai profil persona agar jam dan nominal normal/anomali/fraud relevan dengan kebiasaan nasabah.
 *
 * @param user - [EN] Active demo customer persona / [ID] Persona nasabah demo yang aktif
 */
export function getPresetsForUser(user: DemoUser): PresetMetadata[] {
  return [
    {
      id: "normal",
      label: "Transaksi Normal",
      shortLabel: "Normal",
      description: `Sesuai kebiasaan ${user.name} (jam aktif ${user.activeHours}, sekitar rata-rata transaksi).`,
      defaultAmountIdr: user.avgTransaction,
      rawAmountEur: Number((user.avgTransaction / 16000).toFixed(4)),
      defaultTimeSeconds: 46800, // 13:00 WIB (dalam jam aktif)
      defaultCategory: "Belanja Harian",
    },
    {
      id: "anomaly",
      label: "Pola Anomali (OTP)",
      shortLabel: "Anomali / OTP",
      description: `Di luar jam aktif ${user.activeHours} (02:00 WIB) dengan nominal 3x lebih besar dari kebiasaan.`,
      defaultAmountIdr: user.avgTransaction * 3,
      rawAmountEur: Number(((user.avgTransaction * 3) / 16000).toFixed(4)),
      defaultTimeSeconds: 7200, // 02:00 WIB (dini hari, di luar jam aktif)
      defaultCategory: "Elektronik",
    },
    {
      id: "fraud",
      label: "Potensi Fraud (Card Testing)",
      shortLabel: "Fraud: Card Testing",
      description: `Nominal mikro Rp 160 pada 03:00 WIB (di luar jam aktif) dengan pola card testing.`,
      defaultAmountIdr: 160,
      rawAmountEur: 0.01,
      defaultTimeSeconds: 10800, // 03:00 WIB (dini hari, di luar jam aktif)
      defaultCategory: "Voucher Digital",
    },
  ];
}

/**
 * [EN] Format a numeric amount into Indonesian Rupiah (IDR) currency string.
 * [ID] Memformat angka nominal menjadi string mata uang Rupiah (IDR).
 *
 * @param amount - [EN] Numeric value in IDR / [ID] Nilai angka dalam Rupiah
 */
export function formatIDR(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}
