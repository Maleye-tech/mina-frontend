import { ApiError } from "./api";

export function formatNumber(value: number | null | undefined, maxFractionDigits = 0): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  return new Intl.NumberFormat("fr-FR", { maximumFractionDigits: maxFractionDigits }).format(value);
}

export function formatPercent(value: number | null | undefined, maxFractionDigits = 1): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  return `${formatNumber(value, maxFractionDigits)} %`;
}

export function formatDuration(seconds: number | null | undefined): string {
  if (seconds === null || seconds === undefined || !Number.isFinite(seconds) || seconds <= 0) {
    return "0 min";
  }
  const totalMinutes = Math.round(seconds / 60);
  if (totalMinutes < 60) return `${totalMinutes} min`;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return minutes === 0 ? `${hours} h` : `${hours} h ${String(minutes).padStart(2, "0")}`;
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export type TrendDirection = "up" | "down" | "flat";

export type Trend = {
  direction: TrendDirection;
  delta: number;
  percent: number | null;
};

export function computeTrend(
  current: number | null | undefined,
  previous: number | null | undefined,
): Trend | null {
  if (
    current === null ||
    current === undefined ||
    previous === null ||
    previous === undefined ||
    !Number.isFinite(current) ||
    !Number.isFinite(previous)
  ) {
    return null;
  }
  const delta = current - previous;
  const direction: TrendDirection = Math.abs(delta) < 0.0001 ? "flat" : delta > 0 ? "up" : "down";
  const percent = previous === 0 ? null : Math.round((delta / Math.abs(previous)) * 1000) / 10;
  return { direction, delta, percent };
}

export type PeriodKey = "30" | "90" | "365";

export const PERIODS: { value: PeriodKey; label: string }[] = [
  { value: "30", label: "30 derniers jours" },
  { value: "90", label: "90 derniers jours" },
  { value: "365", label: "12 derniers mois" },
];

export function periodLabel(period: PeriodKey): string {
  return PERIODS.find((item) => item.value === period)?.label ?? "la période sélectionnée";
}

export function comparisonLabel(period: PeriodKey): string {
  const days = Number(period);
  if (days === 365) return "vs les 12 mois précédents";
  if (days === 90) return "vs les 90 jours précédents";
  return "vs les 30 jours précédents";
}

export type DateWindow = { start: number; end: number };

export function periodWindows(
  period: PeriodKey,
  now: number = Date.now(),
): { current: DateWindow; previous: DateWindow } {
  const span = Number(period) * 24 * 60 * 60 * 1000;
  return {
    current: { start: now - span, end: now },
    previous: { start: now - 2 * span, end: now - span },
  };
}

export function withinWindow(value: string | null | undefined, window: DateWindow): boolean {
  if (!value) return false;
  const time = new Date(value).getTime();
  return Number.isFinite(time) && time >= window.start && time <= window.end;
}

export type HistoryLike = {
  completed_at: string | null;
  correct_count?: number | null;
  total_questions?: number | null;
  time_spent_seconds?: number | null;
};

export type HistoryAggregate = {
  sessions: number;
  correctAnswers: number;
  totalQuestions: number;
  studySeconds: number;
  successRate: number | null;
};

export function aggregateHistory(items: HistoryLike[], window: DateWindow): HistoryAggregate {
  let sessions = 0;
  let correctAnswers = 0;
  let totalQuestions = 0;
  let studySeconds = 0;

  for (const item of items) {
    if (!withinWindow(item.completed_at, window)) continue;
    sessions += 1;
    correctAnswers += item.correct_count ?? 0;
    totalQuestions += item.total_questions ?? 0;
    studySeconds += item.time_spent_seconds ?? 0;
  }

  return {
    sessions,
    correctAnswers,
    totalQuestions,
    studySeconds,
    successRate: totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100 : null,
  };
}

export type Settled<T> =
  | { ok: true; value: T }
  | { ok: false; error: string; status: number | null };

export async function settle<T>(promise: Promise<T>): Promise<Settled<T>> {
  try {
    return { ok: true, value: await promise };
  } catch (error) {
    const status = error instanceof ApiError ? error.status : null;
    const message = error instanceof Error ? error.message : "Erreur inconnue.";
    return { ok: false, error: message, status };
  }
}

export function isForbidden<T>(result: Settled<T>): boolean {
  return !result.ok && result.status === 403;
}

export function firstError(...results: Settled<unknown>[]): string | null {
  for (const result of results) {
    if (!result.ok) return result.error;
  }
  return null;
}
