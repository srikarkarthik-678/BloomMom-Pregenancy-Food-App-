import type {
  AppNotification, AshaWoman, Benefit, DashboardSummary, DietEntry, Dish, FollowUp, FoodItem,
  InferenceResult, Medication, Report,
} from '../../api-contract/src';

export const womanProfile = {
  id: 'w_001', name: 'Lakshmi', role: 'pregnant_woman' as const, language: 'te' as const,
  stage: { phase: 'pregnancy' as const, trimester: 2 },
};
export const ashaProfile = {
  id: 'a_001', name: 'Sunita', role: 'asha_worker' as const, language: 'te' as const,
};

export const reports: Report[] = [
  { id: 'r1', title: 'Blood test (Hb)', date: '2026-10-12', status: 'Normal' },
  { id: 'r2', title: 'Ultrasound scan', date: '2026-09-28', status: 'Done' },
  { id: 'r3', title: 'Urine test', date: '2026-09-10', status: 'Normal' },
];

export const medications: Medication[] = [
  { id: 'm1', name: 'Iron + Folic acid', time: '08:00', last_outcome: 'pending' },
  { id: 'm2', name: 'Calcium', time: '20:00', last_outcome: 'taken' },
];

export const diet: Record<'veg' | 'non_veg', DietEntry[]> = {
  veg: [
    { meal: 'Breakfast', suggestions: ['Ragi porridge', 'Boiled egg alternative: sprouts'] },
    { meal: 'Lunch', suggestions: ['Rice, dal, green leafy vegetables, curd'] },
    { meal: 'Dinner', suggestions: ['2 rotis, vegetable curry, milk'] },
  ],
  non_veg: [
    { meal: 'Breakfast', suggestions: ['Ragi porridge', 'Boiled egg'] },
    { meal: 'Lunch', suggestions: ['Rice, dal, fish or chicken curry, greens'] },
    { meal: 'Dinner', suggestions: ['2 rotis, vegetable curry, milk'] },
  ],
};

export const benefits: Benefit[] = [
  { id: 'b1', name: 'Maternity cash benefit', description: 'Cash support for registered pregnant women.', status: 'applied' },
  { id: 'b2', name: 'Free delivery at government hospital', description: 'No cost for delivery and transport.', status: 'not_applied' },
  { id: 'b3', name: 'Nutrition kit', description: 'Take-home ration from the anganwadi.', status: 'received' },
];

export const notifications: AppNotification[] = [
  { id: 'n1', title: 'Take your iron tablet', created_at: '2026-11-04T08:00:00Z', read: false },
  { id: 'n2', title: 'Check-up due on Friday', created_at: '2026-11-03T10:00:00Z', read: true },
];

export const menu: Dish[] = [
  { dish_id: 'd_dal', name: 'Dal', recipe_batch_id: 'b_2026_11_04_a', source: 'mess_recipe' },
  { dish_id: 'd_rice', name: 'Rice', recipe_batch_id: 'b_2026_11_04_b', source: 'mess_recipe' },
];

export const ashaWomen: AshaWoman[] = [
  { id: 'w_001', name: 'Lakshmi', stage: { phase: 'pregnancy', trimester: 2 }, follow_up_due: true },
  { id: 'w_002', name: 'Padma', stage: { phase: 'pregnancy', trimester: 3 }, follow_up_due: false },
  { id: 'w_003', name: 'Radha', stage: { phase: 'after_delivery', days_after_delivery: 12 }, follow_up_due: true },
  { id: 'w_004', name: 'Saritha', stage: { phase: 'after_delivery', days_after_delivery: 45 }, follow_up_due: false },
];

export const followUps: FollowUp[] = [
  { woman_id: 'w_001', reason: 'Swelling reported', due: '2026-11-06' },
  { woman_id: 'w_003', reason: 'Post-delivery check', due: '2026-11-05' },
];

const dal: FoodItem = {
  name: 'Dal', alternatives: ['Sambar'], grams: 180, kcal: 210, kcal_range: [180, 240],
  protein_g: 11, carbs_g: 30, fat_g: 5, confidence: 0.82, source: 'standard_recipe',
};
const rice: FoodItem = {
  name: 'Rice', alternatives: [], grams: 150, kcal: 195, kcal_range: [170, 220],
  protein_g: 4, carbs_g: 43, fat_g: 0.5, confidence: 0.91, source: 'mess_recipe',
};

export function doneResult(jobId: string): InferenceResult {
  return { job_id: jobId, status: 'done', items: [dal, rice], total: { kcal: 405, kcal_range: [350, 460] } };
}
export function lowConfidenceResult(jobId: string): InferenceResult {
  return {
    job_id: jobId, status: 'low_confidence',
    items: [{
      name: 'Mixed curry', alternatives: ['Dal', 'Sambar'], grams: 200, kcal: 260, kcal_range: [180, 340],
      protein_g: 8, carbs_g: 28, fat_g: 12, confidence: 0.41, source: 'generic_database',
    }],
    total: { kcal: 260, kcal_range: [180, 340] },
  };
}

export const DISTRICTS = ['Hyderabad', 'Rangareddy', 'Medak', 'Nalgonda'];

export function dashboard(district?: string): DashboardSummary {
  const rows = [
    { district: 'Hyderabad', registered: 1240, active: 910 },
    { district: 'Rangareddy', registered: 980, active: 702 },
    { district: 'Medak', registered: 640, active: 388 },
    { district: 'Nalgonda', registered: 720, active: 515 },
  ];
  const districts = district ? rows.filter((r) => r.district === district) : rows;
  const registered = districts.reduce((a, r) => a + r.registered, 0);
  const active = districts.reduce((a, r) => a + r.active, 0);
  const share = registered / 3580;
  const n = (x: number) => Math.round(x * share);
  return {
    tiles: {
      total_registered: registered,
      new_registrations: n(212),
      active_last_7_days: active,
      high_risk_by_food: n(96),
      high_risk_by_medicine: n(64),
      assessment_compliance_pct: 81,
      meal_scan_compliance_pct: 68,
      daily_calorie_compliance_pct: 77,
    },
    symptoms_chart: [
      { symptom: 'Swelling', count: n(140) }, { symptom: 'Headache', count: n(180) },
      { symptom: 'Dizziness', count: n(120) }, { symptom: 'Bleeding', count: n(22) },
      { symptom: 'Fever', count: n(75) },
    ],
    monthly_registrations: [
      { month: 'Jun', count: n(150) }, { month: 'Jul', count: n(170) }, { month: 'Aug', count: n(190) },
      { month: 'Sep', count: n(205) }, { month: 'Oct', count: n(212) },
    ],
    districts,
    health_workers: [
      { name: 'Sunita', visits: 64, women_assigned: 38 },
      { name: 'Anitha', visits: 51, women_assigned: 34 },
      { name: 'Revathi', visits: 29, women_assigned: 30 },
    ],
    emergency_alerts: [
      { alert_id: 'e1', woman: 'Lakshmi', at: '2026-11-04T06:12:00Z', state: 'acknowledged' },
      { alert_id: 'e2', woman: 'Radha', at: '2026-11-03T21:40:00Z', state: 'sent' },
    ],
  };
}
