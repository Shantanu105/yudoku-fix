import { differenceInCalendarDays, format, startOfDay } from "date-fns";

export const MAX_STUDY_DELTA_SECONDS = 300;
export const DATE_KEY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export type ActivityIntensityLevel = 0 | 1 | 2 | 3 | 4;

export function formatLocalDateKey(date: Date = new Date()): string {
  return format(startOfDay(date), "yyyy-MM-dd");
}

export function normalizeActivityDateKey(raw: string): string | null {
  if (DATE_KEY_REGEX.test(raw)) {
    return raw;
  }
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return format(parsed, "yyyy-MM-dd");
}

export function parseDateKeyToLocalDate(raw: string): Date | null {
  const key = normalizeActivityDateKey(raw);
  if (!key) return null;
  const [y, m, d] = key.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  if (
    date.getFullYear() !== y ||
    date.getMonth() !== m - 1 ||
    date.getDate() !== d
  ) {
    return null;
  }
  return date;
}

/**
 * Accepts a client-supplied local yyyy-MM-dd date key only when it falls
 * within ±1 calendar day of `now` (covering all global timezone offsets).
 * Falls back to `formatLocalDateKey(now)` otherwise.
 */
export function resolveActivityDateKey(
  requestedDate?: string,
  now: Date = new Date()
): string {
  const fallback = formatLocalDateKey(now);
  if (!requestedDate || !DATE_KEY_REGEX.test(requestedDate)) {
    return fallback;
  }
  const parsed = parseDateKeyToLocalDate(requestedDate);
  if (!parsed) {
    return fallback;
  }
  const diff = Math.abs(differenceInCalendarDays(parsed, startOfDay(now)));
  return diff <= 1 ? requestedDate : fallback;
}

export function clampStudyDeltaSeconds(raw?: number): number {
  if (typeof raw !== "number" || !Number.isFinite(raw) || raw <= 0) {
    return 0;
  }
  return Math.min(Math.floor(raw), MAX_STUDY_DELTA_SECONDS);
}

/**
 * 4-tier amber/yellow heatmap intensity thresholds:
 * - 0: inactive (not completed, 0s)
 * - 1: < 30 min (or legacy completed day with no duration recorded)
 * - 2: 30 min to < 1 hr
 * - 3: 1 hr to < 2 hrs
 * - 4: 2+ hrs
 */
export function getActivityIntensityLevel(input: {
  completed: boolean;
  studiedSeconds: number;
}): ActivityIntensityLevel {
  const seconds =
    typeof input.studiedSeconds === "number" &&
    Number.isFinite(input.studiedSeconds) &&
    input.studiedSeconds > 0
      ? input.studiedSeconds
      : 0;

  if (seconds >= 7200) return 4;
  if (seconds >= 3600) return 3;
  if (seconds >= 1800) return 2;
  if (seconds > 0 || input.completed) return 1;
  return 0;
}

export function formatStudyDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "";
  if (seconds < 60) return "< 1 min studied";
  if (seconds < 3600) {
    const minutes = Math.round(seconds / 60);
    return `${minutes} min studied`;
  }
  const hours = Math.round((seconds / 3600) * 10) / 10;
  const formatted = Number.isInteger(hours)
    ? String(hours)
    : hours.toFixed(1);
  return `${formatted} ${hours === 1 ? "hr" : "hrs"} studied`;
}

export function formatWatchHoursFromSeconds(totalSeconds: number): {
  value: string;
  unit: string;
} {
  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) {
    return { value: "0", unit: "hrs" };
  }
  const hours = totalSeconds / 3600;
  if (hours < 0.1) {
    return { value: "< 0.1", unit: "hrs" };
  }
  const rounded = Math.round(hours * 10) / 10;
  const value = Number.isInteger(rounded)
    ? String(rounded)
    : rounded.toFixed(1);
  return { value, unit: rounded === 1 ? "hr" : "hrs" };
}
