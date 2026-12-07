import { useCallback, useState } from "react";
import { Link } from "react-router";
import {
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  Clock,
  FileQuestion,
  RefreshCw,
  Sparkles,
  Stethoscope,
  TrendingUp,
} from "lucide-react";
import { Badge, Button, Card } from "../../../components/ui/Primitives";
import { PageHeader } from "../../../components/dashboard/Common";
import { EmptyState } from "../../../components/ui/EmptyState";
import { KpiCard, type KpiState } from "../../../components/dashboard/KpiCard";
import { LibraryHighlights } from "../../../components/library/LibraryHighlights";
import { useAuthStore } from "../../../store/authStore";
import { usePollingResource } from "../../../hooks/usePollingResource";
import { progressService } from "../../../services/progressService";
import { flashcardsService } from "../../../services/flashcardsService";
import { qcmService } from "../../../services/qcmService";
import { clinicalCasesService } from "../../../services/clinicalCasesService";
import {
  PERIODS,
  aggregateHistory,
  comparisonLabel,
  computeTrend,
  firstError,
  formatDateTime,
  formatDuration,
  formatNumber,
  formatPercent,
  periodLabel,
  periodWindows,
  settle,
  type PeriodKey,
} from "../../../lib/kpi";

const HISTORY_PAGE_SIZE = 100;

