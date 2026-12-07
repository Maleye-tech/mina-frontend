import type { ReactNode } from "react";
import { AlertTriangle, ArrowDownRight, ArrowUpRight, Lock, Minus, RefreshCw } from "lucide-react";
import { Card } from "../ui/Primitives";
import type { Trend } from "../../lib/kpi";

export type KpiTone = "teal" | "amber" | "violet" | "red" | "care" | "slate";

export type KpiState = "ready" | "loading" | "error" | "forbidden" | "unavailable";

const toneStyles: Record<KpiTone, string> = {
  teal: "bg-teal-50 text-mina dark:bg-teal-400/10 dark:text-teal-300",
  amber: "bg-amber-50 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300",
  violet: "bg-violet-50 text-violet-700 dark:bg-violet-400/10 dark:text-violet-300",
  red: "bg-red-50 text-red-700 dark:bg-red-400/10 dark:text-red-300",
  care: "bg-violet-50 text-care dark:bg-violet-400/10 dark:text-violet-300",
  slate: "bg-slate-100 text-slate-600 dark:bg-white/8 dark:text-slate-300",
};

function trendTone(
  trend: Trend,
  positiveWhen: "up" | "down" | "neutral",
): { className: string; Icon: typeof Minus } {
  if (trend.direction === "flat" || positiveWhen === "neutral") {
    return {
      className: "bg-slate-100 text-slate-600 dark:bg-white/8 dark:text-slate-300",
      Icon: Minus,
    };
  }
  const isPositive = (trend.direction === "up") === (positiveWhen === "up");
  if (isPositive) {
    return {
      className: "bg-teal-50 text-teal-700 dark:bg-teal-400/10 dark:text-teal-300",
      Icon: trend.direction === "up" ? ArrowUpRight : ArrowDownRight,
    };
  }
  return {
    className: "bg-red-50 text-red-700 dark:bg-red-400/10 dark:text-red-300",
    Icon: trend.direction === "up" ? ArrowUpRight : ArrowDownRight,
  };
}

function formatTrendValue(trend: Trend): string {
  if (trend.percent !== null) {
    const sign = trend.percent > 0 ? "+" : "";
    return `${sign}${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 }).format(
      trend.percent,
    )} %`;
  }
  const sign = trend.delta > 0 ? "+" : "";
  return `${sign}${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(trend.delta)}`;
}

type KpiCardProps = {
  label: string;
  icon: ReactNode;
  value: string | null;
  unit?: string;
  state?: KpiState;
  hint?: string;
  tone?: KpiTone;
  trend?: Trend | null;
  trendLabel?: string;
  positiveWhen?: "up" | "down" | "neutral";
  periodLabel?: string;
  error?: string | null;
  onRetry?: () => void;
  footer?: ReactNode;
};

export function KpiCard({
  label,
  icon,
  value,
  unit,
  state = "ready",
  hint,
  tone = "teal",
  trend,
  trendLabel,
  positiveWhen = "up",
  periodLabel,
  error,
  onRetry,
  footer,
}: KpiCardProps) {
  const showValue = state === "ready" || state === "unavailable";
  const hasValue = value !== null && value !== "—";
  const toneStyle = trend ? trendTone(trend, positiveWhen) : null;

  return (
    <Card className="flex h-full flex-col gap-4 p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-bold text-slate-500 dark:text-slate-400">{label}</p>
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${toneStyles[tone]}`}
          aria-hidden
        >
          {icon}
        </span>
      </div>

      <div>
        {state === "loading" ? (
          <span
            className="mt-1 inline-block h-8 w-24 animate-pulse rounded-lg bg-slate-200 dark:bg-white/10"
            aria-hidden
          />
        ) : state === "error" ? (
          <div className="flex items-center gap-2 text-sm font-bold text-red-600 dark:text-red-400">
            <AlertTriangle size={16} />
            Indisponible
          </div>
        ) : state === "forbidden" ? (
          <div className="flex items-center gap-2 text-sm font-bold text-slate-500 dark:text-slate-400">
            <Lock size={16} />
            Accès restreint
          </div>
        ) : (
          <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-1">
            <span className="text-2xl font-extrabold tracking-tight text-ink dark:text-white">
              {value ?? "—"}
            </span>
            {unit && hasValue && (
              <span className="text-xs font-bold text-slate-400">{unit}</span>
            )}
          </div>
        )}

        {state === "ready" && hint && (
          <p className="mt-1 text-[11px] font-semibold text-slate-400">{hint}</p>
        )}
        {state === "unavailable" && (
          <p className="mt-1 text-[11px] font-semibold text-slate-400">
            {hint ?? "Donnée non disponible pour le moment."}
          </p>
        )}
        {state === "error" && (
          <p className="mt-1 line-clamp-2 text-[11px] font-semibold text-red-500/80 dark:text-red-300/80">
            {error || "Impossible de récupérer cette donnée."}
          </p>
        )}
      </div>

      <div className="mt-auto space-y-2">
        {trend && state === "ready" && toneStyle && (
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-extrabold ${toneStyle.className}`}
            >
              <toneStyle.Icon size={12} />
              {formatTrendValue(trend)}
            </span>
            {trendLabel && (
              <span className="text-[11px] font-semibold text-slate-400">{trendLabel}</span>
            )}
          </div>
        )}
        {periodLabel && <p className="text-[10px] font-semibold text-slate-400">{periodLabel}</p>}
        {footer}
        {state === "error" && onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1 text-[11px] font-bold text-mina hover:underline"
          >
            <RefreshCw size={11} /> Réessayer
          </button>
        )}
      </div>
    </Card>
  );
}
