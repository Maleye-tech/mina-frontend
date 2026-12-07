import { useCallback } from "react";
import { Link } from "react-router";
import {
  Activity,
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  GraduationCap,
  KeyRound,
  RefreshCw,
  ShieldCheck,
  Users,
} from "lucide-react";
import { PendingBanner } from "../../../components/dashboard/PendingBanner";
import { Badge, Button, Card } from "../../../components/ui/Primitives";
import { KpiCard, type KpiState } from "../../../components/dashboard/KpiCard";
import { usePollingResource } from "../../../hooks/usePollingResource";
import { dashboardService } from "../../../services/dashboardService";
import { usersService } from "../../../services/usersService";
import { partnerService } from "../../../services/partnerService";
import { eventsService } from "../../../services/eventsService";
import { libraryService } from "../../../services/libraryService";
import {
  firstError,
  formatDateTime,
  formatNumber,
  formatPercent,
  settle,
} from "../../../lib/kpi";
import type { Role } from "../../../types";
import type { PartnerStats } from "../../../types/partner";

type NonStudentRole = Exclude<Role, "student">;

function OverviewHeader({
  subtitle,
  refreshing,
  onRefresh,
}: {
  subtitle: string;
  refreshing: boolean;
  onRefresh: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h3 className="text-sm font-extrabold text-slate-700 dark:text-slate-300">
          Indicateurs clés & Activité récente
        </h3>
        <p className="mt-1 text-xs font-semibold text-slate-400">{subtitle}</p>
      </div>
      <Button variant="secondary" size="sm" onClick={onRefresh} disabled={refreshing}>
        <RefreshCw size={14} className={refreshing ? "animate-spin" : "mr-1.5"} />
        Actualiser
      </Button>
    </div>
  );
}

function ErrorBanner({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <Card className="!border-red-200 bg-red-50/50 p-4 dark:!border-red-500/20 dark:bg-red-500/10">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-bold text-red-600 dark:text-red-400">{message}</p>
        <Button size="sm" variant="secondary" onClick={onRetry}>
          Réessayer
        </Button>
      </div>
    </Card>
  );
}

