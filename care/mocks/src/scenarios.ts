import { ApiError } from '../../api-contract/src';

/** Bad cases the mock layer can return (guide: "Mock the bad cases"). */
export type Scenario =
  | 'normal' | 'slow' | 'timeout' | 'serverError'
  | 'lowConfidence' | 'emptyHistory' | 'expiredLogin';

export const SCENARIOS: Scenario[] = [
  'normal', 'slow', 'timeout', 'serverError', 'lowConfidence', 'emptyHistory', 'expiredLogin',
];

let current: Scenario = 'normal';
export const getScenario = (): Scenario => current;
export const setScenario = (s: Scenario) => { current = s; };

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Wrap every mock response so latency and failures behave like a real network. */
export async function simulate<T>(fn: () => T | Promise<T>, opts: { public?: boolean } = {}): Promise<T> {
  const s = current;
  await sleep(s === 'slow' ? 4000 : 250);
  if (s === 'timeout') {
    await sleep(10000);
    throw new ApiError(408, 'Request timed out', 'timeout');
  }
  if (s === 'serverError') throw new ApiError(500, 'Server error', 'server');
  if (s === 'expiredLogin' && !opts.public) throw new ApiError(401, 'Login expired', 'unauthorized');
  return fn();
}
