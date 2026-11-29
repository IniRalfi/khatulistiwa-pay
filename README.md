# KhatulistiwaPay Fraud Shield

Purwarupa platform pembayaran digital dengan sistem deteksi transaksi penipuan (*Fraud Detection*) secara *real-time* berbasis **Random Forest + SMOTE + RobustScaler**, dilengkapi lapisan pengecekan kebiasaan nasabah serta penyimpanan profil di **SQLite**.

---

## Arsitektur & Tech Stack

| Lapisan | Teknologi |
| :--- | :--- |
| **Frontend** | Next.js (App Router), TypeScript, Tailwind CSS, `lucide-react`, **Bun** |
| **Backend** | Python 3.11+, FastAPI, Uvicorn, Pydantic v2, **SQLite** |
| **Machine Learning** | Scikit-Learn (`RandomForestClassifier` + `RobustScaler`), Joblib, Pandas, NumPy |

---

## Prasyarat

Pastikan perangkat sudah terpasang:
1. **Bun** (`v1.1+`) — untuk menjalankan frontend & script root (`https://bun.sh`)
2. **Python** (`3.11+`) & `venv` — untuk menjalankan server FastAPI & inferensi model ML

---

## 1. Instalasi Awal (Dari Nol)

### A. Setup Backend (`/backend`)
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cd ..
```

### B. Setup Frontend (`/frontend`)
```bash
cd frontend
bun install
cd ..
```

Buat file `frontend/.env.local` dengan isi:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

---

## 2. Mengambil & Menempatkan Model dari Google Colab

Setelah proses *training* selesai di Google Colab (dataset Credit Card Fraud + SMOTE + `RandomForestClassifier`), ekspor dua file berikut dan letakkan tepat di folder **`backend/models/`**:

1. **`backend/models/fraud_pipeline.joblib`**
   - Berupa Python `dict` dengan 3 kunci wajib:
     ```python
     {
         "scaler": robust_scaler,      # RobustScaler yang di-fit HANYA pada ['Time', 'Amount']
         "model": rf_model,            # RandomForestClassifier (100 trees)
         "feature_names": feature_cols # Urutan 30 kolom: ['Time', 'V1', ..., 'V28', 'Amount']
     }
     ```
2. **`backend/models/sample_test_transactions.json`**
   - Berupa array JSON berisi **3 objek transaksi uji** dari *test split* Colab:
     - Indeks `0`: Sampel transaksi **Normal** (`APPROVED`)
     - Indeks `1`: Sampel transaksi **Anomali Sedang** (`OTP_CHALLENGE`)
     - Indeks `2`: Sampel transaksi **Fraud / Card Testing** (`BLOCKED_FRAUD`)

> **Catatan:** Jika `fraud_pipeline.joblib` belum diletakkan di `backend/models/`, backend tetap bisa berjalan menggunakan **Mode Heuristik Fallback** agar UI tetap dapat diuji tanpa crash.

---

## 3. Menjalankan Aplikasi

### Cara Cepat (1 Perintah dari Root)
```bash
bun dev
```
Perintah ini otomatis menjalankan:
- **Backend FastAPI** di `http://localhost:8000` (Swagger Docs: `http://localhost:8000/docs`)
- **Frontend Next.js** di `http://localhost:3000`

### Atau Jalankan Terpisah
- **Backend:** `bun run dev:backend`
- **Frontend:** `bun run dev:frontend`
- **Build Check:** `bun run build`

---

## 4. Cara Membedakan Sudah Terhubung ke Model `.joblib` atau Belum

Aplikasi menyediakan **3 indikator langsung** agar mudah memverifikasi apakah model produksi (`fraud_pipeline.joblib`) sudah aktif:

1. **Badge Status di Header Dashboard (`/dashboard`):**
   - **Hijau (`Model ML Terhubung (Produksi)`)** $\rightarrow$ `backend/models/fraud_pipeline.joblib` berhasil dimuat dan dipakai untuk inferensi.
   - **Kuning (`Mode Heuristik (.joblib Belum Terpasang)`)** $\rightarrow$ file `.joblib` belum ada atau gagal dimuat; backend memakai rumus heuristik cadangan.
   - **Merah (`API Backend Offline`)** $\rightarrow$ server FastAPI belum berjalan di port `8000`.
2. **Badge di Panel `Fraud Inspector`:**
   - Setiap hasil analisis menampilkan label **`Model .joblib Aktif`** (hijau) atau **`Fallback Heuristik`** (kuning) beserta rincian **Skor Murni Model ML** vs **Penyesuaian Profil**.
3. **Endpoint `GET /api/health`:**
   - Jika terhubung ke model asli: `"model_loaded": true` dan `"mode": "production"`.
   - Jika belum terhubung: `"model_loaded": false` dan `"mode": "fallback_heuristic"`.

---

## 5. Fitur Utama Aplikasi

- **Landing Page (`/`):** Penjelasan produk, arsitektur AI, dan 3 tingkat keputusan bisnis (`APPROVED` $< 0.30$, `OTP_CHALLENGE` $0.30–0.75$, `BLOCKED_FRAUD` $> 0.75$).
- **Login Persona & Buat Nasabah Kustom (`/login`):**
  - Tersedia 4 persona demo bawaan (`Andi Pratama`, `Siti Rahma`, `Budi Santoso`, `Rina Kusuma`).
  - Tersedia kartu **`Buat Nasabah Sendiri`** dengan pengisian nilai acak otomatis (`Acak Nilai`) yang disimpan permanen ke **SQLite** (`backend/data/khatulistiwapay.db`).
- **Dashboard 3 Kolom (`/dashboard`):**
  - **Panel Kiri:** Profil nasabah aktif (saldo, rata-rata transaksi, jam aktif biasa, nomor kartu tersamarkan, domisili).
  - **Panel Tengah:** Simulasi transaksi dengan 3 preset skenario uji + Mode Input Manual, serta riwayat transaksi yang dapat diklik.
  - **Panel Kanan (*Fraud Inspector*):** Keputusan AI, skor murni ML vs penyesuaian profil, ringkasan `RobustScaler`, 3 alasan berbahasa sederhana, dan rekomendasi tindakan bisnis.

---

## Struktur Direktori

```text
khatulistiwa-pay/
├── package.json                          # Script root (bun dev untuk backend + frontend)
├── README.md                             # Panduan instalasi & penggunaan
├── docs/                                 # PRD, DESIGN, AGENTS, TASKS
├── backend/
│   ├── main.py                           # FastAPI server & endpoint API
│   ├── predictor.py                      # Loader .joblib, RobustScaler, & profil nasabah
│   ├── database.py                       # Koneksi & inisialisasi SQLite users
│   ├── requirements.txt
│   ├── data/
│   │   ├── sample_test_transactions.json # Sampel cadangan
│   │   └── khatulistiwapay.db            # Database SQLite (dibuat otomatis saat runtime)
│   └── models/
│       ├── fraud_pipeline.joblib         # Artefak model dari Google Colab
│       └── sample_test_transactions.json # 3 sampel uji asli dari Colab
└── frontend/
    ├── .env.local
    └── src/
        ├── app/                          # Halaman /, /login, /dashboard
        ├── components/                   # Komponen Landing & Dashboard
        ├── context/UserContext.tsx       # State sesi & sinkronisasi SQLite
        ├── data/demoUsers.ts             # Data persona & generator preset
        └── types/fraud.ts                # Definisi tipe TypeScript
```
