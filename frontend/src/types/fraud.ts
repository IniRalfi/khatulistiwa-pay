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
  maskedCard: string;
  avatarUrl: string;
  protectionStatus: string;
  description: string;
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
