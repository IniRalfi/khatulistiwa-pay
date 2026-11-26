# PRD.md — KhatulistiwaPay Fraud Shield

**Nama Proyek:** KhatulistiwaPay Fraud Shield — Sistem Deteksi Transaksi Penipuan Real-Time  
**Mata Kuliah:** Machine Learning (SI-5203) – Kelompok 7  
**Tech Stack:** Next.js (App Router, TypeScript, Tailwind CSS, Bun) + FastAPI (Python 3.11+, Scikit-Learn, Imbalanced-Learn, Joblib)  
**Model ML Aktif:** `RandomForestClassifier` (100 trees) + `SMOTE` + `RobustScaler`

---

## 1. Ringkasan Produk & Nilai Bisnis

**KhatulistiwaPay Fraud Shield** adalah purwarupa platform pembayaran digital yang dilengkapi mesin deteksi penipuan (*Fraud Detection*) berbasis *Machine Learning* secara *real-time*. Sistem dirancang untuk menangani *imbalanced data* (transaksi penipuan $< 1\%$) dengan memaksimalkan **Recall** agar transaksi berbahaya tidak lolos, lalu menerjemahkan probabilitas model ke dalam **3 tingkat keputusan bisnis otomatis**:

1. **Low Risk ($P_{\text{fraud}} < 0.30$) $\rightarrow$ `APPROVED`:** Transaksi diproses instan tanpa hambatan.
2. **Medium Risk ($0.30 \le P_{\text{fraud}} \le 0.75$) $\rightarrow$ `OTP_CHALLENGE`:** Transaksi ditahan sementara; sistem meminta verifikasi OTP / biometrik.
3. **High Risk ($P_{\text{fraud}} > 0.75$) $\rightarrow$ `BLOCKED_FRAUD`:** Transaksi diblokir otomatis, kartu dibekukan sementara, dan peringatan keamanan dikirim ke nasabah/admin.

---

## 2. Alur Pengguna (User Flow)

Aplikasi terdiri dari **3 halaman utama**:

### 2.1 Halaman Landing (`/`)
* Mengadopsi tata letak bersih dan modern (terinspirasi dari referensi *SwiftBook*):
  * **Navbar:** Logo **KhatulistiwaPay**, navigasi (*Fitur*, *Cara Kerja AI*, *Arsitektur*), dan tombol pill **`Login Demo`**.
  * **Hero Section:** Badge kepercayaan (tumpukan avatar + label *"Dilindungi Random Forest + SMOTE"*), judul besar, subjudul ringkas, 2 tombol CTA (**`Mulai Simulasi`** $\rightarrow$ `/login` dan **`Pelajari Cara Kerja`**), serta kartu visual finansial di sisi kanan.
  * **Trust Metrics Bar:** 3 angka kunci (*High Recall Fraud Detection*, *99.9% Uptime*, *< 20ms Latency*).

### 2.2 Halaman Login & Pemilihan User Demo (`/login`)
* Tanpa password agar praktis saat *live demo*. Menampilkan **4 Profil Pengguna Demo (Persona)** dengan avatar unik (DiceBear/SVG) dan karakter transaksi berbeda:
  1. **Andi Pratama** (`USR-001`) — *Mahasiswa / Reguler* | Saldo: Rp 3.500.000 | Rata-rata Transaksi: Rp 75.000 | Domisili: Pontianak.
  2. **Siti Rahma** (`USR-002`) — *Pemilik UMKM* | Saldo: Rp 48.500.000 | Rata-rata Transaksi: Rp 2.500.000 | Domisili: Jakarta Selatan.
  3. **Budi Santoso** (`USR-003`) — *Eksekutif Prioritas* | Saldo: Rp 145.000.000 | Rata-rata Transaksi: Rp 8.000.000 | Domisili: Surabaya.
  4. **Rina Kusuma** (`USR-004`) — *Freelancer / Akun Baru* | Saldo: Rp 6.200.000 | Rata-rata Transaksi: Rp 250.000 | Domisili: Bandung.
* Klik kartu persona lalu klik **`Masuk sebagai [Nama]`** untuk masuk ke `/dashboard` (sesi disimpan di `localStorage` via React Context).

