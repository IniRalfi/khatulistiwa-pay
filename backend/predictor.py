import io
import json
import math
from pathlib import Path
from typing import Any

import joblib
import pandas as pd

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "models" / "fraud_pipeline.joblib"
SAMPLE_DATA_PATH = BASE_DIR / "models" / "sample_test_transactions.json"
FALLBACK_SAMPLE_PATH = BASE_DIR / "data" / "sample_test_transactions.json"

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
        target_path = SAMPLE_DATA_PATH if SAMPLE_DATA_PATH.exists() else FALLBACK_SAMPLE_PATH
        if not target_path.exists():
            return

        with target_path.open("r", encoding="utf-8") as f:
            raw = json.load(f)

        if isinstance(raw, list):
            keys = ["normal", "anomaly", "fraud"]
            self.samples = {
                keys[idx]: {"features": row}
                for idx, row in enumerate(raw)
                if idx < len(keys) and isinstance(row, dict)
            }
        elif isinstance(raw, dict):
            self.samples = raw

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
                "Transaksi aman dan langsung diproses tanpa perlu konfirmasi tambahan.",
            )
        if probability <= 0.75:
            return (
                "OTP_CHALLENGE",
                False,
                "Transaksi ditahan sementara. Kirim kode OTP ke nomor HP nasabah untuk memastikan pemilik akun yang bertransaksi.",
            )
        return (
            "BLOCKED_FRAUD",
            True,
            "Transaksi langsung diblokir, kartu dibekukan sementara, dan sistem mengirim peringatan darurat ke nasabah.",
        )

    def _evaluate_user_behavior(
        self,
        amount_idr: float,
        time_seconds: float,
        user_profile: dict[str, Any] | None,
    ) -> dict[str, Any]:
        """
        [EN] Compare transaction hour and amount against the customer's personal baseline.
        [ID] Membandingkan jam dan nominal transaksi terhadap kebiasaan pribadi nasabah.
        """
        hour = int((time_seconds % 86400) // 3600)
        if not user_profile:
            return {
                "hour": hour,
                "is_outside_hours": False,
                "amount_ratio": 1.0,
                "exceeds_balance": False,
                "boost": 0.0,
                "active_range": "",
                "user_name": "Nasabah",
            }

        start_h = int(user_profile.get("active_start_hour", 8))
        end_h = int(user_profile.get("active_end_hour", 22))
        if start_h <= end_h:
            is_active = start_h <= hour <= end_h
        else:
            # [EN] Supports overnight active windows such as 22:00 - 05:00.
            # [ID] Mendukung rentang jam aktif lintas tengah malam seperti 22:00 - 05:00.
            is_active = hour >= start_h or hour <= end_h

        is_outside_hours = not is_active
        avg_tx = max(float(user_profile.get("avg_transaction_idr", 1.0)), 1.0)
        balance = float(user_profile.get("balance_idr", 0.0))
        amount_ratio = amount_idr / avg_tx
        exceeds_balance = amount_idr > balance

        boost = 0.0
        if is_outside_hours:
            boost += 0.35
        if exceeds_balance:
            boost += 0.45
        elif amount_ratio >= 10.0 and balance > 0 and (amount_idr / balance) >= 0.8:
            boost += 0.55
        elif amount_ratio >= 5.0:
            boost += 0.38
        elif amount_ratio >= 2.5:
            boost += 0.15

        return {
            "hour": hour,
            "is_outside_hours": is_outside_hours,
            "amount_ratio": round(amount_ratio, 2),
            "exceeds_balance": exceeds_balance,
            "boost": round(boost, 4),
            "active_range": f"{start_h:02d}:00–{end_h:02d}:00 WIB",
            "user_name": str(user_profile.get("name", "Nasabah")),
        }

    def _build_reasons(
        self,
        features: dict[str, float],
        amount_idr: float,
        amount_eur: float,
        time_seconds: float,
        decision: str,
        behavior: dict[str, Any],
    ) -> list[dict[str, Any]]:
        """
        [EN] Generate 3 clear, non-technical Indonesian explanation cards tailored to the user's behavior.
        [ID] Menyusun 3 kartu alasan Bahasa Indonesia yang mudah dipahami dan sesuai kebiasaan nasabah.
        """
        v14 = features.get("V14", 0.0)
        v17 = features.get("V17", 0.0)
        v10 = features.get("V10", 0.0)
        hour = behavior["hour"]
        hour_str = f"{hour:02d}:00 WIB"
        user_name = behavior["user_name"]
        active_range = behavior["active_range"]

        if decision == "APPROVED":
            return [
                {
                    "title": "Kebiasaan Belanja Sesuai Profil",
                    "detail": f"Pola transaksi ini mirip dengan riwayat belanja harian {user_name} yang wajar (skor fitur V14: {v14:.2f}).",
                    "impact_score": 0.48,
                },
                {
                    "title": "Jam Transaksi Dalam Batas Wajar",
                    "detail": (
                        f"Transaksi pukul {hour_str} masih sesuai jam aktif biasa {user_name} ({active_range})."
                        if active_range
                        else f"Transaksi dilakukan pukul {hour_str} tanpa tanda-tanda akses mencurigakan."
                    ),
                    "impact_score": 0.32,
                },
                {
                    "title": "Nominal Transaksi Dalam Toleransi" if behavior["amount_ratio"] >= 2.5 else "Nominal Transaksi Wajar",
                    "detail": (
                        f"Nominal Rp {amount_idr:,.0f} ({behavior['amount_ratio']}x rata-rata {user_name}) masih dalam batas aman."
                        if behavior["amount_ratio"] >= 2.5
                        else f"Pembayaran sebesar Rp {amount_idr:,.0f} masih sejalan dengan rata-rata transaksi {user_name}."
                    ),
                    "impact_score": 0.20,
                },
            ]

        if decision == "OTP_CHALLENGE":
            time_reason = (
                {
                    "title": "Transaksi di Luar Jam Aktif Nasabah",
                    "detail": f"{user_name} biasanya bertransaksi pukul {active_range}, sedangkan transaksi ini dilakukan pukul {hour_str}.",
                    "impact_score": 0.46,
                }
                if behavior["is_outside_hours"] and active_range
                else {
                    "title": "Jam Transaksi Masih Dalam Batas Wajar",
                    "detail": (
                        f"Transaksi pukul {hour_str} masih sesuai jam aktif {user_name} ({active_range})."
                        if active_range
                        else f"Transaksi pada pukul {hour_str} dilakukan di jam operasional wajar."
                    ),
                    "impact_score": 0.18,
                }
            )
            amount_reason = (
                {
                    "title": "Lonjakan Nominal di Atas Kebiasaan",
                    "detail": f"Nominal Rp {amount_idr:,.0f} ({behavior['amount_ratio']}x rata-rata {user_name}) perlu dikonfirmasi lewat kode OTP.",
                    "impact_score": 0.56 if not behavior["is_outside_hours"] else 0.34,
                }
                if behavior["amount_ratio"] >= 2.5
                else {
                    "title": "Butuh Konfirmasi Pemilik Akun",
                    "detail": f"Transaksi sebesar Rp {amount_idr:,.0f} perlu dikonfirmasi lewat OTP untuk memastikan keamanan akun.",
                    "impact_score": 0.34,
                }
            )
            reasons_list = [amount_reason, time_reason] if not behavior["is_outside_hours"] and behavior["amount_ratio"] >= 2.5 else [time_reason, amount_reason]
            reasons_list.append(
                {
                    "title": "Sinyal Kehati-hatian Model AI",
                    "detail": f"Kombinasi perilaku transaksi dan profil nasabah memicu pemeriksaan keamanan tambahan (V14: {v14:.2f}).",
                    "impact_score": 0.26 if not behavior["is_outside_hours"] else 0.20,
                }
            )
            return reasons_list

        is_ml_fraud_signal = v14 <= -3.0 or v17 <= -3.0 or v10 <= -3.0
        first_reason = (
            {
                "title": "Pola Aktivitas Sangat Mencurigakan (AI)",
                "detail": f"Model Random Forest mendeteksi penyimpangan ekstrem dari pola transaksi sah (indikator V17: {v17:.2f}, V14: {v14:.2f}).",
                "impact_score": 0.46,
            }
            if is_ml_fraud_signal
            else {
                "title": "Transaksi Melebihi Batas Kewajaran Akun",
                "detail": f"Transaksi Rp {amount_idr:,.0f} tidak sesuai dengan kapasitas saldo atau profil risiko {user_name}.",
                "impact_score": 0.46,
            }
        )
        micro_note = (
            f"Nominal sangat kecil (Rp {amount_idr:,.0f}) sering dipakai pelaku kejahatan untuk mengetes apakah kartu curian masih aktif (card testing)."
            if amount_eur <= 1.0
            else (
                f"Nominal Rp {amount_idr:,.0f} melebihi saldo aktif {user_name} sehingga transaksi otomatis ditolak."
                if behavior["exceeds_balance"]
                else f"Nominal Rp {amount_idr:,.0f} ({behavior['amount_ratio']}x rata-rata) dikombinasikan dengan sinyal risiko tinggi (V10: {v10:.2f})."
            )
        )
        return [
            first_reason,
            {
                "title": "Indikasi Uji Coba Kartu / Anomali Nominal",
                "detail": micro_note,
                "impact_score": 0.34,
            },
            {
                "title": "Terjadi di Luar Kebiasaan Normal",
                "detail": (
                    f"Transaksi pukul {hour_str} berada di luar jam aktif {user_name} ({active_range}) dan memicu blokir otomatis."
                    if behavior["is_outside_hours"] and active_range
                    else (
                        f"Transaksi pada pukul {hour_str} memicu alarm keamanan tinggi dari mayoritas pohon keputusan Random Forest."
                        if is_ml_fraud_signal
                        else f"Meskipun dilakukan pukul {hour_str}, risiko gabungan tetap melewati ambang blokir otomatis (>75%)."
                    )
                ),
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
        user_profile: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        """
        [EN] Run preprocessing, Random Forest inference, and user-specific behavioral risk adjustment.
        [ID] Menjalankan praproses, inferensi Random Forest, dan penyesuaian risiko berbasis kebiasaan nasabah.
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
            ml_probability = round(float(self.model.predict_proba(df)[0][1]), 4)
        else:
            # [EN] RobustScaler median/IQR approximation when model artifact is not loaded yet.
            # [ID] Aproksimasi median/IQR RobustScaler saat artefak model belum dimuat.
            scaled_time = round((vector["Time"] - 84692.0) / 85199.0, 4)
            scaled_amount = round((amount_eur - 22.0) / 71.5, 4)
            ml_probability = self._fallback_probability(vector, amount_eur)

        behavior = self._evaluate_user_behavior(amount_idr, time_seconds, user_profile)

        if behavior["exceeds_balance"] or ml_probability > 0.75:
            fraud_probability = round(min(0.99, max(ml_probability, 0.85)), 4)
        elif behavior["is_outside_hours"] and behavior["boost"] >= 0.80:
            fraud_probability = round(min(0.99, max(ml_probability, 0.82)), 4)
        elif behavior["boost"] > 0:
            fraud_probability = round(min(0.72, ml_probability + behavior["boost"]), 4)
        else:
            fraud_probability = ml_probability

        decision, is_fraud, business_action = self._classify_decision(fraud_probability)
        reasons = self._build_reasons(vector, amount_idr, amount_eur, time_seconds, decision, behavior)
        key_pca_signals = (
            f"V14 ({vector.get('V14', 0.0):.2f}), "
            f"V17 ({vector.get('V17', 0.0):.2f}), "
            f"V10 ({vector.get('V10', 0.0):.2f})"
        )

        return {
            "is_fraud": is_fraud,
            "fraud_probability": fraud_probability,
            "ml_probability": ml_probability,
            "behavior_adjustment": round(max(0.0, fraud_probability - ml_probability), 4),
            "model_used": self.model_loaded,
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

    def predict_csv_batch(self, csv_content: str, max_rows: int = 500) -> dict[str, Any]:
        """
        [EN] Parse a test-case CSV (Time, V1..V28, Amount, optional Class) and evaluate all rows in batch.
        [ID] Mem-parsing file CSV test case (Time, V1..V28, Amount, opsional Class) dan mengevaluasi seluruh baris sekaligus.
        """
        df_raw = pd.read_csv(io.StringIO(csv_content))
        if df_raw.empty:
            raise ValueError("File CSV kosong dan tidak memiliki baris transaksi.")

        missing_cols = [col for col in self.feature_names if col not in df_raw.columns]
        if missing_cols:
            raise ValueError(
                f"Kolom CSV tidak lengkap. Kolom yang hilang: {', '.join(missing_cols[:6])}"
                + ("..." if len(missing_cols) > 6 else "")
            )

        df_limited = df_raw.head(max_rows).copy()
        has_ground_truth = "Class" in df_limited.columns
        actual_classes = (
            [int(v) for v in df_limited["Class"].fillna(0).tolist()]
            if has_ground_truth
            else [None] * len(df_limited)
        )

        df_features = df_limited[self.feature_names].astype(float).copy()
        raw_times = df_features["Time"].tolist()
        raw_amounts_eur = df_features["Amount"].tolist()

        if self.model_loaded and self.scaler is not None and self.model is not None:
            df_scaled = df_features.copy()
            df_scaled[["Time", "Amount"]] = self.scaler.transform(df_scaled[["Time", "Amount"]])
            scaled_times = df_scaled["Time"].tolist()
            scaled_amounts = df_scaled["Amount"].tolist()
            probabilities = [round(float(p), 4) for p in self.model.predict_proba(df_scaled)[:, 1]]
        else:
            scaled_times = [round((t - 84692.0) / 85199.0, 4) for t in raw_times]
            scaled_amounts = [round((a - 22.0) / 71.5, 4) for a in raw_amounts_eur]
            probabilities = [
                self._fallback_probability(row.to_dict(), float(row["Amount"]))
                for _, row in df_features.iterrows()
            ]

        results: list[dict[str, Any]] = []
        approved_count = 0
        otp_count = 0
        blocked_count = 0
        actual_fraud_count = 0
        caught_fraud_count = 0

        for idx, prob in enumerate(probabilities):
            row_dict = df_features.iloc[idx].to_dict()
            time_sec = float(raw_times[idx])
            amount_eur = float(raw_amounts_eur[idx])
            amount_idr = round(amount_eur * IDR_TO_EUR_RATE)

            decision, is_fraud, business_action = self._classify_decision(prob)
            if decision == "APPROVED":
                approved_count += 1
            elif decision == "OTP_CHALLENGE":
                otp_count += 1
            else:
                blocked_count += 1

            actual_cls = actual_classes[idx]
            if actual_cls == 1:
                actual_fraud_count += 1
                if decision in ("OTP_CHALLENGE", "BLOCKED_FRAUD"):
                    caught_fraud_count += 1

            behavior = self._evaluate_user_behavior(amount_idr, time_sec, None)
            reasons = self._build_reasons(row_dict, amount_idr, amount_eur, time_sec, decision, behavior)

            results.append(
                {
                    "row_index": idx + 1,
                    "transaction_id": f"CSV-{idx + 1:03d}",
                    "actual_class": actual_cls,
                    "is_fraud": is_fraud,
                    "fraud_probability": prob,
                    "ml_probability": prob,
                    "behavior_adjustment": 0.0,
                    "model_used": self.model_loaded,
                    "decision": decision,
                    "preprocessing": {
                        "amount_idr": amount_idr,
                        "amount_eur": round(amount_eur, 4),
                        "scaled_amount": round(float(scaled_amounts[idx]), 4),
                        "scaled_time": round(float(scaled_times[idx]), 4),
                        "key_pca_signals": (
                            f"V14 ({row_dict.get('V14', 0.0):.2f}), "
                            f"V17 ({row_dict.get('V17', 0.0):.2f}), "
                            f"V10 ({row_dict.get('V10', 0.0):.2f})"
                        ),
                    },
                    "reasons": reasons,
                    "business_action": business_action,
                }
            )

        avg_prob = round(sum(probabilities) / len(probabilities), 4) if probabilities else 0.0

        return {
            "total_rows": len(results),
            "model_used": self.model_loaded,
            "mode": "production" if self.model_loaded else "fallback_heuristic",
            "summary": {
                "approved_count": approved_count,
                "otp_count": otp_count,
                "blocked_count": blocked_count,
                "avg_probability": avg_prob,
                "has_ground_truth": has_ground_truth,
                "actual_fraud_count": actual_fraud_count,
                "caught_fraud_count": caught_fraud_count,
            },
            "results": results,
        }
