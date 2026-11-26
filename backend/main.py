import time
import uuid

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from predictor import FraudPredictor

app = FastAPI(
    title="KhatulistiwaPay Fraud Shield API",
    description="REST API deteksi transaksi penipuan real-time menggunakan Random Forest + SMOTE + RobustScaler.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

predictor = FraudPredictor()


class PredictFraudRequest(BaseModel):
    """
    [EN] Request payload for real-time fraud prediction.
    [ID] Payload permintaan untuk prediksi deteksi penipuan secara real-time.
    """

    user_id: str = Field(..., examples=["USR-001"])
    amount_idr: float = Field(..., ge=0, examples=[160])
    merchant_category: str = Field(..., examples=["Voucher Digital"])
    time_seconds: float = Field(..., ge=0, examples=[57007.0])
    scenario_preset: str | None = Field(default=None, examples=["fraud"])
    raw_amount_eur: float | None = Field(default=None, ge=0)
    features: dict[str, float] | None = Field(default=None)


class PreprocessingInfo(BaseModel):
    """
    [EN] Summary of currency conversion and RobustScaler preprocessing values.
    [ID] Ringkasan konversi mata uang dan nilai hasil praproses RobustScaler.
    """

    amount_idr: float
    amount_eur: float
    scaled_amount: float
    scaled_time: float
    key_pca_signals: str


class FraudReason(BaseModel):
    """
    [EN] Individual risk factor explanation with contribution score.
    [ID] Penjelasan faktor risiko individu beserta skor kontribusinya.
    """

    title: str
    detail: str
    impact_score: float


class PredictFraudResponse(BaseModel):
    """
    [EN] Full prediction response including decision, preprocessing, reasons, and latency.
    [ID] Respons lengkap prediksi mencakup keputusan, praproses, alasan, dan latensi.
    """

    transaction_id: str
    is_fraud: bool
    fraud_probability: float
    decision: str
    preprocessing: PreprocessingInfo
    reasons: list[FraudReason]
    business_action: str
    latency_ms: float


@app.get("/api/health")
def health_check() -> dict[str, object]:
    """
    [EN] Health check endpoint reporting model loading status and active inference mode.
    [ID] Endpoint cek kesehatan server yang melaporkan status pemuatan model dan mode inferensi aktif.
    """
    return {
        "status": "ok",
        "model_loaded": predictor.model_loaded,
        "engine": "Random Forest + SMOTE",
        "feature_count": len(predictor.feature_names),
        "mode": "production" if predictor.model_loaded else "fallback_heuristic",
    }


@app.post("/api/predict-fraud", response_model=PredictFraudResponse)
def predict_fraud(payload: PredictFraudRequest) -> dict[str, object]:
    """
    [EN] Evaluate a transaction and return fraud probability, business decision, and explanation reasons.
    [ID] Mengevaluasi transaksi lalu mengembalikan probabilitas fraud, keputusan bisnis, dan alasan penjelasannya.
    """
    start = time.perf_counter()

    result = predictor.predict(
        amount_idr=payload.amount_idr,
        time_seconds=payload.time_seconds,
        scenario_preset=payload.scenario_preset,
        features=payload.features,
        raw_amount_eur=payload.raw_amount_eur,
    )

    latency_ms = round((time.perf_counter() - start) * 1000, 2)
    transaction_id = f"TRX-{uuid.uuid4().hex[:6].upper()}"

    return {
        "transaction_id": transaction_id,
        **result,
        "latency_ms": latency_ms,
    }
