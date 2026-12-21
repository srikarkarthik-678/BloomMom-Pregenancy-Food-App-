import * as FileSystem from 'expo-file-system/legacy';
import {
  ApiError,
  createHttpRepository,
  type ConsentType,
  type InferenceResult,
  type Session,
  type Stage,
} from './care/api-contract/src';
import { mockRepository } from './care/mocks/src';

export const API_MODE = (process.env.EXPO_PUBLIC_API_MODE ?? 'MOCK').toUpperCase() as 'MOCK' | 'STAGING' | 'PROD';
const API_URL = process.env.EXPO_PUBLIC_API_URL ?? '';

type RecordKind = 'symptom' | 'dose' | 'visit' | 'correction' | 'emergency' | 'scan' | 'consent';
export interface QueuedRecord {
  id: string;
  kind: RecordKind;
  payload: any;
  createdAt: string;
  synced: boolean;
}
interface PersistedState {
  session: Session | null;
  consentGiven: boolean;
  dietPreference: 'veg' | 'non_veg';
  queue: QueuedRecord[];
  nutritionScans: { result: InferenceResult; stage?: Stage; recordedAt: string }[];
}

const STORE_URI = FileSystem.documentDirectory ? `${FileSystem.documentDirectory}care-app-store.json` : null;
const emptyState = (): PersistedState => ({ session: null, consentGiven: false, dietPreference: 'veg', queue: [], nutritionScans: [] });
let persisted = emptyState();
let hydrated = false;
let accessToken: string | null = null;

async function saveState() {
  if (STORE_URI) {
    await FileSystem.writeAsStringAsync(STORE_URI, JSON.stringify(persisted)).catch(() => undefined);
  } else {
    const storage = (globalThis as any).localStorage;
    try { storage?.setItem('care-app-store', JSON.stringify(persisted)); } catch { /* storage can be unavailable */ }
  }
}

export async function hydrateHealthState(): Promise<PersistedState> {
  if (hydrated) return persisted;
  try {
    let raw: string | null = null;
    if (STORE_URI) {
      const info = await FileSystem.getInfoAsync(STORE_URI);
      if (info.exists) raw = await FileSystem.readAsStringAsync(STORE_URI);
    } else {
      raw = (globalThis as any).localStorage?.getItem('care-app-store') ?? null;
    }
    if (raw) persisted = { ...emptyState(), ...JSON.parse(raw) };
  } catch { persisted = emptyState(); }
  accessToken = persisted.session?.access_token ?? null;
  hydrated = true;
  return persisted;
}

export function getHealthState() { return persisted; }
export function setConsentGiven(value: boolean) { persisted.consentGiven = value; void saveState(); }
export function setDietPreference(value: 'veg' | 'non_veg') { persisted.dietPreference = value; void saveState(); }
export async function signOut() {
  persisted.session = null;
  persisted.consentGiven = false;
  accessToken = null;
  await saveState();
}

const base = API_MODE === 'MOCK'
  ? mockRepository
  : createHttpRepository(API_URL, () => accessToken);

export const repository = new Proxy(base, {
  get(target, prop) {
    const value = (target as any)[prop];
    if (typeof value !== 'function') return value;
    return (...args: unknown[]) => value.apply(target, args);
  },
});

export async function requestOtp(phone: string) {
  await repository.requestOtp(phone);
}

export async function verifyOtp(phone: string, otp: string) {
  const session = await repository.verifyOtp(phone, otp);
  persisted.session = session;
  accessToken = session.access_token ?? null;
  await saveState();
  return session;
}

let recordSequence = 0;
function addRecord(kind: RecordKind, payload: any): QueuedRecord {
  const record: QueuedRecord = {
    id: `${Date.now()}-${++recordSequence}`,
    kind,
    payload,
    createdAt: new Date().toISOString(),
    synced: false,
  };
  persisted.queue = [record, ...persisted.queue];
  void saveState();
  return record;
}

function markSynced(id: string) {
  persisted.queue = persisted.queue.map((record) => record.id === id ? { ...record, synced: true } : record);
  void saveState();
}

async function sendVisit(payload: { visit: any; photoUri?: string }) {
  let photo_upload_id: string | undefined;
  if (payload.photoUri) {
    const upload = await repository.startUpload({
      client_id: payload.visit.client_id,
      captured_at: payload.visit.visited_at,
      files: [{ name: 'visit-proof.jpg' }],
    });
    photo_upload_id = upload.upload_id;
    await repository.uploadMedia(upload.upload_id as string, payload.photoUri, () => {});
  }
  await repository.logVisit({ ...payload.visit, photo_upload_id });
}