function AdminOverview({ baseSlug }: { baseSlug: string }) {
  const loader = useCallback(async () => {
    const [indicators, users, activeUsers] = await Promise.all([
      settle(dashboardService.getRoleDashboard("admin")),
      settle(usersService.list({ per_page: 5 })),
      settle(usersService.list({ is_active: true, per_page: 1 })),
    ]);
    return { indicators, users, activeUsers };
  }, []);

  const resource = usePollingResource(loader, { intervalMs: 120_000 });
  const data = resource.data;

  const stateOf = (result: { ok: boolean; status?: number | null } | null | undefined): KpiState => {
    if (!data || !result) return "loading";
    if (result.ok) return "ready";
    return result.status === 403 ? "forbidden" : "error";
  };

  const recentUsers = data?.users.ok ? data.users.value.data : [];
  const allFailed =
    Boolean(data) && [data!.indicators, data!.users, data!.activeUsers].every((r) => !r.ok);
  const bannerMessage =
    resource.error ??
    (allFailed && data
      ? firstError(data.indicators, data.users, data.activeUsers)
      : null);

  return (
    <div className="space-y-6">
      <OverviewHeader
        subtitle="Données agrégées de la plateforme, actualisées automatiquement."
        refreshing={resource.isRefreshing}
        onRefresh={() => void resource.refresh()}
      />

      {bannerMessage && (
        <ErrorBanner message={bannerMessage} onRetry={() => void resource.refresh()} />
      )}
      {resource.lastUpdated && (
        <p className="-mt-3 text-[11px] font-semibold text-slate-400">
          Dernière actualisation : {resource.lastUpdated.toLocaleTimeString("fr-FR")}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Utilisateurs enregistrés"
          icon={<Users size={18} />}
          value={data?.users.ok ? formatNumber(data.users.value.meta.total) : null}
          unit="compte(s)"
          state={stateOf(data?.users)}
          hint="Tous rôles confondus"
          tone="teal"
          error={data && !data.users.ok ? data.users.error : undefined}
          onRetry={() => void resource.refresh()}
          footer={
            <Link
              to={`/app/${baseSlug}/utilisateurs`}
              className="inline-flex items-center text-xs font-bold text-mina hover:underline"
            >
              Gérer les comptes <ArrowRight size={12} className="ml-1" />
            </Link>
          }
        />
        <KpiCard
          label="Comptes actifs"
          icon={<CheckCircle2 size={18} />}
          value={data?.activeUsers.ok ? formatNumber(data.activeUsers.value.meta.total) : null}
          unit="compte(s)"
          state={stateOf(data?.activeUsers)}
          hint="Comptes autorisés à se connecter"
          tone="violet"
          error={data && !data.activeUsers.ok ? data.activeUsers.error : undefined}
          onRetry={() => void resource.refresh()}
        />
        <KpiCard
          label="Demandes en attente"
          icon={<ShieldCheck size={18} />}
          value={
            data?.indicators.ok
              ? formatNumber(data.indicators.value.pending_demands_count ?? 0)
              : null
          }
          unit="demande(s)"
          state={stateOf(data?.indicators)}
          hint="Rendez-vous au statut « en attente »"
          tone="amber"
          error={data && !data.indicators.ok ? data.indicators.error : undefined}
          onRetry={() => void resource.refresh()}
          footer={
            <Link
              to={`/app/${baseSlug}/validations`}
              className="inline-flex items-center text-xs font-bold text-amber-600 hover:underline"
            >
              Examiner <ArrowRight size={12} className="ml-1" />
            </Link>
          }
        />
        <KpiCard
          label="Rendez-vous (total)"
          icon={<Activity size={18} />}
          value={
            data?.indicators.ok
              ? formatNumber(data.indicators.value.appointments_count ?? 0)
              : null
          }
          unit="rendez-vous"
          state={stateOf(data?.indicators)}
          hint="Tous statuts confondus"
          tone="care"
          error={data && !data.indicators.ok ? data.indicators.error : undefined}
          onRetry={() => void resource.refresh()}
        />
      </div>

      <Card className="p-6">
        <div className="flex items-center justify-between border-b border-line pb-4 dark:border-white/10">
          <div className="flex items-center gap-2">
            <Users size={18} className="text-mina" />
            <h3 className="text-sm font-extrabold">Derniers utilisateurs enregistrés</h3>
          </div>
          <Link
            to={`/app/${baseSlug}/utilisateurs`}
            className="text-xs font-bold text-mina hover:underline"
          >
            Voir tous les utilisateurs
          </Link>
        </div>

        <div className="mt-4 space-y-3">
          {!data?.users.ok ? (
            <p className="py-6 text-center text-xs font-bold text-slate-400">
              {data && !data.users.ok ? data.users.error : "Chargement…"}
            </p>
          ) : recentUsers.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-400">
              Aucun utilisateur à afficher.
            </p>
          ) : (
            recentUsers.map((user) => (
              <div
                key={user.id}
                className="flex items-center justify-between rounded-xl border border-line p-3.5 dark:border-white/5"
              >
                <div className="space-y-0.5">
                  <p className="text-xs font-extrabold">{user.name}</p>
                  <p className="text-[11px] font-semibold text-slate-400">{user.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={user.role === "student" ? "teal" : "violet"}>
                    {user.roleLabel ?? user.role}
                  </Badge>
                  {user.emailVerified && (
                    <Badge tone="teal">
                      <CheckCircle2 size={12} className="mr-1" />
                      Vérifié
                    </Badge>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}

function PartnerOverview({ baseSlug }: { baseSlug: string }) {
  const loader = useCallback(async () => {
    return { dashboard: await settle(partnerService.getDashboard()) };
  }, []);

  const resource = usePollingResource(loader, { intervalMs: 120_000 });
  const data = resource.data;
  const dashboard = data?.dashboard.ok ? data.dashboard.value : null;
  const stats: PartnerStats | null = dashboard ? (dashboard.stats ?? null) : null;
  const institution = dashboard?.institution ?? null;

  const baseState: KpiState = !data
    ? "loading"
    : !data.dashboard.ok
      ? data.dashboard.status === 403
        ? "forbidden"
        : "error"
      : stats
        ? "ready"
        : "unavailable";

  const error = data && !data.dashboard.ok ? data.dashboard.error : undefined;
  const missingHint = stats ? undefined : "Aucune institution partenaire rattachée à ce compte.";

  return (
    <div className="space-y-6">
      <OverviewHeader
        subtitle="Suivi agrégé de l’accès subventionné, sans donnée individuelle."
        refreshing={resource.isRefreshing}
        onRefresh={() => void resource.refresh()}
      />

      {resource.error && (
        <ErrorBanner message={resource.error} onRetry={() => void resource.refresh()} />
      )}
      {data && !data.dashboard.ok && data.dashboard.status !== 403 && (
        <ErrorBanner
          message={data.dashboard.error}
          onRetry={() => void resource.refresh()}
        />
      )}
      {resource.lastUpdated && (
        <p className="-mt-3 text-[11px] font-semibold text-slate-400">
          Dernière actualisation : {resource.lastUpdated.toLocaleTimeString("fr-FR")}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Étudiants actifs"
          icon={<Users size={18} />}
          value={stats ? formatNumber(stats.active_students) : null}
          unit="étudiant(s)"
          state={baseState}
          hint={missingHint ?? "Bénéficiaires actuels de l’institution"}
          tone="teal"
          error={error}
          onRetry={() => void resource.refresh()}
        />
        <KpiCard
          label="Codes générés"
          icon={<KeyRound size={18} />}
          value={stats ? formatNumber(stats.total_access_codes) : null}
          unit="code(s)"
          state={baseState}
          hint={missingHint ?? "Total des codes d’accès émis"}
          tone="violet"
          error={error}
          onRetry={() => void resource.refresh()}
        />
        <KpiCard
          label="Codes utilisés"
          icon={<CheckCircle2 size={18} />}
          value={stats ? formatNumber(stats.used_access_codes) : null}
          unit="code(s)"
          state={baseState}
          hint={missingHint ?? "Codes déjà activés"}
          tone="amber"
          error={error}
          onRetry={() => void resource.refresh()}
        />
        <KpiCard
          label="Codes disponibles"
          icon={<KeyRound size={18} />}
          value={stats ? formatNumber(stats.available_access_codes) : null}
          unit="code(s)"
          state={baseState}
          hint={missingHint ?? "Codes restants à attribuer"}
          tone="care"
          error={error}
          onRetry={() => void resource.refresh()}
          footer={
            <Link
              to={`/app/${baseSlug}/licences`}
              className="inline-flex items-center text-xs font-bold text-care hover:underline"
            >
              Gérer les codes <ArrowRight size={12} className="ml-1" />
            </Link>
          }
        />
      </div>

      <Card className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-4 dark:border-white/10">
          <div className="flex items-center gap-2">
            <ShieldCheck size={18} className="text-mina" />
            <h3 className="text-sm font-extrabold">Institution partenaire</h3>
          </div>
          {institution && (
            <Badge tone={institution.is_active ? "teal" : "amber"}>
              {institution.is_active ? "Active" : "Inactive"}
            </Badge>
          )}
        </div>

        {!data?.dashboard.ok ? (
          <p className="py-6 text-center text-xs font-bold text-slate-400">
            {data && !data.dashboard.ok ? data.dashboard.error : "Chargement…"}
          </p>
        ) : !institution ? (
          <p className="py-6 text-center text-xs font-semibold text-slate-400">
            {dashboard?.message ||
              "Aucune institution partenaire n’est encore rattachée à ton compte."}
          </p>
        ) : (
          <div className="mt-4 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                  Nom
                </p>
                <p className="mt-1 text-sm font-extrabold text-ink dark:text-white">
                  {institution.name}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                  Code
                </p>
                <p className="mt-1 text-sm font-extrabold text-ink dark:text-white">
                  {institution.code || "—"}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                  Type
                </p>
                <p className="mt-1 text-sm font-extrabold text-ink dark:text-white">
                  {institution.type || "—"}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                  Subvention
                </p>
                <p className="mt-1 text-sm font-extrabold text-ink dark:text-white">
                  {formatPercent(institution.subsidy_rate, 0)}
                </p>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400">
                <span>Bénéficiaires</span>
                <span>
                  {formatNumber(institution.current_beneficiaries)}
                  {institution.max_beneficiaries === null
                    ? " (sans plafond)"
                    : ` / ${formatNumber(institution.max_beneficiaries)}`}
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                <div
                  className="h-full bg-mina"
                  style={{
                    width:
                      institution.max_beneficiaries && institution.max_beneficiaries > 0
                        ? `${Math.min(
                            100,
                            Math.round(
                              (institution.current_beneficiaries /
                                institution.max_beneficiaries) *
                                100,
                            ),
                          )}%`
                        : "0%",
                  }}
                />
              </div>
              {institution.remaining_beneficiaries !== null && (
                <p className="mt-2 text-[11px] font-semibold text-slate-400">
                  Places restantes : {formatNumber(institution.remaining_beneficiaries)}
                </p>
              )}
            </div>

            {institution.covers_mina_care && (
              <p className="text-[11px] font-semibold text-slate-400">
                Cette institution prend en charge les consultations Mina Care.
              </p>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}

function AmbassadorOverview() {
  const loader = useCallback(async () => {
    const [upcoming, registrations, contents, subjects] = await Promise.all([
      settle(eventsService.listPage({ timeframe: "upcoming", per_page: 5, page: 1 })),
      settle(eventsService.myRegistrationsPage({ per_page: 1 })),
      settle(libraryService.listContents({ per_page: 1 })),
      settle(libraryService.subjects()),
    ]);
    return { upcoming, registrations, contents, subjects };
  }, []);

  const resource = usePollingResource(loader, { intervalMs: 180_000 });
  const data = resource.data;

  const stateOf = (result: { ok: boolean; status?: number | null } | null | undefined): KpiState => {
    if (!data || !result) return "loading";
    if (result.ok) return "ready";
    return result.status === 403 ? "forbidden" : "error";
  };

  const upcomingEvents = data?.upcoming.ok ? data.upcoming.value.data : [];
  const allFailed =
    Boolean(data) &&
    [data!.upcoming, data!.registrations, data!.contents, data!.subjects].every((r) => !r.ok);
  const bannerMessage =
    resource.error ??
    (allFailed && data
      ? firstError(data.upcoming, data.registrations, data.contents, data.subjects)
      : null);

  return (
    <div className="space-y-6">
      <OverviewHeader
        subtitle="Ressources et événements accessibles à ton rôle d’ambassadeur."
        refreshing={resource.isRefreshing}
        onRefresh={() => void resource.refresh()}
      />

      {bannerMessage && (
        <ErrorBanner message={bannerMessage} onRetry={() => void resource.refresh()} />
      )}
      {resource.lastUpdated && (
        <p className="-mt-3 text-[11px] font-semibold text-slate-400">
          Dernière actualisation : {resource.lastUpdated.toLocaleTimeString("fr-FR")}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Événements à venir"
          icon={<Calendar size={18} />}
          value={data?.upcoming.ok ? formatNumber(data.upcoming.value.meta.total) : null}
          unit="événement(s)"
          state={stateOf(data?.upcoming)}
          hint="Publiés par Mina"
          tone="teal"
          error={data && !data.upcoming.ok ? data.upcoming.error : undefined}
          onRetry={() => void resource.refresh()}
        />
        <KpiCard
          label="Mes inscriptions"
          icon={<CheckCircle2 size={18} />}
          value={
            data?.registrations.ok
              ? formatNumber(data.registrations.value.meta.total)
              : null
          }
          unit="inscription(s)"
          state={stateOf(data?.registrations)}
          hint="Événements auxquels tu participes"
          tone="violet"
          error={data && !data.registrations.ok ? data.registrations.error : undefined}
          onRetry={() => void resource.refresh()}
        />
        <KpiCard
          label="Contenus bibliothèque"
          icon={<BookOpen size={18} />}
          value={data?.contents.ok ? formatNumber(data.contents.value.total) : null}
          unit="contenu(s)"
          state={stateOf(data?.contents)}
          hint="Cours, fiches et résumés publiés"
          tone="amber"
          error={data && !data.contents.ok ? data.contents.error : undefined}
          onRetry={() => void resource.refresh()}
        />
        <KpiCard
          label="Matières disponibles"
          icon={<GraduationCap size={18} />}
          value={data?.subjects.ok ? formatNumber(data.subjects.value.length) : null}
          unit="matière(s)"
          state={stateOf(data?.subjects)}
          hint="Référentiel de la bibliothèque"
          tone="care"
          error={data && !data.subjects.ok ? data.subjects.error : undefined}
          onRetry={() => void resource.refresh()}
        />
      </div>

      <Card className="p-6">
        <div className="flex items-center justify-between border-b border-line pb-4 dark:border-white/10">
          <div className="flex items-center gap-2">
            <Calendar size={18} className="text-mina" />
            <h3 className="text-sm font-extrabold">Prochains événements</h3>
          </div>
          <Link
            to="/app/ambassador/ateliers"
            className="text-xs font-bold text-mina hover:underline"
          >
            Voir les ateliers
          </Link>
        </div>

        <div className="mt-4 space-y-3">
          {!data?.upcoming.ok ? (
            <p className="py-6 text-center text-xs font-bold text-slate-400">
              {data && !data.upcoming.ok ? data.upcoming.error : "Chargement…"}
            </p>
          ) : upcomingEvents.length === 0 ? (
            <p className="py-6 text-center text-xs font-semibold text-slate-400">
              Aucun événement à venir pour le moment.
            </p>
          ) : (
            upcomingEvents.map((event) => (
              <div
                key={event.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line p-3.5 dark:border-white/5"
              >
                <div className="space-y-0.5">
                  <p className="text-xs font-extrabold">{event.title}</p>
                  <p className="text-[11px] font-semibold text-slate-400">
                    {formatDateTime(event.starts_at)}
                    {event.presenter_name ? ` · ${event.presenter_name}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {event.type_label && <Badge tone="slate">{event.type_label}</Badge>}
                  {event.is_registered && <Badge tone="teal">Inscrit</Badge>}
                </div>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}

function ProfessionalCta() {
  return (
    <Card className="p-8 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-mina dark:bg-teal-400/10">
        <ShieldCheck size={24} />
      </div>
      <h3 className="mt-4 text-base font-extrabold text-ink dark:text-white">
        Espace professionnel dédié
      </h3>
      <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-500 dark:text-slate-400">
        Les indicateurs de consultations, de demandes et d’alertes sont disponibles dans ton espace
        professionnel Mina Care.
      </p>
      <Link to="/pro" className="mt-5 inline-block">
        <Button>Ouvrir mon tableau de bord</Button>
      </Link>
    </Card>
  );
}

export function RoleOverview({ role }: { role: NonStudentRole }) {
  if (role === "partner_admin" || role === "partner") {
    return (
      <>
        <PendingBanner />
        <PartnerOverview baseSlug="partner" />
      </>
    );
  }

  if (role === "super_admin" || role === "admin") {
    return (
      <>
        <PendingBanner />
        <AdminOverview baseSlug="admin" />
      </>
    );
  }

  if (role === "ambassador") {
    return (
      <>
        <PendingBanner />
        <AmbassadorOverview />
      </>
    );
  }

  return (
    <>
      <PendingBanner />
      <ProfessionalCta />
    </>
  );
}
