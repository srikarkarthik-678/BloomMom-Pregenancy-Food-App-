import type { components } from './generated';

type S = components['schemas'];

export type Stage = S['Stage'];
export type Session = S['Session'];
export type Profile = S['Profile'];
export type GeoPoint = S['GeoPoint'];
export type SymptomEntry = S['SymptomEntry'];
export type Medication = S['Medication'];
export type Dish = S['Dish'];
export type NutritionSource = S['NutritionSource'];
export type CaptureManifest = S['CaptureManifest'];
export type InferenceResult = S['InferenceResult'];
export type FoodItem = S['FoodItem'];
export type Correction = S['Correction'];
export type DashboardSummary = S['DashboardSummary'];

export type JobStatus = NonNullable<InferenceResult['status']>;
export type Role = NonNullable<Profile['role']>;
export type ConsentType = 'privacy' | 'food_scan_photos' | 'asha_proof_photo';

// Inline response shapes from openapi.yaml (kept here so screens can import them).
export interface AppConfig { min_app_version?: string; emergency_number?: string }
export interface Report { id?: string; title?: string; date?: string; status?: string }
export interface DietEntry { meal?: string; suggestions?: string[] }
export interface Benefit { id?: string; name?: string; description?: string; status?: 'not_applied' | 'applied' | 'received' }
export interface AppNotification { id?: string; title?: string; created_at?: string; read?: boolean }
export interface AshaWoman { id?: string; name?: string; stage?: Stage; follow_up_due?: boolean }
export interface FollowUp { woman_id?: string; reason?: string; due?: string }
export interface VisitLog {
  client_id: string; woman_id: string; visited_at: string;
  location?: GeoPoint; photo_upload_id?: string; services: string[];
}
