import type {
  AppConfig, AppNotification, AshaWoman, Benefit, CaptureManifest, ConsentType, Correction,
  DashboardSummary, DietEntry, Dish, FollowUp, GeoPoint, InferenceResult, Medication, Profile,
  Report, Session, SymptomEntry, VisitLog,
} from './types';

export class ApiError extends Error {
  status: number;
  code?: string;
  constructor(status: number, message: string, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

/** Every screen talks to this interface only. Mock and real versions both implement it. */
export interface Repository {
  getAppConfig(): Promise<AppConfig>;
  requestOtp(phone: string): Promise<void>;
  verifyOtp(phone: string, otp: string): Promise<Session>;
  getProfile(): Promise<Profile>;
  deleteAccount(): Promise<void>;
  recordConsent(type: ConsentType, granted: boolean): Promise<void>;

  listSymptoms(): Promise<SymptomEntry[]>;
  addSymptom(entry: SymptomEntry): Promise<void>;
  listReports(): Promise<Report[]>;
  listMedications(): Promise<Medication[]>;
  recordDose(id: string, e: { client_id: string; outcome: 'taken' | 'missed'; at: string }): Promise<void>;
  getDietChart(preference: 'veg' | 'non_veg'): Promise<DietEntry[]>;
  saveReminderSettings(s: { whatsapp: boolean; in_app: boolean }): Promise<void>;
  listBenefits(): Promise<Benefit[]>;
  sendEmergencyAlert(e: { client_id: string; at: string; location?: GeoPoint }): Promise<{ alert_id?: string; state?: 'sent' | 'acknowledged' }>;
  listNotifications(): Promise<AppNotification[]>;

  getTodayMenu(): Promise<Dish[]>;
  startUpload(manifest: CaptureManifest): Promise<{ upload_id?: string; offset?: number }>;
  uploadMedia(uploadId: string, fileUri: string, onProgress: (percent: number) => void): Promise<void>;
  createInferenceJob(req: { upload_id: string; menu_dish_ids?: string[] }): Promise<{ job_id?: string }>;
  getInferenceJob(id: string): Promise<InferenceResult>;
  sendCorrection(c: Correction): Promise<void>;
  listMeals(date?: string): Promise<{ meals?: InferenceResult[]; daily_kcal?: number }>;

  listAshaWomen(): Promise<AshaWoman[]>;
  logVisit(v: VisitLog): Promise<void>;
  listFollowUps(): Promise<FollowUp[]>;

  getDashboardSummary(q: { from?: string; to?: string; district?: string }): Promise<DashboardSummary>;
}
