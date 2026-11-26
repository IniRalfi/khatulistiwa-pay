# DESIGN.md — Sistem Desain KhatulistiwaPay Fraud Shield

Dokumen ini menjadi acuan visual wajib bagi AI Coding Agent agar seluruh halaman (`Landing`, `Login`, dan `Dashboard`) tampil konsisten, bersih, modern, dan mematuhi palet warna utama.

---

## 1. Palet Warna Utama (Mandatory Brand Palette)

Gunakan tema **Light Mode** yang bersih dengan warna solid tegas:

| Peran Warna | Kode Hex | Penggunaan Utama |
| :--- | :--- | :--- |
| **Deep Navy (Primary)** | `#1B365D` | Judul utama (*Headings*), teks primer kontras tinggi, tombol utama, kartu rekomendasi bisnis. |
| **Ocean Blue (Secondary)** | `#005A9C` | Tombol aksi (*CTA*), *hover state*, border kartu terpilih, ikon utama, tautan aktif. |
| **Sky Cyan (Accent)** | `#60C1E5` | Aksen border avatar, *progress bar* normal, lencana kategori (*badge*), elemen dekoratif hero. |
| **Ice Blue (Soft Surface)** | `#A0E0EF` | Latar *highlight* lembut (`bg-[#A0E0EF]/20` atau `bg-[#A0E0EF]/30`), latar badge info, highlight baris aktif. |

### Warna Netral & Semantik (Status Keputusan ML)
* **Canvas Background:** `#FFFFFF` (Landing Page), `#F8FAFC` (Login & Dashboard).
* **Card Surface:** `#FFFFFF` dengan border tipis `1px solid #E2E8F0` dan sudut `rounded-2xl`.
* **Status `APPROVED` (Aman):** Teks `#15803D`, Latar `#DCFCE7`, Border `#BBF7D0`.
* **Status `OTP_CHALLENGE` (Waspada):** Teks `#B45309`, Latar `#FEF3C7`, Border `#FDE68A`.
* **Status `BLOCKED_FRAUD` (Bahaya):** Teks `#B91C1C`, Latar `#FEE2E2`, Border `#FECACA`.

---

## 2. Tipografi & Hierarki

* **Font Utama:** `Plus Jakarta Sans` atau `Inter` (via `next/font/google`).
* **Font Angka & Kode:** `JetBrains Mono` (`font-mono tabular-nums`) untuk nominal Rupiah, skor probabilitas (`99.0%`), ID transaksi, dan nilai vektor (`V14: -6.17`).
* **Skala:**
  * Hero Headline (`/`): `text-5xl lg:text-6xl font-bold tracking-tight text-[#1B365D] leading-[1.1]`
  * Card Title: `text-base lg:text-lg font-bold text-[#1B365D]`
  * Body Text: `text-sm text-slate-600`

---

## 3. Tata Letak Per Halaman

### A. Halaman Landing (`/`) — Gaya *SwiftBook*
* Latar putih bersih (`#FFFFFF`).
* **Navbar:** Logo **KhatulistiwaPay** di kiri (ikon perisai `#005A9C` + teks `#1B365D`), 3 link navigasi di tengah, tombol pill **`Login Demo`** (`bg-[#1B365D] text-white hover:bg-[#005A9C]`) di kanan.
* **Hero Grid (2 Kolom):**
  * *Kiri:* Tumpukan 3 avatar kecil + pill badge `bg-[#A0E0EF]/30 text-[#1B365D]` ("Powered by Random Forest + SMOTE"), headline tegas, deskripsi 2 baris, 2 tombol pill (**`Mulai Simulasi`** solid `#005A9C` & **`Pelajari Arsitektur`** outline `#1B365D`).
  * *Kanan:* Kartu mock simulasi deteksi fraud yang rapi di atas aksen lingkaran lembut `#A0E0EF`/35 dan `#60C1E5`/30.
* **Trust Metrics Bar:** 3 metrik besar (`Random Forest + SMOTE`, `99.9% Reliabilitas`, `< 20ms Latensi Inferensi`) dengan pemisah vertikal tipis.

### B. Halaman Login Pilih User (`/login`)
* Kartu terpusat di atas latar `#F8FAFC` dengan judul *"Pilih Persona Nasabah untuk Simulasi"*.
* Grid `2x2` untuk 4 kartu persona. Setiap kartu menampilkan:
  * Avatar bulat (`w-16 h-16 rounded-full border-2 border-[#60C1E5]`).
  * Nama lengkap, peran (*Mahasiswa*, *UMKM*, *Eksekutif*, *Freelancer*), Saldo Aktif, dan Rata-rata Transaksi.
  * State terpilih: `border-2 border-[#005A9C] bg-[#A0E0EF]/15 shadow-sm`.
* Tombol penuh di bawah: **`Masuk ke Dashboard sebagai [Nama]`** (`bg-[#1B365D] hover:bg-[#005A9C]`).

### C. Halaman Dashboard (`/dashboard`) — Gaya 3 Kolom *Riskora* (Light Mode)
* **Top Bar:** Tinggi `64px`, latar putih, border bawah `#E2E8F0`. Menampilkan logo, indikator koneksi API (`Engine: Random Forest + SMOTE`), dan tombol **`Ganti Akun / Keluar`**.
* **Grid Utama (`grid-cols-1 lg:grid-cols-12 gap-6 p-6`):**
  1. **Kolom Kiri (`lg:col-span-3`) — Kartu Profil Nasabah (`UserProfilePanel`):**
     * Header aksen lembut `bg-[#A0E0EF]/20`, avatar besar (`w-24 h-24 rounded-2xl border-2 border-[#60C1E5]`), nama lengkap, badge ID Nasabah (`#1B365D`).
     * Metadata nasabah bergaya *key-value* dengan ikon `lucide-react` (Saldo Aktif, Rata-rata Transaksi, Nomor Kartu, Domisili, Status Perlindungan).
  2. **Kolom Tengah (`lg:col-span-5`) — Simulasi & Riwayat:**
     * *Kartu Atas (`TransactionForm`):* Input Nominal (`IDR`), Kategori Merchant, Jam Transaksi, serta **3 Tombol Preset Cepat** (*Normal*, *Anomali / OTP*, *Fraud: Card Testing*), diakhiri tombol penuh **`Proses & Analisis Transaksi`** (`bg-[#005A9C]`).
     * *Kartu Bawah (`TransactionList`):* Daftar riwayat transaksi milik user aktif. Baris yang aktif memiliki highlight `bg-[#A0E0EF]/20 border-[#60C1E5]`.
  3. **Kolom Kanan (`lg:col-span-4`) — Panel Penjelasan AI (`FraudInspector`):**
     * Menampilkan *empty state* sebelum transaksi pertama dianalisis.
     * Setelah transaksi dipilih/diproses, tampilkan 4 blok berurutan:
       1. **Banner Status Keputusan** (Hijau / Kuning / Merah) + persentase skor risiko (`font-mono`).
       2. **Kotak Praproses ML (`RobustScaler`):** Menunjukkan konversi `Amount IDR` $\rightarrow$ `EUR` $\rightarrow$ `Scaled` dan sinyal PCA kunci (`V14`, `V17`, `V10`).
       3. **Daftar Alasan (*Kenapa Fraud / Aman?*):** 3 kartu alasan dengan *progress bar* kontribusi.
       4. **Kotak Rekomendasi Bisnis:** Latar `#1B365D` dengan teks putih dan aksen ikon `#60C1E5`.