export function StudentHome() {
  const user = useAuthStore((s) => s.user)!;
  const [period, setPeriod] = useState<PeriodKey>("30");

  const loader = useCallback(async () => {
    const [summary, flashcards, qcm, cases, historyFirst] = await Promise.all([
      settle(progressService.getSummary()),
      settle(flashcardsService.reviewsToday()),
      settle(qcmService.listSessions(100, 1)),
      settle(clinicalCasesService.listAttempts(100, 1)),
      settle(progressService.getHistoryPage({ per_page: HISTORY_PAGE_SIZE, page: 1 })),
    ]);

    const historySecond =
      historyFirst.ok && historyFirst.value.meta.last_page > 1
        ? await settle(
            progressService.getHistoryPage({ per_page: HISTORY_PAGE_SIZE, page: 2 }),
          )
        : null;

    return { summary, flashcards, qcm, cases, historyFirst, historySecond };
  }, []);

  const resource = usePollingResource(loader, { intervalMs: 120_000 });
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

  const summaryValue = data?.summary.ok ? data.summary.value : null;
  const qcmList = data?.qcm.ok ? data.qcm.value.data.slice(0, 5) : [];
  const caseList = data?.cases.ok ? data.cases.value.data.slice(0, 5) : [];

  const stateOf = (
    result: { ok: boolean; status?: number | null } | null | undefined,
  ): KpiState => {
    if (!data || !result) return "loading";
    if (result.ok) return "ready";
    return result.status === 403 ? "forbidden" : "error";
  };

  const allFailed =
    Boolean(data) &&
    [data!.summary, data!.historyFirst, data!.flashcards, data!.qcm, data!.cases].every(
      (result) => !result.ok,
    );
  const bannerMessage =
    resource.error ??
    (allFailed && data
      ? firstError(data.summary, data.historyFirst, data.flashcards, data.qcm, data.cases)
      : null);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Tableau de bord"
        title={`Bonjour ${user.name.split(" ")[0]}, prêt(e) à avancer ?`}
        description="Tes indicateurs sont calculés à partir de ton activité réelle enregistrée sur le serveur Mina."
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
              title="Actualiser les données"
            >
              <RefreshCw
                size={14}
                className={resource.isRefreshing ? "animate-spin" : ""}
              />
            </Button>
          </div>
        }
      />

      {bannerMessage && (
        <Card className="!border-red-200 bg-red-50/50 p-4 dark:!border-red-500/20 dark:bg-red-500/10">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-bold text-red-600 dark:text-red-400">{bannerMessage}</p>
            <Button size="sm" variant="secondary" onClick={() => void resource.refresh()}>
              Réessayer
            </Button>
          </div>
        </Card>
      )}

      <LibraryHighlights />

      {resource.lastUpdated && (
        <p className="-mt-3 text-[11px] font-semibold text-slate-400">
          Dernière actualisation : {resource.lastUpdated.toLocaleTimeString("fr-FR")}
        </p>
      )}

      <section aria-label="Performance sur la période" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-extrabold text-ink dark:text-white">
            Performance · {periodLabel(period)}
          </h2>
          {resource.isRefreshing && (
            <span className="text-[11px] font-semibold text-slate-400">Actualisation…</span>
          )}
        </div>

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
            hint={`QCM complétés sur ${periodLabel(period)}`}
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
            hint="Temps cumulé des sessions complétées"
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

      <section aria-label="À faire aujourd'hui" className="grid gap-4 sm:grid-cols-3">
        <KpiCard
          label="Flashcards à réviser aujourd'hui"
          icon={<Brain size={18} />}
          value={
            data?.flashcards.ok ? formatNumber(data.flashcards.value.length) : null
          }
          unit="carte(s)"
          state={stateOf(data?.flashcards)}
          hint="Échéances du jour"
          tone="violet"
          error={data && !data.flashcards.ok ? data.flashcards.error : undefined}
          onRetry={() => void resource.refresh()}
          footer={
            <Link
              to="/app/student/flashcards"
              className="inline-flex items-center text-xs font-bold text-mina hover:underline"
            >
              Réviser maintenant <ArrowRight size={12} className="ml-1" />
            </Link>
          }
        />
        <KpiCard
          label="Sessions QCM (total)"
          icon={<FileQuestion size={18} />}
          value={data?.qcm.ok ? formatNumber(data.qcm.value.meta.total) : null}
          unit="session(s)"
          state={stateOf(data?.qcm)}
          hint="Toutes sessions confondues"
          tone="teal"
          error={data && !data.qcm.ok ? data.qcm.error : undefined}
          onRetry={() => void resource.refresh()}
          footer={
            <Link
              to="/app/student/qcm"
              className="inline-flex items-center text-xs font-bold text-mina hover:underline"
            >
              S'entraîner <ArrowRight size={12} className="ml-1" />
            </Link>
          }
        />
        <KpiCard
          label="Cas cliniques (total)"
          icon={<Stethoscope size={18} />}
          value={data?.cases.ok ? formatNumber(data.cases.value.meta.total) : null}
          unit="tentative(s)"
          state={stateOf(data?.cases)}
          hint="Toutes tentatives confondues"
          tone="care"
          error={data && !data.cases.ok ? data.cases.error : undefined}
          onRetry={() => void resource.refresh()}
          footer={
            <Link
              to="/app/student/cas"
              className="inline-flex items-center text-xs font-bold text-care hover:underline"
            >
              Diagnostiquer <ArrowRight size={12} className="ml-1" />
            </Link>
          }
        />
      </section>

      <Card className="border-mina/30 bg-gradient-to-r from-mina/10 via-teal-50/50 to-transparent p-6 dark:from-mina/20 dark:via-panel dark:to-panel">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Sparkles size={18} className="text-mina" />
              <h3 className="font-extrabold text-slate-900 dark:text-white">
                Prêt pour la session d'étude du jour ?
              </h3>
            </div>
            <p className="text-xs leading-5 text-slate-600 dark:text-slate-300">
              {summaryValue && summaryValue.sessions_count > 0
                ? `Tu as déjà complété ${formatNumber(
                    summaryValue.sessions_count,
                  )} session(s) pour un taux de réussite global de ${formatPercent(
                    summaryValue.success_rate,
                  )}.`
                : "Commence par une session de QCM ou un cas clinique pour alimenter tes indicateurs."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link to="/app/student/cours">
              <Button variant="secondary" size="sm">
                <BookOpen size={14} className="mr-1.5" />
                Cours
              </Button>
            </Link>
            <Link to="/app/student/qcm">
              <Button variant="primary" size="sm">
                <FileQuestion size={14} className="mr-1.5" />
                Lancer un QCM
              </Button>
            </Link>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between border-b border-line pb-3 dark:border-white/10">
            <div className="flex items-center gap-2">
              <FileQuestion size={18} className="text-mina" />
              <h3 className="text-sm font-extrabold">Dernières sessions QCM</h3>
            </div>
            <Link to="/app/student/qcm" className="text-xs font-bold text-mina hover:underline">
              Tout voir
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            {!data?.qcm.ok ? (
              <p className="py-6 text-center text-xs font-bold text-slate-400">
                {data && !data.qcm.ok ? data.qcm.error : "Chargement…"}
              </p>
            ) : qcmList.length === 0 ? (
              <EmptyState
                icon={<FileQuestion size={20} />}
                title="Aucune session récente"
                description="Lance ton premier entraînement QCM pour évaluer tes connaissances."
              />
            ) : (
              qcmList.map((session) => (
                <div
                  key={session.id}
                  className="flex items-center justify-between rounded-xl border border-line bg-slate-50/50 p-3.5 dark:border-white/5 dark:bg-white/5"
                >
                  <div className="space-y-0.5">
                    <p className="text-xs font-extrabold">
                      Session #{session.id}
                      {session.subject?.name ? ` · ${session.subject.name}` : ""}
                    </p>
                    <p className="text-[11px] font-semibold text-slate-400">
                      {formatDateTime(session.created_at)}
                    </p>
                  </div>
                  {session.completed_at ? (
                    <Badge tone="teal">
                      <CheckCircle2 size={12} className="mr-1" />
                      {session.score === null ? "Score indisponible" : `Score : ${formatPercent(session.score, 0)}`}
                    </Badge>
                  ) : (
                    <Badge tone="amber">En cours</Badge>
                  )}
                </div>
              ))
            )}
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between border-b border-line pb-3 dark:border-white/10">
            <div className="flex items-center gap-2">
              <Stethoscope size={18} className="text-care" />
              <h3 className="text-sm font-extrabold">Cas cliniques récents</h3>
            </div>
            <Link to="/app/student/cas" className="text-xs font-bold text-care hover:underline">
              Tout voir
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            {!data?.cases.ok ? (
              <p className="py-6 text-center text-xs font-bold text-slate-400">
                {data && !data.cases.ok ? data.cases.error : "Chargement…"}
              </p>
            ) : caseList.length === 0 ? (
              <EmptyState
                icon={<Stethoscope size={20} />}
                title="Aucun cas clinique démarré"
                description="Entraîne-toi sur des situations réelles guidées pas-à-pas."
              />
            ) : (
              caseList.map((attempt) => (
                <div
                  key={attempt.id}
                  className="flex items-center justify-between rounded-xl border border-line bg-slate-50/50 p-3.5 dark:border-white/5 dark:bg-white/5"
                >
                  <div className="space-y-0.5">
                    <p className="text-xs font-extrabold">
                      {attempt.clinical_case?.title ?? `Cas clinique #${attempt.id}`}
                    </p>
                    <p className="text-[11px] font-semibold text-slate-400">
                      {formatDateTime(attempt.created_at)}
                    </p>
                  </div>
                  {attempt.completed_at ? (
                    <Badge tone="teal">Complété</Badge>
                  ) : (
                    <Badge tone="amber">
                      <Clock size={12} className="mr-1" />
                      Étape {attempt.current_step ?? 1}
                    </Badge>
                  )}
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
