/**
 * [EN] Automated business decision tier returned by the fraud detection model.
 * [ID] Tingkat keputusan bisnis otomatis yang dikembalikan oleh model deteksi penipuan.
 */
export type FraudDecision = "APPROVED" | "OTP_CHALLENGE" | "BLOCKED_FRAUD";

/**
 * [EN] Available simulation scenario presets matching sample_test_transactions.json.
 * [ID] Pilihan skenario preset simulasi yang sesuai dengan sample_test_transactions.json.
 */
export type ScenarioPreset = "normal" | "anomaly" | "fraud";

/**
 * [EN] Demo customer persona profile for passwordless simulation login.
 * [ID] Profil persona nasabah demo untuk login simulasi tanpa password.
 */
export interface DemoUser {
  id: string;
  name: string;
  role: string;
  balance: number;
  avgTransaction: number;
  city: string;
  activeHours: string;
  activeStartHour: number;
  activeEndHour: number;
  maskedCard: string;
  avatarUrl: string;
  protectionStatus: string;
  description: string;
  isCustom?: boolean;
}

/**
 * [EN] Request payload for creating a custom customer persona stored in SQLite.
 * [ID] Payload permintaan untuk membuat persona nasabah kustom yang disimpan di SQLite.
 */
export interface CreateUserRequest {
  name: string;
  role: string;
  balance: number;
  avg_transaction: number;
  city: string;
  active_start_hour: number;
  active_end_hour: number;
  description?: string;
}

/**
 * [EN] Metadata for quick-fill transaction scenario preset buttons.
 * [ID] Metadata untuk tombol preset cepat skenario simulasi transaksi.
 */
export interface PresetMetadata {
  id: ScenarioPreset;
  label: string;
  shortLabel: string;
  description: string;
  defaultAmountIdr: number;
  rawAmountEur: number;
  defaultTimeSeconds: number;
  defaultCategory: string;
}

/**
 * [EN] Customer behavioral baseline sent to backend for personalized anomaly checks.
 * [ID] Profil kebiasaan nasabah yang dikirim ke backend untuk pengecekan anomali personal.
 */
export interface UserProfileContext {
  name: string;
  avg_transaction_idr: number;
  balance_idr: number;
  active_start_hour: number;
  active_end_hour: number;
}

/**
 * [EN] Request payload sent to POST /api/predict-fraud.
 * [ID] Payload permintaan yang dikirim ke endpoint POST /api/predict-fraud.
 */
export interface PredictFraudRequest {
  user_id: string;
  amount_idr: number;
  merchant_category: string;
  time_seconds: number;
  scenario_preset?: ScenarioPreset;
  raw_amount_eur?: number;
  features?: Record<string, number>;
  user_profile?: UserProfileContext;
}

/**
 * [EN] Currency conversion and RobustScaler preprocessing details from the backend.
 * [ID] Detail konversi mata uang dan hasil praproses RobustScaler dari backend.
 */
export interface PreprocessingInfo {
  amount_idr: number;
  amount_eur: number;
  scaled_amount: number;
  scaled_time: number;
  key_pca_signals: string;
}

/**
 * [EN] Individual explanation item describing why a transaction is flagged or approved.
 * [ID] Item penjelasan individu yang menerangkan alasan transaksi ditandai atau disetujui.
 */
export interface FraudReason {
  title: string;
  detail: string;
  impact_score: number;
}

/**
 * [EN] Response payload returned by POST /api/predict-fraud.
 * [ID] Payload respons yang dikembalikan oleh endpoint POST /api/predict-fraud.
 */
export interface PredictFraudResponse {
  transaction_id: string;
  is_fraud: boolean;
  fraud_probability: number;
  ml_probability: number;
  behavior_adjustment: number;
  model_used: boolean;
  decision: FraudDecision;
  preprocessing: PreprocessingInfo;
  reasons: FraudReason[];
  business_action: string;
  latency_ms: number;
}

/**
 * [EN] Client-side transaction history entry stored per user session.
 * [ID] Entri riwayat transaksi sisi klien yang disimpan per sesi pengguna.
 */
export interface TransactionRecord {
  id: string;
  userId: string;
  merchantCategory: string;
  amountIdr: number;
  timeSeconds: number;
  preset?: ScenarioPreset;
  timestampLabel: string;
  prediction: PredictFraudResponse;
}

/**
 * [EN] Backend health check response from GET /api/health.
 * [ID] Respons pengecekan kesehatan backend dari endpoint GET /api/health.
 */
export interface HealthResponse {
  status: string;
  model_loaded: boolean;
  engine: string;
  feature_count: number;
  mode: string;
}

/**
 * [EN] Single transaction prediction row returned inside a CSV batch evaluation.
 * [ID] Satu baris hasil prediksi transaksi di dalam evaluasi batch CSV.
 */
export interface CsvRowResult extends PredictFraudResponse {
  row_index: number;
  actual_class: number | null;
}

/**
 * [EN] Aggregated counts and ground-truth recall metrics for a CSV batch test.
 * [ID] Ringkasan jumlah keputusan dan metrik deteksi label asli untuk uji batch CSV.
 */
export interface CsvBatchSummary {
  approved_count: number;
  otp_count: number;
  blocked_count: number;
  avg_probability: number;
  has_ground_truth: boolean;
  actual_fraud_count: number;
  caught_fraud_count: number;
}

/**
 * [EN] Response payload returned by POST /api/predict-csv.
 * [ID] Payload respons yang dikembalikan oleh endpoint POST /api/predict-csv.
 */
export interface CsvBatchResponse {
  filename: string;
  latency_ms: number;
  total_rows: number;
  model_used: boolean;
  mode: string;
  summary: CsvBatchSummary;
  results: CsvRowResult[];
}
