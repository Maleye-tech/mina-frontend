import { ArrowRight, GraduationCap, HeartHandshake, Sparkles } from "lucide-react";
import { useNavigate } from "react-router";
import { Logo } from "../../components/ui/Logo";
import { setSelectedSpace, SPACE_ROUTES, type SpaceKey } from "../../lib/spaceStore";
import { useAuthStore } from "../../store/authStore";

const SPACES: {
  key: SpaceKey;
  title: string;
  description: string;
  cta: string;
  icon: typeof HeartHandshake;
  accent: string;
  ring: string;
}[] = [
  {
    key: "care",
    title: "Mina Care",
    description: "Soutien mental, écoute, ambassadeurs, professionnels et tests.",
    cta: "Entrer dans Mina Care",
    icon: HeartHandshake,
    accent: "bg-care text-white",
    ring: "hover:border-care/40 hover:shadow-[0_18px_40px_rgba(124,111,219,.16)]",
  },
  {
    key: "studies",
    title: "Études médecine",
    description: "Cours, contenus, podcasts et ressources pour tes études.",
    cta: "Entrer dans Études médecine",
    icon: GraduationCap,
    accent: "bg-mina text-white",
    ring: "hover:border-mina/40 hover:shadow-[0_18px_40px_rgba(15,118,110,.16)]",
  },
];

export function ChooseSpacePage() {
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();
  if (!user) return null;

  const choose = (space: SpaceKey) => {
    setSelectedSpace(space, user.id);
    navigate(SPACE_ROUTES[space], { replace: true });
  };

  return (
    <div className="min-h-screen bg-canvas px-5 py-10 text-ink dark:bg-[#09111f] dark:text-slate-100">
      <div className="mx-auto w-full max-w-5xl">
        <div className="flex items-center justify-between">
          <Logo />
          <span className="hidden rounded-full bg-white px-3 py-1.5 text-xs font-bold text-slate-500 shadow-sm dark:bg-panel dark:text-slate-400 sm:inline-flex">
            {user.name}
          </span>
        </div>

        <div className="mt-12 max-w-2xl">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-mina/10 px-3 py-1 text-[11px] font-extrabold uppercase tracking-[.16em] text-mina">
            <Sparkles size={13} />
            Bienvenue sur Mina
          </p>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight md:text-4xl">
            Choisis ton espace
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
            Tu peux changer d’espace à tout moment depuis ton profil.
          </p>
        </div>

        <div className="mt-9 grid gap-5 md:grid-cols-2">
          {SPACES.map((space) => {
            const Icon = space.icon;
            return (
              <button
                key={space.key}
                type="button"
                onClick={() => choose(space.key)}
                className={`group flex h-full flex-col rounded-[26px] border border-line bg-white p-6 text-left shadow-card transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mina dark:border-white/8 dark:bg-panel ${space.ring}`}
              >
                <span
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl ${space.accent}`}
                >
                  <Icon size={26} />
                </span>
                <h2 className="mt-5 text-xl font-extrabold">{space.title}</h2>
                <p className="mt-2 flex-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
                  {space.description}
                </p>
                <span className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-2.5 text-xs font-extrabold text-ink transition group-hover:bg-mina group-hover:text-white dark:bg-white/8 dark:text-white">
                  {space.cta}
                  <ArrowRight size={15} />
                </span>
              </button>
            );
          })}
        </div>

        <p className="mt-8 text-xs leading-5 text-slate-400">
          Ton choix est mémorisé sur cet appareil et sera restauré à ta prochaine connexion.
        </p>
      </div>
    </div>
  );
}
