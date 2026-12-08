import { useState } from "react";
import { Link } from "react-router";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  CalendarCheck,
  Leaf,
  Lock,
  MessageCircle,
  ShieldCheck,
  Users,
  Video,
  type LucideIcon,
} from "lucide-react";
import { Badge, Button } from "../../../components/ui/Primitives";

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1];
const fadeUp = (i = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.6, delay: i * 0.07, ease },
});

const ITEMS: [LucideIcon, string, string][] = [
  [MessageCircle, "Écoute anonyme", "Choisis un pseudonyme et parle sans crainte."],
  [CalendarCheck, "Rendez-vous", "Trouve un professionnel et un créneau confidentiel."],
  [Lock, "Tchat sécurisé", "Architecture prête pour le chiffrement de bout en bout."],
  [Leaf, "Ressources bien-être", "Stress, sommeil, burnout et concentration."],
  [Users, "Ambassadeurs formés", "Des pairs qui comprennent ton quotidien."],
  [Video, "Webinaires", "Des échanges pour briser le tabou."],
];

const MOODS = [
  { label: "Difficile", dot: "bg-rose-400", msg: "Merci de l’avoir dit. Tu n’es pas seul(e) : un ambassadeur peut t’écouter. En cas d’urgence, contacte les urgences ou une personne de confiance." },
  { label: "Moyen", dot: "bg-amber-400", msg: "Prends un moment pour toi. Nos ressources sur le stress et le sommeil peuvent t’aider." },
  { label: "Bien", dot: "bg-emerald-400", msg: "Ça fait plaisir ! Continue de prendre soin de toi, on est là si ça change." },
];

export function CareSection() {
  const [mood, setMood] = useState<number | null>(null);

  return (
    <section className="px-5 py-12 md:py-14">
      <div className="mx-auto grid max-w-6xl items-start gap-8 rounded-[2rem] bg-[#f5f3fc] p-6 md:p-10 lg:grid-cols-[.95fr_1.05fr] dark:bg-care/10">
        {/* Gauche */}
        <motion.div {...fadeUp()}>
          <Badge tone="violet">
            <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-care" />
            Mina Care
          </Badge>
          <h2 className="mt-4 text-balance text-3xl font-extrabold leading-tight tracking-[-.035em] md:text-4xl">
            Tu peux parler. Nous sommes là.
          </h2>
          <p className="mt-3 max-w-md leading-7 text-slate-600 dark:text-slate-300">
            Un espace doux, confidentiel et accessible pour prévenir l’épuisement et rompre
            l’isolement.
          </p>

          {/* Petit check-in interactif */}
          <div className="mt-6 rounded-2xl bg-white p-5 shadow-card dark:bg-panel">
            <p className="text-sm font-extrabold">Aujourd’hui, comment te sens-tu ?</p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {MOODS.map((m, i) => (
                <button
                  key={m.label}
                  onClick={() => setMood(i)}
                  aria-pressed={mood === i}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-2 py-2.5 text-sm font-bold transition-all duration-300 ${
                    mood === i
                      ? "border-care bg-care text-white shadow-lg shadow-care/25"
                      : "border-line hover:-translate-y-0.5 hover:border-care/50 dark:border-white/10"
                  }`}
                >
                  <span className={`h-2 w-2 rounded-full ${m.dot}`} />
                  {m.label}
                </button>
              ))}
            </div>
            <AnimatePresence mode="wait">
              {mood !== null && (
                <motion.p
                  key={mood}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden pt-3 text-sm leading-6 text-slate-600 dark:text-slate-300"
                >
                  {MOODS[mood].msg}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          {/* Engagement confidentialité */}
          <div className="mt-4 flex gap-3 rounded-2xl border border-care/20 p-4">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-care/10 text-care">
              <ShieldCheck size={18} />
            </span>
            <div>
              <p className="text-sm font-extrabold">Ta parole t’appartient.</p>
              <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                Pseudonymisation par défaut, contrôle de tes données et orientation uniquement avec
                ton accord, sauf urgence vitale selon le protocole.
              </p>
            </div>
          </div>

          <Link to="/mina-care" className="mt-6 inline-block">
            <Button variant="care" className="group">
              Découvrir l’espace
              <ArrowRight size={16} className="transition group-hover:translate-x-1" />
            </Button>
          </Link>
        </motion.div>

        {/* Droite : six services */}
        <div className="grid gap-3 sm:grid-cols-2">
          {ITEMS.map(([Icon, title, desc], i) => (
            <motion.div
              key={title}
              {...fadeUp(i)}
              whileHover={{ y: -4 }}
              className="group rounded-2xl border border-white bg-white/80 p-4 shadow-card transition-shadow duration-300 hover:shadow-[0_20px_50px_rgba(124,111,219,.2)] dark:border-white/8 dark:bg-panel"
            >
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-care/10 text-care transition duration-300 group-hover:rotate-6 group-hover:bg-care group-hover:text-white">
                <Icon size={20} />
              </span>
              <h3 className="mt-3 font-extrabold">{title}</h3>
              <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">{desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}