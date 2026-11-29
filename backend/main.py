import time
import uuid

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from database import create_user, init_db, list_users
from predictor import FraudPredictor

init_db()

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


class UserProfileContext(BaseModel):
    """
    [EN] Customer behavioral baseline used to personalize time and amount anomaly checks.
    [ID] Profil kebiasaan nasabah untuk mempersonalisasi pengecekan anomali jam dan nominal.
    """

    name: str
    avg_transaction_idr: float = Field(..., gt=0)
    balance_idr: float = Field(..., ge=0)
    active_start_hour: int = Field(..., ge=0, le=23)
    active_end_hour: int = Field(..., ge=0, le=23)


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
    user_profile: UserProfileContext | None = Field(default=None)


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
    [EN] Full prediction response including decision, ML vs behavior scores, preprocessing, reasons, and latency.
    [ID] Respons lengkap prediksi mencakup keputusan, skor ML vs profil, praproses, alasan, dan latensi.
    """

    transaction_id: str
    is_fraud: bool
    fraud_probability: float
    ml_probability: float
    behavior_adjustment: float
    model_used: bool
    decision: str
    preprocessing: PreprocessingInfo
    reasons: list[FraudReason]
    business_action: str
    latency_ms: float


class CreateUserRequest(BaseModel):
    """
    [EN] Request payload for creating a custom customer persona stored in SQLite.
    [ID] Payload permintaan untuk membuat persona nasabah kustom yang disimpan di SQLite.
    """

    name: str = Field(..., min_length=2, max_length=60)
    role: str = Field(..., min_length=2, max_length=60)
    balance: float = Field(..., ge=0)
    avg_transaction: float = Field(..., gt=0)
    city: str = Field(..., min_length=2, max_length=60)
    active_start_hour: int = Field(..., ge=0, le=23)
    active_end_hour: int = Field(..., ge=0, le=23)
    description: str | None = Field(default=None, max_length=200)


@app.get("/api/users")
def get_users() -> list[dict[str, object]]:
    """
    [EN] List all demo and custom customer personas stored in SQLite.
    [ID] Mengambil daftar seluruh persona nasabah demo dan kustom dari SQLite.
    """
    return list_users()


@app.post("/api/users")
def add_user(payload: CreateUserRequest) -> dict[str, object]:
    """
    [EN] Create and persist a new custom customer persona in SQLite.
    [ID] Membuat dan menyimpan persona nasabah kustom baru ke dalam SQLite.
    """
    return create_user(payload.model_dump())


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


class PredictCsvRequest(BaseModel):
    """
    [EN] Request payload containing raw CSV text for batch fraud evaluation.
    [ID] Payload permintaan berisi teks CSV mentah untuk evaluasi penipuan secara batch.
    """

    filename: str = Field(..., examples=["test_cases.csv"])
    csv_content: str = Field(..., min_length=10)


@app.post("/api/predict-csv")
def predict_csv(payload: PredictCsvRequest) -> dict[str, object]:
    """
    [EN] Evaluate a batch of transactions from a CSV file using the loaded .joblib model or fallback heuristic.
    [ID] Mengevaluasi sekumpulan transaksi dari file CSV menggunakan model .joblib atau fallback heuristik.
    """
    start = time.perf_counter()
    try:
        batch_result = predictor.predict_csv_batch(payload.csv_content)
    except ValueError as err:
        raise HTTPException(status_code=400, detail=str(err)) from err
    except Exception as err:
        raise HTTPException(
            status_code=400,
            detail=f"Gagal membaca file CSV: {err}",
        ) from err

    latency_ms = round((time.perf_counter() - start) * 1000, 2)
    return {
        "filename": payload.filename,
        "latency_ms": latency_ms,
        **batch_result,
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
        user_profile=payload.user_profile.model_dump() if payload.user_profile else None,
    )

    latency_ms = round((time.perf_counter() - start) * 1000, 2)
    transaction_id = f"TRX-{uuid.uuid4().hex[:6].upper()}"

    return {
        "transaction_id": transaction_id,
        **result,
        "latency_ms": latency_ms,
    }