async function sendScan(payload: { videoUri: string; client_id: string; captured_at: string }) {
  const upload = await repository.startUpload({
    client_id: payload.client_id,
    captured_at: payload.captured_at,
    files: [{ name: 'meal.mp4' }],
  });
  await repository.uploadMedia(upload.upload_id as string, payload.videoUri, () => {});
  return repository.createInferenceJob({ upload_id: upload.upload_id as string });
}

type QueuePayload = { [K in RecordKind]: any };
const senders: Record<RecordKind, (payload: QueuePayload[RecordKind]) => Promise<unknown>> = {
  symptom: (payload) => repository.addSymptom(payload),
  dose: (payload) => repository.recordDose(payload.medId, payload.event),
  visit: (payload) => sendVisit(payload),
  correction: (payload) => repository.sendCorrection(payload),
  emergency: (payload) => repository.sendEmergencyAlert(payload),
  scan: (payload) => sendScan(payload),
  consent: (payload) => repository.recordConsent(payload.type, payload.granted),
};

/** Save locally first, then send. Failed records remain available for retry. */
export async function submitRecord(kind: RecordKind, payload: any): Promise<{ record: QueuedRecord; ok: boolean }> {
  const record = addRecord(kind, payload);
  try {
    await senders[kind](payload);
    markSynced(record.id);
    return { record, ok: true };
  } catch {
    return { record, ok: false };
  }
}

export async function flushQueue() {
  const pending = persisted.queue.filter((record) => !record.synced).reverse();
  for (const record of pending) {
    try {
      await senders[record.kind](record.payload);
      markSynced(record.id);
    } catch { return; }
  }
}

export function queueRecord(kind: RecordKind, payload: any) { return addRecord(kind, payload); }

/** Full capture -> upload -> inference polling path used by the ZIP app. */
export async function scanMeal(videoUri: string, onProgress?: (percent: number) => void): Promise<InferenceResult> {
  const local = addRecord('scan', { videoUri, client_id: `${Date.now()}-${++recordSequence}`, captured_at: new Date().toISOString() });
  try {
    const upload = await repository.startUpload({
      client_id: local.id,
      captured_at: new Date().toISOString(),
      files: [{ name: 'meal.mp4' }],
    });
    await repository.uploadMedia(upload.upload_id as string, videoUri, (percent) => onProgress?.(percent));
    const menu = await repository.getTodayMenu().catch(() => []);
    const job = await repository.createInferenceJob({
      upload_id: upload.upload_id as string,
      menu_dish_ids: menu.map((dish) => dish.dish_id as string),
    });
    markSynced(local.id);
    if (!job.job_id) throw new ApiError(500, 'Inference job was not created', 'server');
    for (let attempt = 0; attempt < 20; attempt += 1) {
      const result = await repository.getInferenceJob(job.job_id);
      if (result.status === 'done' || result.status === 'low_confidence' || result.status === 'failed') return result;
      await new Promise((resolve) => setTimeout(resolve, 700));
    }
    throw new ApiError(408, 'Inference timed out', 'timeout');
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(0, 'Scan could not be uploaded', 'offline');
  }
}

export async function correctScannedFood(job_id: string, item_index: number, corrected_name: string, corrected_grams?: number) {
  return submitRecord('correction', {
    client_id: `${Date.now()}-${++recordSequence}`,
    job_id,
    item_index,
    corrected_name,
    corrected_grams,
    at: new Date().toISOString(),
  });
}

export async function recordNutritionScan(result: InferenceResult, stage?: Stage) {
  if (result.status === 'done' || result.status === 'low_confidence') {
    persisted.nutritionScans = [{ result, stage, recordedAt: new Date().toISOString() }, ...persisted.nutritionScans];
    await saveState();
  }
}

export async function submitVisit(visit: { woman_id: string; visited_at: string; services: string[]; location?: { latitude: number; longitude: number } }, photoUri?: string) {
  return submitRecord('visit', {
    visit: { ...visit, client_id: `${Date.now()}-${++recordSequence}` },
    photoUri,
  });
}

export async function submitEmergency(location?: { latitude: number; longitude: number }) {
  return submitRecord('emergency', { client_id: `${Date.now()}-${++recordSequence}`, at: new Date().toISOString(), location });
}

export type { ConsentType, InferenceResult, Session, Stage };
