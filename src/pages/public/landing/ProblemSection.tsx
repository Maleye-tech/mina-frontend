import { motion } from "motion/react";
import { Brain, Files, TrendingDown, WifiOff, type LucideIcon } from "lucide-react";

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1];
const fadeUp = (i = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.6, delay: i * 0.08, ease },
});

type Problem = { icon: LucideIcon; title: string; desc: string; tint: string; bar: string };

const PROBLEMS: Problem[] = [
  {
    icon: TrendingDown,
    title: "Échec élevé",
    desc: "Des méthodes de travail peu adaptées au rythme universitaire.",
    tint: "bg-rose-50 text-rose-600 dark:bg-rose-400/10 dark:text-rose-300",
    bar: "bg-rose-400",
  },
  {
    icon: Files,
    title: "Supports dispersés",
    desc: "Polycopiés, drives et groupes WhatsApp difficiles à organiser.",
    tint: "bg-amber-50 text-amber-600 dark:bg-amber-400/10 dark:text-amber-300",
    bar: "bg-amber-400",
  },
  {
    icon: WifiOff,
    title: "Connexion instable",
    desc: "Des ressources trop lourdes ou indisponibles hors-ligne.",
    tint: "bg-sky-50 text-sky-600 dark:bg-sky-400/10 dark:text-sky-300",
    bar: "bg-sky-400",
  },
  {
    icon: Brain,
    title: "Surcharge mentale",
    desc: "Stress, épuisement et tabou qui empêchent de demander de l’aide.",
    tint: "bg-violet-50 text-violet-600 dark:bg-violet-400/10 dark:text-violet-300",
    bar: "bg-violet-400",
  },
];

export function ProblemSection() {
  return (
    <section className="px-5 py-12 md:py-14">
      <motion.div {...fadeUp()} className="mx-auto mb-8 max-w-2xl text-center">
        <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-mina/10 px-3.5 py-1 text-sm font-bold text-mina">
          <span className="h-1.5 w-1.5 rounded-full bg-sun" />
          Le constat
        </p>
        <h2 className="text-balance text-3xl font-extrabold leading-tight tracking-[-.035em] md:text-4xl">
          Les études de santé ne devraient pas être un parcours solitaire
        </h2>
        <p className="mt-3 text-slate-600 dark:text-slate-300">
          Nous levons les obstacles académiques, numériques et humains qui freinent trop d’étudiants.
        </p>
      </motion.div>

      <div className="mx-auto grid max-w-6xl gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {PROBLEMS.map((p, i) => {
          const Icon = p.icon;
          return (
            <motion.div
              key={p.title}
              {...fadeUp(i)}
              whileHover={{ y: -6 }}
              className="group relative overflow-hidden rounded-2xl border border-line bg-white p-5 shadow-card transition-shadow duration-300 hover:shadow-[0_20px_50px_rgba(11,37,69,.1)] dark:border-white/8 dark:bg-panel"
            >
              <span className={`grid h-11 w-11 place-items-center rounded-xl transition duration-300 group-hover:scale-110 group-hover:-rotate-6 ${p.tint}`}>
                <Icon size={22} />
              </span>
              <h3 className="mt-4 font-extrabold">{p.title}</h3>
              <p className="mt-1.5 text-sm leading-6 text-slate-500 dark:text-slate-400">{p.desc}</p>
              {/* Barre de couleur qui se déploie au survol */}
              <span className={`absolute bottom-0 left-0 h-1 w-full origin-left scale-x-0 transition-transform duration-500 group-hover:scale-x-100 ${p.bar}`} />
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}