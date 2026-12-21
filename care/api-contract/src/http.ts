import { ApiError, type Repository } from './repository';

/** Real implementation. Not used while API mode is MOCK. */
export function createHttpRepository(baseUrl: string, getToken: () => string | null | undefined): Repository {
  async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
    const token = getToken();
    let res: Response;
    try {
      res = await fetch(`${baseUrl}/v1${path}`, {
        method,
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch {
      throw new ApiError(0, 'Network error', 'offline');
    }
    if (!res.ok) throw new ApiError(res.status, res.statusText, res.status === 401 ? 'unauthorized' : undefined);
    if (res.status === 204) return undefined as T;
    return (await res.json()) as T;
  }
  const qs = (o: Record<string, string | undefined>) => {
    const p = Object.entries(o).filter(([, v]) => v).map(([k, v]) => `${k}=${encodeURIComponent(v as string)}`);
    return p.length ? `?${p.join('&')}` : '';
  };

  return {
    getAppConfig: () => call('GET', '/app-config'),
    requestOtp: (phone) => call('POST', '/auth/otp/request', { phone }),
    verifyOtp: (phone, otp) => call('POST', '/auth/otp/verify', { phone, otp }),
    getProfile: () => call('GET', '/me'),
    deleteAccount: () => call('DELETE', '/me'),
    recordConsent: (type, granted) => call('POST', '/consents', { type, granted }),
    listSymptoms: () => call('GET', '/symptoms'),
    addSymptom: (e) => call('POST', '/symptoms', e),
    listReports: () => call('GET', '/reports'),
    listMedications: () => call('GET', '/medications'),
    recordDose: (id, e) => call('POST', `/medications/${id}/events`, e),
    getDietChart: (preference) => call('GET', `/diet-chart${qs({ preference })}`),
    saveReminderSettings: (s) => call('PUT', '/reminder-settings', s),
    listBenefits: () => call('GET', '/benefits'),
    sendEmergencyAlert: (e) => call('POST', '/emergency-alerts', e),
    listNotifications: () => call('GET', '/notifications'),
    getTodayMenu: () => call('GET', '/menus/today'),
    startUpload: (m) => call('POST', '/uploads', m),
    // TODO (backend phase): resumable chunked upload via HEAD/PATCH /uploads/{id}.
    uploadMedia: async () => { throw new ApiError(501, 'Resumable upload not implemented yet', 'not_implemented'); },
    createInferenceJob: (r) => call('POST', '/inference-jobs', r),
    getInferenceJob: (id) => call('GET', `/inference-jobs/${id}`),
    sendCorrection: (c) => call('POST', '/corrections', c),
    listMeals: (date) => call('GET', `/meals${qs({ date })}`),
    listAshaWomen: () => call('GET', '/asha/women'),
    logVisit: (v) => call('POST', '/asha/visits', v),
    listFollowUps: () => call('GET', '/asha/follow-ups'),
    getDashboardSummary: (q) => call('GET', `/dashboard/summary${qs(q)}`),
  };
}
