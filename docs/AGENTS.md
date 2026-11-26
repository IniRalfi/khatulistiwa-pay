# AGENTS.md — Aturan Sistem AI Coding Agent (KhatulistiwaPay Fraud Shield)

Dokumen ini adalah instruksi wajib bagi AI Coding Agent (Cursor, Windsurf, Cline, Claude Code) saat mengembangkan repositori **KhatulistiwaPay Fraud Shield**.

---

## 1. Mandatory Tooling: Graphify Workflow

Sebelum melakukan perubahan arsitektur, membuat halaman/komponen baru, atau menghubungkan endpoint API, Agent **WAJIB** menggunakan tools **Graphify**:
1. **Pemetaan Awal:** Pindai direktori `backend/` dan `frontend/src/` menggunakan Graphify untuk memetakan *dependency graph* antar-halaman (`/`, `/login`, `/dashboard`), *UserContext*, dan layanan API.
2. **Analisis Dampak:** Sebelum mengubah tipe di `frontend/src/types/fraud.ts` atau model Pydantic di `backend/main.py`, cek ketergantungan via Graphify agar kontrak data tidak putus.
3. **Verifikasi Akhir:** Perbarui graf Graphify setelah integrasi selesai untuk memastikan tidak ada *circular dependency* atau komponen yatim (*orphan components*).

---

## 2. Tech Stack & Aturan Ketat (Strict Constraints)

### Backend (`/backend`)
* **Framework:** Python 3.11+, FastAPI, Uvicorn, Pydantic v2, Scikit-Learn, Joblib, Pandas, NumPy.
* **Pemuatan Artefak Naomy (`fraud_pipeline.joblib`):**
  * File `.joblib` berupa **dictionary** dengan kunci `['scaler', 'model', 'feature_names']`.
  * `scaler` (`RobustScaler`) **hanya** diterapkan pada 2 kolom: `df[['Time', 'Amount']]`. Jangan pernah menerapkan `scaler.transform()` ke seluruh 30 kolom!
  * Pastikan urutan 30 kolom DataFrame selalu mengikuti `artifact['feature_names']` (`['Time', 'V1', ..., 'V28', 'Amount']`) sebelum memanggil `model.predict_proba(df)`.
* **Data Sampel Uji (`backend/data/sample_test_transactions.json`):**
  * Gunakan 3 baris data uji asli dari Naomy untuk mengisi vektor 30 fitur secara presisi saat preset `normal`, `anomaly`, atau `fraud` dipilih.
* **Fallback Mode:** Jika `backend/models/fraud_pipeline.joblib` belum ditaruh di folder `models/`, `predictor.py` wajib memiliki *fallback heuristic* agar UI tetap dapat diuji tanpa crash.

### Frontend (`/frontend`)
* **Runtime & Package Manager:** **Bun** (`bun install`, `bun add`, `bun run dev`, `bun run build`). **DILARANG** menggunakan `npm` atau `yarn`.
* **Framework:** Next.js (App Router), TypeScript (Strict Mode), Tailwind CSS, `lucide-react`.
* **Warna & Gaya:** Patuhi `DESIGN.md` (`#1B365D`, `#005A9C`, `#60C1E5`, `#A0E0EF`). Pertahankan tema *Light Mode*.
* **Avatar Demo:** Gunakan URL avatar deterministik (misal DiceBear `https://api.dicebear.com/9.x/avataaars/svg?seed=...`) atau SVG lokal agar gambar profil tidak pernah rusak.
* **Bahasa UI:** Seluruh label, tombol, dan teks penjelasan alasan risiko menggunakan Bahasa Indonesia yang jelas dan profesional.

---

## 3. Struktur Direktori Monorepo

```text
khatulistiwapay-fraud-shield/
├── PRD.md
├── DESIGN.md
├── AGENTS.md
├── TASKS.md
├── notebooks/
│   └── uas_ml.py                         # Skrip training Google Colab (Naomy)
├── backend/
│   ├── main.py                           # FastAPI server, CORS, /api/health, /api/predict-fraud
│   ├── predictor.py                      # Loader dict .joblib, konversi IDR->EUR, & generator alasan
│   ├── requirements.txt
│   ├── data/
│   │   └── sample_test_transactions.json # 3 sampel uji asli (Normal, Anomaly, Fraud)
│   └── models/
│       └── fraud_pipeline.joblib         # Artefak dict {'scaler', 'model', 'feature_names'}
└── frontend/
    └── src/
        ├── app/
        │   ├── layout.tsx
        │   ├── page.tsx                  # Landing Page (gaya SwiftBook)
        │   ├── login/page.tsx            # Halaman Pilih Persona User Demo
        │   └── dashboard/page.tsx        # Dashboard 3 Kolom (gaya Riskora Light)
        ├── components/
        │   ├── landing/
        │   │   ├── LandingNavbar.tsx
        │   │   └── HeroSection.tsx
        │   └── dashboard/
        │       ├── DashboardHeader.tsx
        │       ├── UserProfilePanel.tsx  # Panel Kiri (Avatar & Data Nasabah)
        │       ├── TransactionForm.tsx   # Panel Tengah Atas (Simulasi + 3 Preset)
        │       ├── TransactionList.tsx   # Panel Tengah Bawah (Riwayat Transaksi)
        │       └── FraudInspector.tsx    # Panel Kanan (Penjelasan Fraud & Alasan)
        ├── data/
        │   └── demoUsers.ts              # 4 Persona Nasabah + Metadata Preset
        ├── context/
        │   └── UserContext.tsx           # State user aktif (persist localStorage)
        └── types/
            └── fraud.ts                  # Definisi tipe TypeScript
```

---

## 4. Perintah Verifikasi Lokal

* **Backend:** `cd backend && uvicorn main:app --reload --port 8000`
* **Frontend:** `cd frontend && bun run dev`
* **Build Check:** `cd frontend && bun run build`