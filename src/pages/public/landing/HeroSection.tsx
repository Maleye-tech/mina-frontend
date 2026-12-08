import { Link } from "react-router";
import { motion, type Variants } from "motion/react";
import { ArrowRight, CloudOff, HeartHandshake, ShieldCheck, Smartphone, Sparkles } from "lucide-react";
import { Badge, Button } from "../../../components/ui/Primitives";
import { HeroVisual } from "./HeroVisual";

const TRUST_ITEMS = [
  [CloudOff, "Fonctionne hors-ligne"],
  [ShieldCheck, "100 % confidentiel"],
  [Smartphone, "Wave & Orange Money"],
] as const;

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.05 } },
};
const item: Variants = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
};

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-[#f2f7f5] px-5 pb-24 pt-14 dark:bg-[#0a1624] md:pb-32 md:pt-24">

      <div className="relative mx-auto grid max-w-7xl items-start gap-14 lg:grid-cols-[1.02fr_.98fr] lg:px-3">
        <motion.div variants={container} initial="hidden" animate="show">
          <motion.div variants={item}>
            <Badge tone="amber">
              <Sparkles size={13} className="mr-1.5" />
              Pensé au Sénégal, pour l’Afrique
            </Badge>
          </motion.div>

          <motion.h1 variants={item}
            className="mt-6 text-balance text-5xl font-extrabold leading-[1.06] tracking-[-.045em] md:text-6xl xl:text-7xl">
            Réussis tes études de santé.{" "}
            <span className="text-shimmer">Prends soin de toi.</span>
          </motion.h1>

          <motion.p variants={item} className="mt-6 max-w-xl text-lg leading-8 text-slate-600 dark:text-slate-300">
            Cours, QCM, coach d’études et soutien psychosocial : Mina t’accompagne chaque jour,
            même sans connexion.
          </motion.p>

          <motion.div variants={item} className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/register">
              <Button className="group w-full shadow-lg shadow-mina/25 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-mina/30 sm:w-auto">
                Commencer gratuitement
                <ArrowRight size={17} className="transition group-hover:translate-x-1" />
              </Button>
            </Link>
            <Link to="/mina-care">
              <Button variant="secondary" className="w-full transition hover:-translate-y-0.5 sm:w-auto">
                <HeartHandshake size={17} className="text-care" />
                Découvrir Mina Care
              </Button>
            </Link>
          </motion.div>

          <motion.div variants={item} className="mt-9 flex flex-wrap gap-x-5 gap-y-3 text-xs font-bold text-slate-500 dark:text-slate-400">
            {TRUST_ITEMS.map(([Icon, t]) => (
              <span key={t} className="flex items-center gap-1.5">
                <Icon size={16} className="text-mina" />
                {t}
              </span>
            ))}
          </motion.div>
        </motion.div>

        <HeroVisual />
      </div>
    </section>
  );
}