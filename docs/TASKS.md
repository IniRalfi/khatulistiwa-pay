# TASKS.md — Rencana Eksekusi KhatulistiwaPay Fraud Shield

Checklist pengerjaan bertahap untuk AI Coding Agent dan tim Kelompok 7.

> **Pengingat Agent:** Jalankan pemetaan **Graphify** sebelum memulai Fase 2, Fase 3, dan Fase 4 sesuai panduan di `AGENTS.md`.

---

## Fase 1: Inisialisasi Proyek & Penempatan Artefak ML
* [ ] **Task 1.1 — Struktur Folder:** Buat folder `notebooks/`, `backend/data/`, `backend/models/`, dan inisialisasi proyek Next.js (App Router, TypeScript, Tailwind) di `frontend/` menggunakan `bun create next-app`.
* [ ] **Task 1.2 — Penempatan File Naomy:** Letakkan `sample_test_transactions.json` di `backend/data/` dan `fraud_pipeline.joblib` di `backend/models/` (jika sudah diunduh dari Colab).
* [ ] **Task 1.3 — Dependensi:**
  * Frontend: `bun add lucide-react`, lalu buat `frontend/.env.local` berisi `NEXT_PUBLIC_API_URL=http://localhost:8000`.
  * Backend: Buat `backend/requirements.txt` berisi `fastapi`, `uvicorn[standard]`, `scikit-learn`, `joblib`, `pandas`, `numpy`, `pydantic`.

---

## Fase 2: Backend FastAPI & Mesin Inferensi (`/backend`)
*Jalankan Graphify untuk memetakan modul backend.*

* [ ] **Task 2.1 — Modul Prediktor (`backend/predictor.py`):**
  * Muat `backend/models/fraud_pipeline.joblib` sebagai dictionary (`scaler`, `model`, `feature_names`).
  * Muat 3 baris preset dari `backend/data/sample_test_transactions.json` sebagai basis vektor 30 fitur.
  * Implementasikan konversi `amount_idr / 16000.0` (untuk input manual), lalu transformasi **hanya** kolom `['Time', 'Amount']` menggunakan `scaler.transform(...)`.
  * Hitung probabilitas `model.predict_proba(df)[0][1]`, petakan ke `APPROVED` ($< 0.30$), `OTP_CHALLENGE` ($0.30 - 0.75$), atau `BLOCKED_FRAUD` ($> 0.75$).
  * Susun 3 alasan penjelasan dinamis (*reasons*) dalam Bahasa Indonesia berdasarkan nilai deviasi `V14`, `V17`, `V10`, `V12`, `V4`, dan `Amount`.
  * Sediakan *fallback heuristic* jika file `.joblib` belum tersedia.
* [ ] **Task 2.2 — API Server (`backend/main.py`):**
  * Konfigurasi `CORSMiddleware`.
  * Buat endpoint `GET /api/health` dan `POST /api/predict-fraud` lengkap dengan `latency_ms`.
  * Verifikasi respons untuk ke-3 skenario preset melalui Swagger UI (`http://localhost:8000/docs`).

---

## Fase 3: Frontend — Landing Page & Login Pilih User (`/frontend`)
*Jalankan Graphify untuk memetakan halaman dan context.*

* [ ] **Task 3.1 — Tipe & Data Persona:** Buat `src/types/fraud.ts`, `src/data/demoUsers.ts` (4 profil nasabah + avatar deterministik), dan `src/context/UserContext.tsx`.
* [ ] **Task 3.2 — Halaman Landing (`src/app/page.tsx`):** Bangun landing page bersih gaya *SwiftBook* dengan palet `#1B365D`, `#005A9C`, `#60C1E5`, `#A0E0EF`, tombol CTA menuju `/login`, dan baris metrik kepercayaan.
* [ ] **Task 3.3 — Halaman Login Persona (`src/app/login/page.tsx`):** Bangun grid 2x2 pemilihan 4 nasabah demo dengan tampilan avatar, saldo, rata-rata transaksi, dan navigasi ke `/dashboard`.

---

## Fase 4: Frontend — Dashboard 3 Kolom & Fraud Inspector
*Jalankan Graphify untuk memverifikasi alur state dan integrasi API.*

* [ ] **Task 4.1 — Panel Kiri (`UserProfilePanel.tsx`):** Tampilkan avatar besar, identitas nasabah, saldo aktif, rata-rata transaksi, nomor kartu tersamarkan, domisili, dan tombol ganti akun.
* [ ] **Task 4.2 — Panel Tengah (`TransactionForm.tsx` & `TransactionList.tsx`):** Bangun form simulasi transaksi, 3 tombol Preset Skenario (*Transaksi Normal*, *Pola Anomali / OTP*, *Potensi Fraud: Card Testing*), serta daftar riwayat transaksi yang bisa diklik.
* [ ] **Task 4.3 — Panel Kanan (`FraudInspector.tsx`):** Bangun panel penjelasan AI secara *real-time* (status keputusan + probabilitas, kotak praproses `RobustScaler`, 3 kartu alasan risiko, dan kotak rekomendasi bisnis berlatar `#1B365D`).
* [ ] **Task 4.4 — Integrasi & Build Check:** Hubungkan `dashboard/page.tsx` ke FastAPI, tangani *loading/error state*, lalu pastikan `bun run build` berhasil tanpa error.

---

## Fase 5: Pengujian End-to-End & Deployment VPS
* [ ] **Task 5.1 — Uji Model Produksi:** Pastikan `GET /api/health` mengembalikan `"model_loaded": true` dan ketiga preset menghasilkan probabilitas sesuai data uji (`~0%`, `~62%`, `~99%`).
* [ ] **Task 5.2 — Deployment VPS:** Jalankan FastAPI (port `8000`) dan Next.js Bun (port `3000`) dengan PM2 di belakang Nginx *reverse proxy*.