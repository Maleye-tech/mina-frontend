import { useCallback, useState } from "react";
import {
  AlertCircle,
  Award,
  BarChart3,
  Calendar,
  CheckCircle2,
  Clock,
  FileQuestion,
  Lightbulb,
  RefreshCw,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import { Badge, Button, Card } from "../../../components/ui/Primitives";
import { PageHeader } from "../../../components/dashboard/Common";
import { EmptyState } from "../../../components/ui/EmptyState";
import { KpiCard, type KpiState } from "../../../components/dashboard/KpiCard";
import { usePollingResource } from "../../../hooks/usePollingResource";
import { progressService } from "../../../services/progressService";
import {
  PERIODS,
  aggregateHistory,
  comparisonLabel,
  computeTrend,
  formatDateTime,
  formatDuration,
  formatNumber,
  formatPercent,
  periodLabel,
  periodWindows,
  settle,
  withinWindow,
  type PeriodKey,
} from "../../../lib/kpi";
import type { ProgressWeakPoint } from "../../../types/progress";

const HISTORY_PAGE_SIZE = 100;
const WEAK_POINTS_LIMIT = 50;

const difficultyLabels: Record<string, string> = {
  easy: "Facile",
  medium: "Moyen",
  hard: "Difficile",
};

function difficultyTone(difficulty: string | null): "teal" | "amber" | "red" | "slate" {
  if (difficulty === "easy") return "teal";
  if (difficulty === "medium") return "amber";
  if (difficulty === "hard") return "red";
  return "slate";
}

function scoreTone(score: number | null): "teal" | "amber" | "red" | "slate" {
  if (score === null) return "slate";
  if (score >= 70) return "teal";
  if (score >= 50) return "amber";
  return "red";
}

export function ProgressPage() {
  const [period, setPeriod] = useState<PeriodKey>("30");
  const [subjectFilter, setSubjectFilter] = useState<"all" | number>("all");
  const [activeTab, setActiveTab] = useState<"overview" | "weak_points" | "history">("overview");

  const loader = useCallback(async () => {
    const [summary, stats, weakPoints, historyFirst] = await Promise.all([
      settle(progressService.getSummary()),
      settle(progressService.getSubjectStats()),
      settle(progressService.getWeakPoints(WEAK_POINTS_LIMIT)),
      settle(progressService.getHistoryPage({ per_page: HISTORY_PAGE_SIZE, page: 1 })),
    ]);

    const historySecond =
      historyFirst.ok && historyFirst.value.meta.last_page > 1
        ? await settle(
            progressService.getHistoryPage({ per_page: HISTORY_PAGE_SIZE, page: 2 }),
          )
        : null;

    return { summary, stats, weakPoints, historyFirst, historySecond };
  }, []);

  const resource = usePollingResource(loader, { intervalMs: 180_000 });
  const data = resource.data;

  const historyItems = data
    ? [
        ...(data.historyFirst.ok ? data.historyFirst.value.data : []),
        ...(data.historySecond?.ok ? data.historySecond.value.data : []),
      ]
    : [];

  const historyTotal = data?.historyFirst.ok ? data.historyFirst.value.meta.total : 0;
  const historyTruncated = Boolean(data) && historyTotal > historyItems.length;

  const windows = periodWindows(period);
  const current = aggregateHistory(historyItems, windows.current);
  const previous = aggregateHistory(historyItems, windows.previous);

  const historyState: KpiState = !data
    ? "loading"
    : data.historyFirst.ok
      ? "ready"
      : data.historyFirst.status === 403
        ? "forbidden"
        : "error";
  const historyError = data && !data.historyFirst.ok ? data.historyFirst.error : undefined;

  const summaryState: KpiState = !data
    ? "loading"
    : data.summary.ok
      ? "ready"
      : data.summary.status === 403
        ? "forbidden"
        : "error";
  const summaryError = data && !data.summary.ok ? data.summary.error : undefined;
  const summary = data?.summary.ok ? data.summary.value : null;

  const weakState: KpiState = !data
    ? "loading"
    : data.weakPoints.ok
      ? "ready"
      : data.weakPoints.status === 403
        ? "forbidden"
        : "error";
  const weakPoints: ProgressWeakPoint[] = data?.weakPoints.ok ? data.weakPoints.value : [];

  const subjectStats = data?.stats.ok ? data.stats.value : [];
  const statsState: KpiState = !data
    ? "loading"
    : data.stats.ok
      ? "ready"
      : data.stats.status === 403
        ? "forbidden"
        : "error";
  const statsError = data && !data.stats.ok ? data.stats.error : undefined;

  const subjectOptions = new Map<number, string>();
  for (const stat of subjectStats) {
    if (stat.subject) subjectOptions.set(stat.subject.id, stat.subject.name);
  }
  for (const item of historyItems) {
    if (item.subject) subjectOptions.set(item.subject.id, item.subject.name);
  }

  const filteredHistory = historyItems.filter((item) => {
    if (!withinWindow(item.completed_at, windows.current)) return false;
    if (subjectFilter === "all") return true;
    return item.subject?.id === subjectFilter;
  });

  const weakPointsLabel =
    weakPoints.length >= WEAK_POINTS_LIMIT
      ? `${formatNumber(weakPoints.length)}+`
      : formatNumber(weakPoints.length);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Analyse & Performance"
        title="Ma progression d'études"
        description="Indicateurs calculés à partir de tes sessions QCM complétées, avec comparaison à la période précédente."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl border border-line p-0.5 dark:border-white/10">
              {PERIODS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={period === option.value}
                  onClick={() => setPeriod(option.value)}
                  className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
                    period === option.value
                      ? "bg-mina text-white"
                      : "text-slate-500 hover:text-mina dark:text-slate-400"
                  }`}
                >
                  {option.value === "365" ? "12 mois" : `${option.value} j`}
                </button>
              ))}
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => void resource.refresh()}
              disabled={resource.isRefreshing}
            >
              <RefreshCw size={14} className={resource.isRefreshing ? "animate-spin" : "mr-1.5"} />
              Actualiser
            </Button>
          </div>
        }
      />

      {resource.lastUpdated && (
        <p className="-mt-3 text-[11px] font-semibold text-slate-400">
          Dernière actualisation : {resource.lastUpdated.toLocaleTimeString("fr-FR")}
        </p>
      )}

      <section aria-label="Performance sur la période" className="space-y-3">
        <h2 className="text-sm font-extrabold text-ink dark:text-white">
          Performance · {periodLabel(period)}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            label="Taux de réussite"
            icon={<TrendingUp size={18} />}
            value={current.successRate === null ? null : formatPercent(current.successRate)}
            state={historyState}
            hint={`${formatNumber(current.correctAnswers)} bonnes réponses sur ${formatNumber(
              current.totalQuestions,
            )}`}
            tone="teal"
            trend={computeTrend(current.successRate, previous.successRate)}
            trendLabel={comparisonLabel(period)}
            periodLabel={periodLabel(period)}
            error={historyError}
            onRetry={() => void resource.refresh()}
          />
          <KpiCard
            label="Sessions terminées"
            icon={<CheckCircle2 size={18} />}
            value={formatNumber(current.sessions)}
            unit="session(s)"
            state={historyState}
            hint="QCM complétés"
            tone="violet"
            trend={computeTrend(current.sessions, previous.sessions)}
            trendLabel={comparisonLabel(period)}
            periodLabel={periodLabel(period)}
            error={historyError}
            onRetry={() => void resource.refresh()}
          />
          <KpiCard
            label="Temps d'étude"
            icon={<Clock size={18} />}
            value={formatDuration(current.studySeconds)}
            state={historyState}
            hint="Temps cumulé des sessions"
            tone="amber"
            trend={computeTrend(current.studySeconds, previous.studySeconds)}
            trendLabel={comparisonLabel(period)}
            periodLabel={periodLabel(period)}
            error={historyError}
            onRetry={() => void resource.refresh()}
          />
          <KpiCard
            label="Questions traitées"
            icon={<FileQuestion size={18} />}
            value={formatNumber(current.totalQuestions)}
            unit="question(s)"
            state={historyState}
            hint={`${formatNumber(current.correctAnswers)} réponses correctes`}
            tone="slate"
            trend={computeTrend(current.totalQuestions, previous.totalQuestions)}
            trendLabel={comparisonLabel(period)}
            periodLabel={periodLabel(period)}
            error={historyError}
            onRetry={() => void resource.refresh()}
          />
        </div>
        {historyTruncated && (
          <p className="text-[11px] font-semibold text-amber-600 dark:text-amber-300">
            Analyse limitée aux {formatNumber(historyItems.length)} sessions les plus récentes
            (total disponible : {formatNumber(historyTotal)}). Les périodes longues peuvent être
            incomplètes.
          </p>
        )}
      </section>

      <section aria-label="Repères globaux" className="space-y-3">
        <h2 className="text-sm font-extrabold text-ink dark:text-white">Depuis le début</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            label="Score moyen global"
            icon={<BarChart3 size={18} />}
            value={
              summary && summary.average_score !== null
                ? formatPercent(summary.average_score)
                : null
            }
            state={summaryState}
            hint="Moyenne des scores des sessions complétées"
            tone="teal"
            error={summaryError}
            onRetry={() => void resource.refresh()}
          />
          <KpiCard
            label="Meilleur score"
            icon={<Award size={18} />}
            value={
              summary && summary.best_score !== null ? formatPercent(summary.best_score) : null
            }
            state={summaryState}
            hint="Meilleure session enregistrée"
            tone="violet"
            error={summaryError}
            onRetry={() => void resource.refresh()}
          />
          <KpiCard
            label="Points à renforcer"
            icon={<AlertCircle size={18} />}
            value={weakState === "ready" ? weakPointsLabel : null}
            unit="question(s)"
            state={weakState}
            hint="Questions les plus échouées (max 50)"
            tone="red"
            error={data && !data.weakPoints.ok ? data.weakPoints.error : undefined}
            onRetry={() => void resource.refresh()}
          />
          <KpiCard
            label="Sessions complétées"
            icon={<Target size={18} />}
            value={summary ? formatNumber(summary.sessions_count) : null}
            unit="session(s)"
            state={summaryState}
            hint={`${formatNumber(summary?.correct_answers ?? 0)} réponses correctes au total`}
            tone="slate"
            error={summaryError}
            onRetry={() => void resource.refresh()}
          />
        </div>
      </section>

      <div className="flex flex-wrap gap-2 border-b border-line pb-3 dark:border-white/10">
        <Button
          size="sm"
          variant={activeTab === "overview" ? "primary" : "secondary"}
          onClick={() => setActiveTab("overview")}
        >
          <BarChart3 size={14} className="mr-1.5" />
          Vue d'ensemble par matière
        </Button>
        <Button
          size="sm"
          variant={activeTab === "weak_points" ? "primary" : "secondary"}
          onClick={() => setActiveTab("weak_points")}
        >
          <Lightbulb size={14} className="mr-1.5" />
          Points faibles ({weakState === "ready" ? weakPointsLabel : "—"})
        </Button>
        <Button
          size="sm"
          variant={activeTab === "history" ? "primary" : "secondary"}
          onClick={() => setActiveTab("history")}
        >
          <Calendar size={14} className="mr-1.5" />
          Historique détaillé
        </Button>
      </div>

      {activeTab === "overview" && (
        <Card className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-4 dark:border-white/10">
            <div className="flex items-center gap-2">
              <BarChart3 size={18} className="text-mina" />
              <h3 className="text-sm font-extrabold">Matières & Répartition</h3>
            </div>
            <span className="text-xs font-bold text-slate-400">
              {subjectStats.length} matière(s) pratiquée(s)
            </span>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {statsState === "loading" ? (
              <p className="py-6 text-center text-xs font-bold text-slate-400">Chargement…</p>
            ) : statsState !== "ready" ? (
              <p className="py-6 text-center text-xs font-bold text-slate-400">
                {statsError ?? "Statistiques indisponibles."}
              </p>
            ) : subjectStats.length === 0 ? (
              <EmptyState
                icon={<BarChart3 size={24} />}
                title="Aucune donnée par matière"
                description="Complète une session de QCM pour voir apparaître tes résultats par matière."
              />
            ) : (
              subjectStats.map((stat) => {
                const rate = stat.success_rate;
                const width = rate === null ? 0 : Math.max(3, Math.min(100, rate));
                const barColor =
                  rate === null
                    ? "bg-slate-300 dark:bg-white/20"
                    : rate >= 70
                      ? "bg-mina"
                      : rate >= 50
                        ? "bg-amber-500"
                        : "bg-red-500";
                return (
                  <div
                    key={stat.subject_id ?? stat.subject?.id ?? stat.subject?.name ?? "inconnue"}
                    className="rounded-xl border border-line bg-slate-50/50 p-3.5 dark:border-white/5 dark:bg-white/5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-extrabold">
                        {stat.subject?.name ?? "Matière inconnue"}
                      </p>
                      <span className="text-xs font-bold text-mina">
                        {rate === null ? "—" : formatPercent(rate)}
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                      <div className={`h-full ${barColor}`} style={{ width: `${width}%` }} />
                    </div>
                    <p className="mt-2 text-[10px] font-semibold text-slate-400">
                      {formatNumber(stat.sessions_count)} session(s) ·{" "}
                      {stat.average_score === null
                        ? "score moyen indisponible"
                        : `score moyen ${formatPercent(stat.average_score)}`}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        </Card>
      )}

      {activeTab === "weak_points" && (
        <Card className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-4 dark:border-white/10">
            <div className="flex items-center gap-2">
              <Lightbulb size={18} className="text-amber-500" />
              <h3 className="text-sm font-extrabold">Axes d'amélioration prioritaires</h3>
            </div>
            <span className="text-xs font-bold text-slate-400">
              Réponses incorrectes répétées (toutes périodes)
            </span>
          </div>

          <div className="mt-4 space-y-3">
            {weakState === "loading" ? (
              <p className="py-6 text-center text-xs font-bold text-slate-400">Chargement…</p>
            ) : weakState !== "ready" ? (
              <p className="py-6 text-center text-xs font-bold text-slate-400">
                {data && !data.weakPoints.ok ? data.weakPoints.error : "Points faibles indisponibles."}
              </p>
            ) : weakPoints.length === 0 ? (
              <EmptyState
                icon={<Sparkles size={24} />}
                title="Aucun point faible détecté"
                description="Continue tes entraînements réguliers pour consolider tes scores."
              />
            ) : (
              weakPoints.map((weakPoint) => (
                <div
                  key={weakPoint.question_id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-line bg-slate-50/50 p-4 dark:border-white/5 dark:bg-white/5 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="red">
                        {formatNumber(weakPoint.failure_count)} échec(s)
                      </Badge>
                      {weakPoint.question?.subject && (
                        <Badge tone="slate">{weakPoint.question.subject.name}</Badge>
                      )}
                      {weakPoint.question?.difficulty && (
                        <Badge tone={difficultyTone(weakPoint.question.difficulty)}>
                          {difficultyLabels[weakPoint.question.difficulty] ??
                            weakPoint.question.difficulty}
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs font-extrabold text-ink dark:text-white">
                      {weakPoint.question?.text ?? `Question #${weakPoint.question_id}`}
                    </p>
                    <p className="text-[11px] font-semibold text-slate-400">
                      Dernier échec : {formatDateTime(weakPoint.last_failed_at)}
                    </p>
                  </div>
                  <Button variant="secondary" size="sm">
                    S'entraîner
                  </Button>
                </div>
              ))
            )}
          </div>
        </Card>
      )}

      {activeTab === "history" && (
        <Card className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4 dark:border-white/10">
            <div className="flex items-center gap-2">
              <Calendar size={18} className="text-slate-500" />
              <h3 className="text-sm font-extrabold">Historique des sessions</h3>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="sr-only" htmlFor="history-subject">
                Filtrer par matière
              </label>
              <select
                id="history-subject"
                value={subjectFilter}
                onChange={(event) =>
                  setSubjectFilter(
                    event.target.value === "all" ? "all" : Number(event.target.value),
                  )
                }
                className="h-9 rounded-xl border border-line bg-transparent px-3 text-xs font-bold text-slate-600 outline-none focus:border-mina dark:border-white/10 dark:text-slate-300"
              >
                <option value="all">Toutes les matières</option>
                {[...subjectOptions.entries()].map(([id, name]) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
              <span className="text-xs font-bold text-slate-400">
                {formatNumber(filteredHistory.length)} session(s)
              </span>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {historyState === "loading" ? (
              <p className="py-6 text-center text-xs font-bold text-slate-400">Chargement…</p>
            ) : historyState !== "ready" ? (
              <p className="py-6 text-center text-xs font-bold text-slate-400">
                {historyError ?? "Historique indisponible."}
              </p>
            ) : filteredHistory.length === 0 ? (
              <EmptyState
                icon={<Award size={24} />}
                title="Aucune session sur cette période"
                description="Change de période ou de matière, ou complète une nouvelle session QCM."
              />
            ) : (
              filteredHistory.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line p-3.5 dark:border-white/5"
                >
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="teal">QCM</Badge>
                      <p className="text-xs font-extrabold">
                        Session #{item.id}
                        {item.subject?.name ? ` · ${item.subject.name}` : ""}
                      </p>
                      {item.level?.name && <Badge tone="slate">{item.level.name}</Badge>}
                    </div>
                    <p className="text-[11px] font-semibold text-slate-400">
                      {formatDateTime(item.completed_at)} ·{" "}
                      {formatNumber(item.correct_count)}/{formatNumber(item.total_questions)}{" "}
                      correcte(s) · {formatDuration(item.time_spent_seconds)}
                    </p>
                  </div>
                  <Badge tone={scoreTone(item.score)}>
                    Score : {item.score === null ? "—" : formatPercent(item.score, 0)}
                  </Badge>
                </div>
              ))
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
