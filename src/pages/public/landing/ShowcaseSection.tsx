import { useRef } from "react";
import { Link } from "react-router";
import { motion, useScroll, useTransform, useReducedMotion } from "motion/react";
import { ArrowRight, BookOpenCheck, Brain, HeartHandshake, Lock } from "lucide-react";

/** Image avec léger effet de parallaxe au scroll. */
function ParallaxImg({ src, alt, className = "", range = 36 }: { src: string; alt: string; className?: string; range?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [range, -range]);
  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.img src={src} alt={alt} loading="lazy" style={{ y, scale: 1.18 }} className="h-full w-full object-cover" />
    </div>
  );
}

const reveal = {
  initial: { opacity: 0, y: 40 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
};

function Point({ icon: Icon, children }: { icon: typeof Brain; children: string }) {
  return (
    <li className="flex items-start gap-3 text-slate-600 dark:text-slate-300">
      <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-mina/10 text-mina"><Icon size={16} /></span>
      <span className="leading-7">{children}</span>
    </li>
  );
}

export function ShowcaseSection() {
  return (
    <section className="overflow-hidden px-5 py-24 md:py-32">
      <div className="mx-auto max-w-7xl space-y-28 md:space-y-40">

        {/* Bloc 1 : étudier */}
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <motion.div {...reveal} className="relative">
            <ParallaxImg src="/mina2.jpeg" alt="Étudiants qui révisent ensemble" className="aspect-[4/5] rounded-[2.2rem] shadow-2xl shadow-mina/20" />
            <motion.img
              src="/mina3.jpeg" alt="" loading="lazy"
              animate={{ y: [0, -10, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -bottom-8 -right-4 h-40 w-40 rounded-3xl object-cover shadow-xl ring-4 ring-white dark:ring-panel md:-right-10 md:h-52 md:w-52"
            />
          </motion.div>
          <motion.div {...reveal}>
            <h2 className="text-balance text-4xl font-extrabold tracking-[-.04em] md:text-5xl">
              Un entraînement qui te suit partout
            </h2>
            <p className="mt-5 max-w-lg text-lg leading-8 text-slate-600 dark:text-slate-300">
              Révise dans le bus, à la fac ou à la maison. Tes cours, tes flashcards et tes QCM restent disponibles, même quand le réseau disparaît.
            </p>
            <ul className="mt-8 max-w-lg space-y-4">
              <Point icon={BookOpenCheck}>Des QCM corrigés pour t’entraîner à ton rythme.</Point>
              <Point icon={Brain}>Un coach qui te dit quoi réviser aujourd’hui.</Point>
            </ul>
            <Link to="/register" className="group mt-9 inline-flex items-center gap-2 font-bold text-mina">
              Créer mon espace
              <ArrowRight size={17} className="transition group-hover:translate-x-1.5" />
            </Link>
          </motion.div>
        </div>

        {/* Bloc 2 : prendre soin de soi */}
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <motion.div {...reveal} className="order-2 lg:order-1">
            <h2 className="text-balance text-4xl font-extrabold tracking-[-.04em] md:text-5xl">
              Tu n’as pas à tout porter seul(e)
            </h2>
            <p className="mt-5 max-w-lg text-lg leading-8 text-slate-600 dark:text-slate-300">
              Stress, fatigue, pression des examens : parle à un professionnel formé, en toute discrétion, depuis ton téléphone.
            </p>
            <ul className="mt-8 max-w-lg space-y-4">
              <Point icon={Lock}>Tes échanges restent privés et protégés.</Point>
              <Point icon={HeartHandshake}>Des psychologues et des pairs à l’écoute.</Point>
            </ul>
            <Link to="/mina-care" className="group mt-9 inline-flex items-center gap-2 font-bold text-care">
              Découvrir Mina Care
              <ArrowRight size={17} className="transition group-hover:translate-x-1.5" />
            </Link>
          </motion.div>
          <motion.div {...reveal} className="relative order-1 lg:order-2">
            <ParallaxImg src="/pshy2.jpg" alt="Séance d’écoute avec un psychologue" className="aspect-[4/5] rounded-[2.2rem] shadow-2xl shadow-care/25" range={44} />
            <motion.img
              src="/pshy3.jpg" alt="" loading="lazy"
              animate={{ y: [0, 10, 0] }} transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -bottom-8 -left-4 h-40 w-40 rounded-3xl object-cover shadow-xl ring-4 ring-white dark:ring-panel md:-left-10 md:h-52 md:w-52"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
