import json
import math
from pathlib import Path
from typing import Any

import joblib
import pandas as pd

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "models" / "fraud_pipeline.joblib"
SAMPLE_DATA_PATH = BASE_DIR / "data" / "sample_test_transactions.json"

DEFAULT_FEATURE_NAMES: list[str] = ["Time", *[f"V{i}" for i in range(1, 29)], "Amount"]
IDR_TO_EUR_RATE = 16000.0


class FraudPredictor:
    """
    [EN] Real-time fraud detection inference engine using Random Forest + RobustScaler artifact.
    [ID] Mesin inferensi deteksi penipuan transaksi real-time menggunakan artefak Random Forest + RobustScaler.
    """

    def __init__(self) -> None:
        """
        [EN] Initialize predictor state, load sample test presets, and load the .joblib model artifact.
        [ID] Menginisialisasi state prediktor, memuat preset sampel uji, dan memuat artefak model .joblib.
        """
        self.model_loaded: bool = False
        self.scaler: Any = None
        self.model: Any = None
        self.feature_names: list[str] = list(DEFAULT_FEATURE_NAMES)
        self.samples: dict[str, dict[str, Any]] = {}

        self._load_samples()
        self._load_model()

    def _load_samples(self) -> None:
        """
        [EN] Load baseline 30-feature vectors (normal, anomaly, fraud) from sample_test_transactions.json.
        [ID] Memuat basis vektor 30 fitur (normal, anomaly, fraud) dari sample_test_transactions.json.
        """
        if SAMPLE_DATA_PATH.exists():
            with SAMPLE_DATA_PATH.open("r", encoding="utf-8") as f:
                self.samples = json.load(f)

    def _load_model(self) -> None:
        """
        [EN] Load fraud_pipeline.joblib as a dictionary containing 'scaler', 'model', and 'feature_names'.
        [ID] Memuat fraud_pipeline.joblib sebagai dictionary berisi kunci 'scaler', 'model', dan 'feature_names'.
        """
        if not MODEL_PATH.exists():
            self.model_loaded = False
            return

        try:
            artifact = joblib.load(MODEL_PATH)
            if isinstance(artifact, dict) and {"scaler", "model", "feature_names"}.issubset(artifact.keys()):
                self.scaler = artifact["scaler"]
                self.model = artifact["model"]
                self.feature_names = list(artifact["feature_names"])
                self.model_loaded = True
            else:
                self.model_loaded = False
        except Exception:
            self.model_loaded = False

    def reload_model(self) -> bool:
        """
        [EN] Reload the .joblib artifact from disk and return whether loading succeeded.
        [ID] Memuat ulang artefak .joblib dari disk dan mengembalikan status keberhasilan pemuatan.
        """
        self._load_model()
        return self.model_loaded

    def _build_feature_vector(
        self,
        amount_idr: float,
        time_seconds: float,
        scenario_preset: str | None,
        provided_features: dict[str, float] | None,
        raw_amount_eur: float | None = None,
    ) -> tuple[dict[str, float], float]:
        """
        [EN] Assemble a complete 30-column feature vector ordered by feature_names and convert IDR to EUR.
        [ID] Menyusun vektor fitur lengkap 30 kolom sesuai urutan feature_names serta mengonversi IDR ke EUR.
        """
        preset_key = scenario_preset if scenario_preset in self.samples else "normal"
        base_features = dict(
            self.samples.get(preset_key, {}).get(
                "features",
                {name: 0.0 for name in self.feature_names},
            )
        )

        if provided_features:
            for key, val in provided_features.items():
                if key in self.feature_names:
                    base_features[key] = float(val)

        if raw_amount_eur is not None:
            amount_eur = float(raw_amount_eur)
        elif provided_features and "Amount" in provided_features and scenario_preset in self.samples:
            amount_eur = float(provided_features["Amount"])
        else:
            amount_eur = round(float(amount_idr) / IDR_TO_EUR_RATE, 4)

        base_features["Time"] = float(time_seconds)
        base_features["Amount"] = amount_eur

        ordered_vector = {name: float(base_features.get(name, 0.0)) for name in self.feature_names}
        return ordered_vector, amount_eur

    def _fallback_probability(self, features: dict[str, float], amount_eur: float) -> float:
        """
        [EN] Compute deterministic heuristic fraud probability when fraud_pipeline.joblib is not yet available.
        [ID] Menghitung probabilitas penipuan heuristik deterministik saat file fraud_pipeline.joblib belum tersedia.
        """
        v14 = abs(min(0.0, features.get("V14", 0.0)))
        v17 = abs(min(0.0, features.get("V17", 0.0)))
        v10 = abs(min(0.0, features.get("V10", 0.0)))
        v12 = abs(min(0.0, features.get("V12", 0.0)))
        v4 = max(0.0, features.get("V4", 0.0))

        micro_bonus = 1.1 if amount_eur <= 0.5 and (v14 > 3.0 or v17 > 3.0) else 0.0
        score = -4.2 + 0.42 * v14 + 0.38 * v17 + 0.28 * v10 + 0.22 * v12 + 0.35 * v4 + micro_bonus
        prob = 1.0 / (1.0 + math.exp(-score))
        return round(min(max(prob, 0.01), 0.99), 4)

    def _classify_decision(self, probability: float) -> tuple[str, bool, str]:
        """
        [EN] Map fraud probability to 3 business decisions: APPROVED (<0.30), OTP_CHALLENGE (0.30-0.75), BLOCKED_FRAUD (>0.75).
        [ID] Memetakan probabilitas fraud ke 3 keputusan bisnis: APPROVED (<0.30), OTP_CHALLENGE (0.30-0.75), BLOCKED_FRAUD (>0.75).
        """
        if probability < 0.30:
            return (
                "APPROVED",
                False,
                "Transaksi diproses instan karena pola fitur dan nominal sesuai dengan profil normal nasabah.",
            )
        if probability <= 0.75:
            return (
                "OTP_CHALLENGE",
                False,
                "Tahan transaksi sementara dan kirim tantangan verifikasi OTP/biometrik ke perangkat terdaftar nasabah.",
            )
        return (
            "BLOCKED_FRAUD",
            True,
            "Blokir transaksi otomatis, bekukan kartu sementara, dan kirim notifikasi konfirmasi darurat ke nasabah.",
        )

    def _build_reasons(
        self,
        features: dict[str, float],
        amount_idr: float,
        amount_eur: float,
        decision: str,
    ) -> list[dict[str, Any]]:
        """
        [EN] Generate 3 human-readable Indonesian explanation cards based on PCA feature deviations and amount.
        [ID] Menyusun 3 kartu alasan penjelasan dalam Bahasa Indonesia berdasarkan deviasi fitur PCA dan nominal transaksi.
        """
        v14 = features.get("V14", 0.0)
        v17 = features.get("V17", 0.0)
        v10 = features.get("V10", 0.0)
        v12 = features.get("V12", 0.0)
        v4 = features.get("V4", 0.0)

        if decision == "APPROVED":
            return [
                {
                    "title": "Sinyal PCA Dalam Batas Normal (V14 & V17)",
                    "detail": f"Nilai V14 ({v14:.2f}) dan V17 ({v17:.2f}) berada dekat pusat distribusi transaksi sah.",
                    "impact_score": 0.48,
                },
                {
                    "title": "Stabilitas Vektor Perilaku (V10 & V12)",
                    "detail": f"Sinyal V10 ({v10:.2f}) dan V12 ({v12:.2f}) tidak menunjukkan pola anomali kartu.",
                    "impact_score": 0.32,
                },
                {
                    "title": "Nominal Transaksi Wajar",
                    "detail": f"Nominal Rp {amount_idr:,.0f} (€{amount_eur:.2f}) selaras dengan kebiasaan belanja normal.",
                    "impact_score": 0.20,
                },
            ]

        if decision == "OTP_CHALLENGE":
            return [
                {
                    "title": "Deviasi Sedang Sinyal PCA (V14 & V4)",
                    "detail": f"Nilai V14 ({v14:.2f}) dan V4 ({v4:+.2f}) mulai menyimpang dari baseline transaksi harian.",
                    "impact_score": 0.44,
                },
                {
                    "title": "Pergeseran Pola Otorisasi (V10 & V12)",
                    "detail": f"Sinyal V10 ({v10:.2f}) dan V12 ({v12:.2f}) memicu kewaspadaan menengah pada model.",
                    "impact_score": 0.34,
                },
                {
                    "title": "Verifikasi Tambahan Diperlukan",
                    "detail": f"Nominal Rp {amount_idr:,.0f} (€{amount_eur:.2f}) perlu dikonfirmasi pemilik akun melalui OTP.",
                    "impact_score": 0.22,
                },
            ]

        micro_note = (
            f"Kombinasi nominal mikro (Rp {amount_idr:,.0f} / €{amount_eur:.2f}) dengan anomali V10 ({v10:.2f}) sering digunakan untuk menguji validitas kartu curian."
            if amount_eur <= 1.0
            else f"Anomali V10 ({v10:.2f}) pada nominal Rp {amount_idr:,.0f} (€{amount_eur:.2f}) mengindikasikan penyalahgunaan kartu."
        )
        return [
            {
                "title": "Deviasi Ekstrem Sinyal PCA (V17 & V14)",
                "detail": f"Nilai V17 ({v17:.2f}) dan V14 ({v14:.2f}) menyimpang sangat jauh dari pola transaksi sah.",
                "impact_score": 0.46,
            },
            {
                "title": "Indikasi Pola Card Testing",
                "detail": micro_note,
                "impact_score": 0.34,
            },
            {
                "title": "Anomali Struktur Transaksi (V12 & V4)",
                "detail": f"Sinyal V12 ({v12:.2f}) dan V4 ({v4:+.2f}) memperkuat klasifikasi risiko tinggi oleh model Random Forest.",
                "impact_score": 0.20,
            },
        ]

    def predict(
        self,
        amount_idr: float,
        time_seconds: float,
        scenario_preset: str | None = None,
        features: dict[str, float] | None = None,
        raw_amount_eur: float | None = None,
    ) -> dict[str, Any]:
        """
        [EN] Run preprocessing (RobustScaler on ['Time', 'Amount'] only) and predict fraud probability & reasons.
        [ID] Menjalankan praproses (RobustScaler khusus ['Time', 'Amount']) lalu memprediksi probabilitas fraud & alasannya.
        """
        vector, amount_eur = self._build_feature_vector(
            amount_idr=amount_idr,
            time_seconds=time_seconds,
            scenario_preset=scenario_preset,
            provided_features=features,
            raw_amount_eur=raw_amount_eur,
        )

        df = pd.DataFrame([vector], columns=self.feature_names)

        if self.model_loaded and self.scaler is not None and self.model is not None:
            # [EN] Apply RobustScaler ONLY to ['Time', 'Amount'] per artifact contract.
            # [ID] Terapkan RobustScaler HANYA pada ['Time', 'Amount'] sesuai kontrak artefak.
            df[["Time", "Amount"]] = self.scaler.transform(df[["Time", "Amount"]])
            scaled_time = round(float(df["Time"].iloc[0]), 4)
            scaled_amount = round(float(df["Amount"].iloc[0]), 4)
            fraud_probability = round(float(self.model.predict_proba(df)[0][1]), 4)
        else:
            # [EN] RobustScaler median/IQR approximation when model artifact is not loaded yet.
            # [ID] Aproksimasi median/IQR RobustScaler saat artefak model belum dimuat.
            scaled_time = round((vector["Time"] - 84692.0) / 85199.0, 4)
            scaled_amount = round((amount_eur - 22.0) / 71.5, 4)
            fraud_probability = self._fallback_probability(vector, amount_eur)

        decision, is_fraud, business_action = self._classify_decision(fraud_probability)
        reasons = self._build_reasons(vector, amount_idr, amount_eur, decision)
        key_pca_signals = (
            f"V14 ({vector.get('V14', 0.0):.2f}), "
            f"V17 ({vector.get('V17', 0.0):.2f}), "
            f"V10 ({vector.get('V10', 0.0):.2f})"
        )

        return {
            "is_fraud": is_fraud,
            "fraud_probability": fraud_probability,
            "decision": decision,
            "preprocessing": {
                "amount_idr": amount_idr,
                "amount_eur": round(amount_eur, 4),
                "scaled_amount": scaled_amount,
                "scaled_time": scaled_time,
                "key_pca_signals": key_pca_signals,
            },
            "reasons": reasons,
            "business_action": business_action,
        }
