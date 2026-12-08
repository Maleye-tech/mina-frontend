import { Link } from "react-router";
import { motion } from "motion/react";
import { ArrowRight, Check, GraduationCap, HeartHandshake, type LucideIcon } from "lucide-react";
import { Badge } from "../../../components/ui/Primitives";
import { SectionTitle } from "../../../components/landing/SectionTitle";
import { fadeUp } from "../../../components/landing/motionPresets";

type Space = {
  icon: LucideIcon;
  badge: string;
  badgeTone: "amber" | "violet";
  title: string;
  desc: string;
  gradient: string;
  descClass: string;
  items: string[];
  image: string;
  alt: string;
  to: string;
  cta: string;
};

const SPACES: Space[] = [
  {
    icon: GraduationCap,
    badge: "Mina Med Student",
    badgeTone: "amber",
    title: "Ton campus dans la poche",
    desc: "Révise avec des contenus fiables, entraîne-toi et avance selon tes points faibles.",
    gradient: "from-mina to-[#094f4b]",
    descClass: "text-teal-50",
    items: ["Cours & fiches de synthèse", "QCM expliqués et cas cliniques", "Coach IA et progression"],
    image: "/mina1.jpeg",
    alt: "Étudiante en santé qui révise",
    to: "/register",
    cta: "Commencer à réviser",
  },
  {
    icon: HeartHandshake,
    badge: "Mina Care",
    badgeTone: "violet",
    title: "Une écoute, sans jugement",
    desc: "Parle anonymement, trouve des ressources et prends rendez-vous en toute confidentialité.",
    gradient: "from-care to-[#51469c]",
    descClass: "text-violet-50",
    items: ["Tchat sécurisé et anonyme", "Psychologues & ambassadeurs formés", "Auto-évaluations non médicales"],
    image: "/pshy1.jpg",
    alt: "Moment d’écoute avec un psychologue",
    to: "/mina-care",
    cta: "Découvrir Mina Care",
  },
];

function SpaceCard({ space, index }: { space: Space; index: number }) {
  const Icon = space.icon;
  return (
    <motion.div
      {...fadeUp(index)}
      whileHover={{ y: -8 }}
      className={`group overflow-hidden rounded-[28px] bg-gradient-to-br ${space.gradient} shadow-2xl shadow-black/20`}
    >
      <div className="relative h-56 overflow-hidden">
        <img
          src={space.image}
          alt={space.alt}
          loading="lazy"
          className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
        <div className="absolute left-5 top-5 inline-flex rounded-2xl bg-white/20 p-3 text-white backdrop-blur-md">
          <Icon />
        </div>
      </div>
      <div className="p-8 md:p-10">
        <Badge tone={space.badgeTone}>{space.badge}</Badge>
        <h3 className="mt-4 text-3xl font-extrabold">{space.title}</h3>
        <p className={`mt-3 text-sm leading-6 ${space.descClass}`}>{space.desc}</p>
        <ul className="mt-6 grid gap-3 text-sm">
          {space.items.map((x) => (
            <li key={x} className="flex gap-2">
              <Check size={18} className="shrink-0 text-sun" />
              {x}
            </li>
          ))}
        </ul>
        <Link to={space.to} className="mt-8 inline-flex items-center gap-2 font-bold text-white">
          {space.cta}
          <ArrowRight size={17} className="transition group-hover:translate-x-1.5" />
        </Link>
      </div>
    </motion.div>
  );
}

export function SpacesSection() {
  return (
    <section className="bg-ink px-5 py-24 text-white">
      <SectionTitle
        eyebrow="Une plateforme, deux espaces"
        title="Apprendre mieux. Aller mieux."
        text="Une approche intégrée qui prend soin de ta réussite et de ton équilibre."
      />
      <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-2">
        {SPACES.map((s, i) => (
          <SpaceCard key={s.badge} space={s} index={i} />
        ))}
      </div>
    </section>
  );
}
