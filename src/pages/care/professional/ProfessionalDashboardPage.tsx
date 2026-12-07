import { useCallback } from "react";
import {
  ArrowRight,
  Bell,
  CalendarDays,
  ClipboardCheck,
  MessageCircle,
  Plus,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { Link } from "react-router";
import { careService } from "@/services/careService";
import type { CareAppointment, CareProfessional, CareUrgentAlert } from "@/types/care";
import type { Paginated } from "@/types/api";
import { Badge, Button, Card } from "@/components/ui/Primitives";
import { KpiCard, type KpiState } from "@/components/dashboard/KpiCard";
import { usePollingResource } from "@/hooks/usePollingResource";
import { firstError, formatNumber, settle, type Settled } from "@/lib/kpi";
import {
  AppointmentCard,
  CareLoading,
  CarePageHeader,
  EmptyState,
  ErrorBanner,
} from "@/components/care/CarePrimitives";

type AppointmentPage = Paginated<CareAppointment>;
type AlertPage = Paginated<CareUrgentAlert>;

function combinedState(results: Settled<unknown>[]): KpiState {
  if (results.some((result) => !result.ok && result.status === 403)) return "forbidden";
  if (results.some((result) => !result.ok)) return "error";
  return "ready";
}

function pageTotal(result: Settled<{ meta: { total: number } }>): number | null {
  return result.ok ? result.value.meta.total : null;
}

export function ProfessionalDashboardPage() {
  const loader = useCallback(async () => {
    const [profile, requested, pending, proposed, confirmed, completed, alerts, confirmedList] =
      await Promise.all([
        settle(careService.getProfessionalProfile()),
        settle(careService.getProfessionalAppointmentsPage({ status: "requested", per_page: 1 })),
        settle(careService.getProfessionalAppointmentsPage({ status: "pending", per_page: 1 })),
        settle(careService.getProfessionalAppointmentsPage({ status: "proposed", per_page: 1 })),
        settle(careService.getProfessionalAppointmentsPage({ status: "confirmed", per_page: 1 })),
        settle(careService.getProfessionalAppointmentsPage({ status: "completed", per_page: 1 })),
        settle(careService.getProfessionalAlertsPage({ status: "open", per_page: 1 })),
        settle(careService.getProfessionalAppointments({ status: "confirmed", per_page: 50 })),
      ]);

    return {
      profile,
      requested,
      pending,
      proposed,
      confirmed,
      completed,
      alerts,
      confirmedList,
    };
  }, []);

  const resource = usePollingResource(loader, { intervalMs: 120_000 });
  const data = resource.data;

  const profile: CareProfessional | null = data?.profile.ok ? data.profile.value : null;
  const accessDenied = data ? !data.profile.ok && data.profile.status === 403 : false;

  const requestTotals = data
    ? [pageTotal(data.requested), pageTotal(data.pending), pageTotal(data.proposed)]
    : [null, null, null];
  const requestState: KpiState = !data
    ? "loading"
    : combinedState([data.requested, data.pending, data.proposed]);
  const requestError = data
    ? firstError(data.requested, data.pending, data.proposed) ?? undefined
    : undefined;
  const requestValue =
    requestState === "ready" && requestTotals.every((value) => value !== null)
      ? formatNumber(requestTotals.reduce<number>((sum, value) => sum + (value ?? 0), 0))
      : null;
  const requestHint =
    requestTotals.every((value) => value !== null)
      ? `${formatNumber(requestTotals[0])} nouvelle(s) · ${formatNumber(
          requestTotals[1],
        )} en attente · ${formatNumber(requestTotals[2])} proposée(s)`
      : undefined;

  const confirmedState: KpiState = !data
    ? "loading"
    : combinedState([data.confirmed, data.confirmedList]);
  const completedState: KpiState = !data ? "loading" : combinedState([data.completed]);
  const alertsState: KpiState = !data ? "loading" : combinedState([data.alerts]);

  const confirmedTotal = data ? pageTotal(data.confirmed) : null;
  const completedTotal = data ? pageTotal(data.completed) : null;
  const alertsTotal = data ? pageTotal(data.alerts) : null;

  const upcomingAppointments: CareAppointment[] = data?.confirmedList.ok
    ? data.confirmedList.value
        .filter(
          (appointment) =>
            appointment.status === "confirmed" &&
            appointment.scheduled_at !== null &&
            new Date(appointment.scheduled_at).getTime() > Date.now(),
        )
        .sort(
          (left, right) =>
            new Date(left.scheduled_at ?? 0).getTime() -
            new Date(right.scheduled_at ?? 0).getTime(),
        )
    : [];
  const nextAppointments = upcomingAppointments.slice(0, 4);

  const profileNeedsAttention =
    profile !== null && (!profile.is_verified || !profile.has_accepted_charter);
  const bannerError =
    resource.error ??
    (data && !data.profile.ok && data.profile.status !== 403 ? data.profile.error : null);

  return (
    <div className="space-y-6">
      <CarePageHeader
        eyebrow="Espace professionnel"
        title="Tableau de bord"
        description="Indicateurs calculés à partir de tes rendez-vous et alertes enregistrés sur Mina Care."
        actions={
          <>
            <button
              type="button"
              onClick={() => void resource.refresh()}
              disabled={resource.isRefreshing}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-white px-4 text-sm font-bold text-ink hover:border-mina/40 disabled:opacity-60 dark:border-white/10 dark:bg-white/8 dark:text-white"
            >
              <RefreshCw size={16} className={resource.isRefreshing ? "animate-spin" : ""} />
              Actualiser
            </button>
            <Link
              to="/pro/disponibilites"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-white px-4 text-sm font-bold text-ink hover:border-mina/40 dark:border-white/10 dark:bg-white/8 dark:text-white"
            >
              <Plus size={16} /> Disponibilités
            </Link>
            <Link
              to="/pro/onboarding"
              className="inline-flex min-h-11 items-center rounded-xl px-4 text-sm font-bold text-mina hover:bg-teal-50 dark:hover:bg-teal-400/10"
            >
              Mon profil
            </Link>
          </>
        }
      />

      {resource.isInitialLoading ? (
        <CareLoading label="Chargement de ton espace…" />
      ) : (
        <>
          {bannerError && (
            <ErrorBanner message={bannerError} onRetry={() => void resource.refresh()} />
          )}

          {(accessDenied || profileNeedsAttention) && (
            <Card className="border-amber-200 bg-amber-50 dark:border-amber-400/20 dark:bg-amber-400/10">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <ShieldCheck
                    className="mt-0.5 shrink-0 text-amber-700 dark:text-amber-300"
                    size={23}
                  />
                  <div>
                    <h2 className="font-extrabold text-ink dark:text-white">
                      {accessDenied
                        ? "Accès professionnel restreint"
                        : profile && !profile.has_accepted_charter
                          ? "Acceptation de la charte requise"
                          : "Validation du profil requise"}
                    </h2>
                    <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
                      {accessDenied
                        ? "Ton compte ne dispose pas encore des autorisations nécessaires pour consulter les indicateurs professionnels."
                        : profile && !profile.has_accepted_charter
                          ? "Accepte la charte de confidentialité et de déontologie avant d’utiliser les disponibilités, les rendez-vous, la messagerie, les notes et les alertes."
                          : "L’accès aux disponibilités, demandes et alertes s’ouvre après la validation de ton profil par l’équipe administrative. Tu ne peux pas vérifier ton propre profil."}
                    </p>
                  </div>
                </div>
                <Link to="/pro/onboarding" className="shrink-0">
                  <Button>
                    {profile && !profile.has_accepted_charter
                      ? "Accepter la charte"
                      : "Compléter mon profil"}
                  </Button>
                </Link>
              </div>
            </Card>
          )}

          <section aria-label="Résumé de l’activité" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              label="Demandes actives"
              icon={<MessageCircle size={18} />}
              value={requestValue}
              unit="demande(s)"
              state={requestState}
              hint={requestHint}
              tone="amber"
              error={requestError}
              onRetry={() => void resource.refresh()}
            />
            <KpiCard
              label="Rendez-vous confirmés"
              icon={<CalendarDays size={18} />}
              value={
                confirmedState === "ready" && confirmedTotal !== null
                  ? formatNumber(confirmedTotal)
                  : null
              }
              unit="rendez-vous"
              state={confirmedState}
              hint={
                data?.confirmedList.ok
                  ? `${formatNumber(upcomingAppointments.length)}${
                      data.confirmedList.value.length >= 50 ? "+" : ""
                    } à venir`
                  : undefined
              }
              tone="teal"
              error={
                data ? firstError(data.confirmed, data.confirmedList) ?? undefined : undefined
              }
              onRetry={() => void resource.refresh()}
            />
            <KpiCard
              label="Séances terminées"
              icon={<ClipboardCheck size={18} />}
              value={
                completedState === "ready" && completedTotal !== null
                  ? formatNumber(completedTotal)
                  : null
              }
              unit="séance(s)"
              state={completedState}
              hint="Consultations clôturées"
              tone="violet"
              error={data && !data.completed.ok ? data.completed.error : undefined}
              onRetry={() => void resource.refresh()}
            />
            <KpiCard
              label="Alertes ouvertes"
              icon={<Bell size={18} />}
              value={
                alertsState === "ready" && alertsTotal !== null ? formatNumber(alertsTotal) : null
              }
              unit="alerte(s)"
              state={alertsState}
              hint="Situations nécessitant un suivi"
              tone="red"
              error={data && !data.alerts.ok ? data.alerts.error : undefined}
              onRetry={() => void resource.refresh()}
              footer={
                <Link
                  to="/pro/alertes"
                  className="inline-flex items-center text-xs font-bold text-red-600 hover:underline dark:text-red-300"
                >
                  Voir les alertes <ArrowRight size={12} className="ml-1" />
                </Link>
              }
            />
          </section>

          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-ink dark:text-white">
                  Prochains rendez-vous
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Rendez-vous confirmés dont la date est à venir.
                </p>
              </div>
              <Link
                to="/pro/demandes"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-bold text-mina hover:bg-teal-50 dark:hover:bg-teal-400/10"
              >
                Voir les demandes <ArrowRight size={15} />
              </Link>
            </div>

            {!data?.confirmedList.ok ? (
              <Card className="border-red-200 bg-red-50/50 p-4 dark:border-red-500/20 dark:bg-red-500/10">
                <p className="text-xs font-bold text-red-600 dark:text-red-400">
                  {data && !data.confirmedList.ok
                    ? data.confirmedList.error
                    : "Chargement…"}
                </p>
              </Card>
            ) : nextAppointments.length ? (
              <div className="grid gap-4 xl:grid-cols-2">
                {nextAppointments.map((appointment) => (
                  <AppointmentCard
                    key={appointment.id}
                    appointment={appointment}
                    perspective="professional"
                    href={`/pro/rendez-vous/${appointment.id}`}
                  />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<CalendarDays size={22} />}
                title="Aucun rendez-vous à venir"
                description="Les rendez-vous confirmés apparaîtront ici. Consulte tes demandes pour répondre aux étudiants."
                action={
                  <Link to="/pro/demandes">
                    <Button variant="secondary">Consulter les demandes</Button>
                  </Link>
                }
              />
            )}
            {data?.confirmedList.ok && data.confirmedList.value.length >= 50 && (
              <p className="text-[11px] font-semibold text-amber-600 dark:text-amber-300">
                Liste limitée aux 50 rendez-vous confirmés les plus récents ; le compteur KPI reste
                basé sur le total renvoyé par l’API.
              </p>
            )}
          </section>

          <section className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-extrabold text-ink dark:text-white">Accès rapides</h2>
              {profile && (
                <Badge
                  tone={profile.is_verified && profile.has_accepted_charter ? "teal" : "amber"}
                >
                  {!profile.has_accepted_charter
                    ? "Charte à accepter"
                    : profile.is_verified
                      ? "Profil vérifié"
                      : "Profil en attente"}
                </Badge>
              )}
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <Link
                to="/pro/disponibilites"
                className="rounded-[22px] border border-line bg-white p-5 shadow-card transition hover:border-mina/40 dark:border-white/8 dark:bg-panel"
              >
                <CalendarDays className="text-mina" size={21} />
                <h3 className="mt-3 font-extrabold text-ink dark:text-white">Disponibilités</h3>
                <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
                  Ouvre et gère tes créneaux de consultation.
                </p>
              </Link>
              <Link
                to="/pro/demandes"
                className="rounded-[22px] border border-line bg-white p-5 shadow-card transition hover:border-mina/40 dark:border-white/8 dark:bg-panel"
              >
                <ClipboardCheck className="text-mina" size={21} />
                <h3 className="mt-3 font-extrabold text-ink dark:text-white">Demandes</h3>
                <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
                  Confirme, décline ou propose un autre créneau.
                </p>
              </Link>
              <Link
                to="/pro/alertes"
                className="rounded-[22px] border border-line bg-white p-5 shadow-card transition hover:border-mina/40 dark:border-white/8 dark:bg-panel"
              >
                <Bell className="text-mina" size={21} />
                <h3 className="mt-3 font-extrabold text-ink dark:text-white">Alertes</h3>
                <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
                  Consulte les alertes ouvertes et leur suivi.
                </p>
              </Link>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