### 2.3 Halaman Dashboard Utama (`/dashboard`)
* Mengadopsi tata letak **3 Kolom Bento** (terinspirasi struktur *Riskora* versi *Light Mode* biru-navy):
  * **Panel Kiri — Profil & Data Nasabah (`UserProfilePanel`):**
    * Avatar besar, nama lengkap, ID Nasabah, nomor kartu tersamarkan (`**** 4829`), saldo aktif, rata-rata transaksi, domisili, dan tombol **`Ganti Akun`**.
  * **Panel Tengah — Simulasi Transaksi & Riwayat (`TransactionForm` & `TransactionList`):**
    * **Form Simulasi:** Input nominal (`IDR`), kategori merchant (*Belanja Harian*, *Elektronik*, *Voucher Digital*, *Transfer*), jam transaksi, dan **3 Tombol Preset Skenario Nyata** (diambil langsung dari `sample_test_transactions.json` hasil data uji Naomy):
      * **`Transaksi Normal`** $\rightarrow$ Sampel uji 1 (`Amount` setara Rp 368.000, $P_{\text{fraud}} \approx 0.00$ $\rightarrow$ `APPROVED`).
      * **`Pola Anomali (OTP)`** $\rightarrow$ Sampel uji 2 (deviasi `V14: -2.85`, `V4: +3.05`, $P_{\text{fraud}} \approx 0.62$ $\rightarrow$ `OTP_CHALLENGE`).
      * **`Potensi Fraud (Card Testing)`** $\rightarrow$ Sampel uji 3 (pola *card testing* nominal mikro/ekstrem dengan deviasi `V14: -6.17`, `V17: -6.54`, `V10: -4.88`, $P_{\text{fraud}} \approx 0.99$ $\rightarrow$ `BLOCKED_FRAUD`).
    * **Riwayat Transaksi:** Daftar transaksi milik user aktif dengan badge status. Klik salah satu baris untuk membuka detail analisanya di Panel Kanan.
  * **Panel Kanan — Panel Penjelasan AI / Fraud Inspector (`FraudInspector`):**
    * Menampilkan secara transparan apakah transaksi **Aman**, **Perlu OTP**, atau **Fraud**:
      1. **Banner Status Keputusan & Skor Probabilitas (%)**.
      2. **Ringkasan Praproses (`RobustScaler`):** Menampilkan nilai mentah (`Amount IDR` $\rightarrow$ `EUR Scale` $\rightarrow$ `Amount_Scaled`) dan `Time_Scaled`.
      3. **Alasan Keputusan (*Kenapa Fraud / Aman?*):** 3 faktor penyebab utama berdasarkan deviasi vektor fitur (`V14`, `V17`, `V10`, `V12`, `V4`, dll.) & kontribusi fitur model *Random Forest*.
      4. **Rekomendasi Tindakan Bisnis:** Langkah mitigasi otomatis sesuai tingkat risiko.

---

## 3. Kontrak Artefak Model & REST API Backend (`/backend`)

### 3.1 Struktur Artefak `backend/models/fraud_pipeline.joblib`
File hasil ekspor Google Colab (`uas_ml.py`) berbentuk **Python `dict`** (bukan `sklearn.Pipeline`) dengan 3 kunci:
```python
artifact = joblib.load("models/fraud_pipeline.joblib")
scaler = artifact["scaler"]               # RobustScaler yang di-fit HANYA pada ['Time', 'Amount']
model = artifact["model"]                 # RandomForestClassifier(n_estimators=100)
feature_names = artifact["feature_names"] # 30 kolom: ['Time', 'V1', ..., 'V28', 'Amount']
```

### 3.2 Aturan Praproses & Konversi Mata Uang di Backend
1. Input nominal dari UI dalam Rupiah (`amount_idr`) dikonversi terlebih dahulu ke skala dataset (Euro/USD) menggunakan kurs standar `amount_scaled_input = amount_idr / 16000.0` (kecuali jika frontend mengirim langsung nilai `raw_amount_eur` dari preset sampel uji).
2. Vektor fitur lengkap 30 kolom disusun ke dalam `pandas.DataFrame` dengan urutan kolom persis sama dengan `artifact["feature_names"]`.
3. Kolom `['Time', 'Amount']` ditransformasi menggunakan `scaler.transform(df[['Time', 'Amount']])` sebelum dipanggil ke `model.predict_proba(df)[0][1]`.

### 3.3 Endpoint `GET /api/health`
```json
{
  "status": "ok",
  "model_loaded": true,
  "engine": "Random Forest + SMOTE",
  "feature_count": 30,
  "mode": "production"
}
```

### 3.4 Endpoint `POST /api/predict-fraud`
* **Request Body:**
  ```json
  {
    "user_id": "USR-001",
    "amount_idr": 160,
    "merchant_category": "Voucher Digital",
    "time_seconds": 57007.0,
    "scenario_preset": "fraud",
    "features": {
      "Time": 57007.0,
      "V1": -1.2712,
      "V14": -6.1743,
      "V17": -6.5365,
      "Amount": 0.01
    }
  }
  ```
  *(Catatan: Jika `features` tidak dikirim lengkap 30 kolom dari input manual, backend otomatis melengkapi vektor dasar dari preset yang sesuai di `backend/data/sample_test_transactions.json`, lalu menimpa `Time` dan `Amount` sesuai input pengguna).*

* **Response Body (HTTP 200):**
  ```json
  {
    "transaction_id": "TRX-984210",
    "is_fraud": true,
    "fraud_probability": 0.99,
    "decision": "BLOCKED_FRAUD",
    "preprocessing": {
      "amount_idr": 160,
      "amount_eur": 0.01,
      "scaled_amount": -0.307,
      "scaled_time": -0.325,
      "key_pca_signals": "V14 (-6.17), V17 (-6.54), V10 (-4.88)"
    },
    "reasons": [
      {
        "title": "Deviasi Ekstrem Sinyal PCA (V17 & V14)",
        "detail": "Nilai V17 (-6.54) dan V14 (-6.17) menyimpang sangat jauh dari pola transaksi sah.",
        "impact_score": 0.46
      },
      {
        "title": "Indikasi Pola Card Testing",
        "detail": "Kombinasi nominal mikro (Rp 160 / €0.01) dengan anomali V10 (-4.88) sering digunakan untuk menguji validitas kartu curian.",
        "impact_score": 0.34
      },
      {
        "title": "Anomali Struktur Transaksi (V12 & V16)",
        "detail": "Sinyal V12 (-4.69) dan V16 (-4.85) memperkuat klasifikasi risiko tinggi oleh 99 dari 100 pohon Random Forest.",
        "impact_score": 0.20
      }
    ],
    "business_action": "Blokir transaksi otomatis, bekukan kartu sementara, dan kirim notifikasi konfirmasi darurat ke nasabah.",
    "latency_ms": 14.2
  }
  ```