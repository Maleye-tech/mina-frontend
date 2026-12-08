import { motion } from "motion/react";
import {
  BookOpen,
  Download,
  FileQuestion,
  Headphones,
  Sparkles,
  Stethoscope,
  Target,
  type LucideIcon,
} from "lucide-react";
import { Card } from "../../../components/ui/Primitives";
import { SectionTitle } from "../../../components/landing/SectionTitle";
import { ease, fadeUp } from "../../../components/landing/motionPresets";

type Feature = {
  icon: LucideIcon;
  title: string;
  desc: string;
  span?: string;
  highlight?: boolean;
};

const FEATURES: Feature[] = [
  {
    icon: BookOpen,
    title: "Bibliothèque structurée",
    desc: "Cours, fiches et résumés classés par niveau et matière.",
    span: "lg:col-span-2",
    highlight: true,
  },
  { icon: Headphones, title: "Podcasts audio", desc: "Révise en mobilité avec des formats compressés." },
  { icon: FileQuestion, title: "QCM expliqués", desc: "Comprends chaque bonne et mauvaise réponse." },
  { icon: Target, title: "Flashcards intelligentes", desc: "La répétition espacée au rythme de ta mémoire." },
  { icon: Stethoscope, title: "Cas cliniques locaux", desc: "Paludisme, drépanocytose, tuberculose et plus." },
  { icon: Sparkles, title: "Coach IA personnalisé", desc: "Un planning qui s’adapte à tes lacunes.", span: "lg:col-span-2" },
  { icon: Download, title: "Mode hors-ligne", desc: "Télécharge en Wi-Fi, étudie partout." },
];

const SUBJECTS = [
  { name: "Anatomie", pct: 74, color: "bg-mina" },
  { name: "Biochimie", pct: 52, color: "bg-sun" },
  { name: "Physiologie", pct: 88, color: "bg-blue-500" },
];

function FeatureCard({ feature, index }: { feature: Feature; index: number }) {
  const Icon = feature.icon;
  return (
    <motion.div {...fadeUp(index % 3)} whileHover={{ y: -6 }} className={`group ${feature.span ?? ""}`}>
      <Card
        className={`h-full overflow-hidden transition-shadow duration-300 group-hover:shadow-[0_24px_60px_rgba(15,118,110,.14)] ${
          feature.highlight ? "bg-gradient-to-br from-teal-50 to-white dark:from-teal-500/10 dark:to-panel" : ""
        }`}
      >
        <div className="inline-flex rounded-2xl bg-mina/10 p-3 text-mina transition duration-300 group-hover:rotate-6 group-hover:bg-mina group-hover:text-white">
          <Icon />
        </div>
        <h3 className="mt-6 text-lg font-extrabold">{feature.title}</h3>
        <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">{feature.desc}</p>
        {feature.highlight && (
          <div className="mt-6 grid grid-cols-3 gap-2">
            {SUBJECTS.map((s, j) => (
              <div key={s.name} className="rounded-xl bg-white p-3 text-xs font-bold shadow-sm dark:bg-white/8">
                <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                  <motion.div
                    className={`h-full rounded-full ${s.color}`}
                    initial={{ width: 0 }}
                    whileInView={{ width: `${s.pct}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.1, delay: 0.3 + j * 0.15, ease }}
                  />
                </div>
                {s.name}
              </div>
            ))}
          </div>
        )}
      </Card>
    </motion.div>
  );
}

export function FeaturesSection() {
  return (
    <section id="fonctionnalites" className="scroll-mt-20 px-5 py-24">
      <SectionTitle
        eyebrow="Mina Med Student"
        title="Tout ce qu’il te faut pour progresser"
        text="Des outils courts, contextualisés et conçus pour ton quotidien."
      />
      <div className="mx-auto grid max-w-7xl gap-4 md:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f, i) => (
          <FeatureCard key={f.title} feature={f} index={i} />
        ))}
      </div>
    </section>
  );
}
