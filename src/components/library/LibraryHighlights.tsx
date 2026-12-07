import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import {
  ArrowRight,
  BookOpen,
  FileQuestion,
  GraduationCap,
  Headphones,
  LoaderCircle,
  RefreshCw,
  Star,
} from "lucide-react";
import { Badge, Button, Card } from "../ui/Primitives";
import { ApiError, errorMessage } from "../../lib/api";
import { libraryService } from "../../services/libraryService";
import type { LibraryContent, Podcast } from "../../types/library";

const QUICK_LINKS = [
  { to: "/app/student/cours", label: "Cours & fiches", icon: BookOpen },
  { to: "/app/student/cours", label: "Podcasts", icon: Headphones },
  { to: "/app/student/cours", label: "Favoris", icon: Star },
  { to: "/app/student/qcm", label: "QCM", icon: FileQuestion },
];

export function LibraryHighlights() {
  const [contents, setContents] = useState<LibraryContent[]>([]);
  const [podcasts, setPodcasts] = useState<Podcast[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [disabled, setDisabled] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const [contentsRes, podcastsRes] = await Promise.allSettled([
      libraryService.listContents({ per_page: 4 }),
      libraryService.listPodcasts({ per_page: 3 }),
    ]);
    const failures = [contentsRes, podcastsRes].filter((r) => r.status === "rejected");
    const notFound = failures.some(
      (r) => r.status === "rejected" && r.reason instanceof ApiError && r.reason.status === 404,
    );
    if (notFound) {
      setDisabled(true);
      setContents([]);
      setPodcasts([]);
      setLoading(false);
      return;
    }
    if (contentsRes.status === "fulfilled") setContents(contentsRes.value.data);
    if (podcastsRes.status === "fulfilled") setPodcasts(podcastsRes.value.data);
    if (failures.length) {
      setError(errorMessage((failures[0] as PromiseRejectedResult).reason));
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <Card className="border-mina/20">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-mina/10 text-mina">
            <GraduationCap size={22} />
          </span>
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[.18em] text-mina">
              Espace Études médecine
            </p>
            <h2 className="mt-1 text-lg font-extrabold">Cours, podcasts et ressources</h2>
            <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
              Retrouve tes contenus récents et accède rapidement à la bibliothèque.
            </p>
          </div>
        </div>
        <Link
          to="/app/student/cours"
          className="inline-flex items-center gap-1.5 rounded-xl bg-mina px-3.5 py-2 text-xs font-bold text-white transition hover:bg-mina-dark"
        >
          Ouvrir la bibliothèque
          <ArrowRight size={14} />
        </Link>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {QUICK_LINKS.map(({ to, label, icon: Icon }) => (
          <Link
            key={label}
            to={to}
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3 py-2 text-xs font-bold text-slate-600 transition hover:border-mina/40 hover:text-mina dark:border-white/10 dark:bg-panel dark:text-slate-300"
          >
            <Icon size={14} />
            {label}
          </Link>
        ))}
      </div>

      {loading && (
        <p className="mt-5 flex items-center gap-2 text-xs font-bold text-slate-400">
          <LoaderCircle size={16} className="animate-spin" />
          Chargement des contenus…
        </p>
      )}

      {!loading && error && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-red-50 p-3 text-xs font-bold text-red-600 dark:bg-red-500/10 dark:text-red-300">
          <span>{error}</span>
          <Button size="sm" variant="secondary" onClick={() => void load()}>
            <RefreshCw size={13} />
            Réessayer
          </Button>
        </div>
      )}

      {!loading && disabled && (
        <p className="mt-5 rounded-xl border border-dashed border-line p-4 text-xs font-bold text-slate-400 dark:border-white/10">
          Les contenus d’études ne sont pas disponibles pour le moment.
        </p>
      )}

      {!loading && !error && !disabled && (
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
              Contenus récents
            </p>
            <div className="mt-3 space-y-2.5">
              {contents.length === 0 ? (
                <p className="text-xs text-slate-400">Aucun contenu publié pour l’instant.</p>
              ) : (
                contents.map((content) => (
                  <Link
                    key={content.id}
                    to="/app/student/cours"
                    className="flex items-start justify-between gap-3 rounded-xl border border-line bg-slate-50/50 p-3 transition hover:border-mina/30 dark:border-white/5 dark:bg-white/5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-extrabold">{content.title}</p>
                      <p className="mt-0.5 text-[11px] font-semibold text-slate-400">
                        {content.subject.name} · {content.level.name}
                      </p>
                    </div>
                    <Badge tone="teal">{content.type_label}</Badge>
                  </Link>
                ))
              )}
            </div>
          </div>

          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
              Podcasts
            </p>
            <div className="mt-3 space-y-2.5">
              {podcasts.length === 0 ? (
                <p className="text-xs text-slate-400">Aucun podcast publié pour l’instant.</p>
              ) : (
                podcasts.map((podcast) => (
                  <Link
                    key={podcast.id}
                    to="/app/student/cours"
                    className="flex items-center gap-3 rounded-xl border border-line bg-slate-50/50 p-3 transition hover:border-mina/30 dark:border-white/5 dark:bg-white/5"
                  >
                    <Headphones size={16} className="shrink-0 text-mina" />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-extrabold">{podcast.title}</p>
                      <p className="mt-0.5 text-[11px] font-semibold text-slate-400">
                        {podcast.subject.name} · {podcast.level.name}
                      </p>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
