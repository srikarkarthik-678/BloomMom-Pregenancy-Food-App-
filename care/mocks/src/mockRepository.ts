import { ApiError, type Repository, type SymptomEntry, type InferenceResult } from '../../api-contract/src';
import { simulate, getScenario, type Scenario } from './scenarios';
import * as d from './data';

const jobs = new Map<string, { startedAt: number; scenario: Scenario }>();
const scannedMeals = new Map<string, InferenceResult>();
let seq = 1;
const symptoms: SymptomEntry[] = [
  { client_id: 'seed1', symptoms: ['headache'], at: '2026-11-02T09:00:00Z' },
];

export const mockRepository: Repository = {
  getAppConfig: () => simulate(() => ({ min_app_version: '1.0.0', emergency_number: '108' }), { public: true }),
  requestOtp: () => simulate(() => undefined, { public: true }),
  verifyOtp: (phone, otp) =>
    simulate(() => {
      if (otp !== '1234') throw new ApiError(400, 'Wrong OTP', 'invalid_otp');
      const asha = phone === '1111111111';
      return {
        access_token: 'mock-token',
        expires_at: new Date(Date.now() + 86400000).toISOString(),
        role: asha ? ('asha_worker' as const) : ('pregnant_woman' as const),
      };
    }, { public: true }),
  getProfile: () => simulate(() => d.womanProfile),
  deleteAccount: () => simulate(() => undefined),
  recordConsent: () => simulate(() => undefined),

  listSymptoms: () => simulate(() => [...symptoms]),
  addSymptom: (e) => simulate(() => { if (!symptoms.some((s) => s.client_id === e.client_id)) symptoms.unshift(e); }),
  listReports: () => simulate(() => (getScenario() === 'emptyHistory' ? [] : d.reports)),
  listMedications: () => simulate(() => d.medications),
  recordDose: () => simulate(() => undefined),
  getDietChart: (p) => simulate(() => d.diet[p]),
  saveReminderSettings: () => simulate(() => undefined),
  listBenefits: () => simulate(() => d.benefits),
  sendEmergencyAlert: () => simulate(() => ({ alert_id: `al_${seq++}`, state: 'sent' as const })),
  listNotifications: () => simulate(() => (getScenario() === 'emptyHistory' ? [] : d.notifications)),

  getTodayMenu: () => simulate(() => d.menu),
  startUpload: () => simulate(() => ({ upload_id: `up_${seq++}`, offset: 0 })),
  uploadMedia: async (_id, _uri, onProgress) => {
    if (getScenario() === 'serverError') throw new ApiError(500, 'Upload failed', 'server');
    for (let p = 10; p <= 100; p += 15) {
      await new Promise((r) => setTimeout(r, getScenario() === 'slow' ? 700 : 200));
      onProgress(Math.min(p, 100));
    }
    onProgress(100);
  },
  createInferenceJob: () =>
    simulate(() => {
      const id = `j_${String(seq++).padStart(3, '0')}`;
      jobs.set(id, { startedAt: Date.now(), scenario: getScenario() });
      return { job_id: id };
    }),
  getInferenceJob: (id) =>
    simulate((): InferenceResult => {
      const j = jobs.get(id);
      if (!j) return d.doneResult(id);
      const age = Date.now() - j.startedAt;
      if (age < 1500) return { job_id: id, status: 'queued' };
      if (age < 4000) return { job_id: id, status: 'processing' };
      const result = j.scenario === 'lowConfidence' ? d.lowConfidenceResult(id) : d.doneResult(id);
      scannedMeals.set(id, result);
      return result;
    }),
  sendCorrection: () => simulate(() => undefined),
  listMeals: () =>
    simulate(() =>
      getScenario() === 'emptyHistory'
        ? { meals: [], daily_kcal: 0 }
        : (() => {
            const meals = [...Array.from(scannedMeals.values()).reverse(), d.doneResult('j_hist1'), d.lowConfidenceResult('j_hist2')];
            return { meals, daily_kcal: meals.reduce((sum, meal) => sum + (meal.total?.kcal ?? 0), 0) };
          })(),
    ),

  listAshaWomen: () => simulate(() => d.ashaWomen),
  logVisit: () => simulate(() => undefined),
  listFollowUps: () => simulate(() => (getScenario() === 'emptyHistory' ? [] : d.followUps)),

  getDashboardSummary: (q) => simulate(() => d.dashboard(q.district), { public: true }),
};
