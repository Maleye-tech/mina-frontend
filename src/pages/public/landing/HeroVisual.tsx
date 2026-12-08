import { motion, useMotionValue, useSpring, useTransform, useReducedMotion, type MotionValue } from "motion/react";
import { BookOpenCheck, HeartHandshake, Brain, Flame } from "lucide-react";
import type { ReactNode, MouseEvent } from "react";

/** Calque qui bouge selon la souris (effet de profondeur). */
function Layer({ mx, my, depth, className = "", children }: {
  mx: MotionValue<number>; my: MotionValue<number>; depth: number; className?: string; children: ReactNode;
}) {
  const x = useTransform(mx, [-1, 1], [-depth, depth]);
  const y = useTransform(my, [-1, 1], [-depth, depth]);
  return <motion.div style={{ x, y }} className={`absolute ${className}`}>{children}</motion.div>;
}

function PhoneScreen() {
  return (
    <div className="flex h-full flex-col gap-3 bg-[#F6F7F1] p-4 pt-9 text-[#202D28]">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[10px] text-[#52796F]">Bonjour Aminata</p>
          <p className="text-sm font-extrabold text-[#173D32]">Ta journée MINA</p>
        </div>
        <span className="flex items-center gap-1 rounded-full bg-[#173D32] px-2 py-1 text-[10px] font-bold text-white">
          <Flame size={11} /> 12 j
        </span>
      </div>
      <div className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-sm">
        <svg viewBox="0 0 36 36" className="h-14 w-14 -rotate-90" aria-hidden>
          <circle cx="18" cy="18" r="15" fill="none" stroke="#A5BCA7" strokeOpacity=".4" strokeWidth="4" />
          <motion.circle
            cx="18" cy="18" r="15" fill="none" stroke="#0f766e" strokeWidth="4" strokeLinecap="round"
            pathLength={100} strokeDasharray="100"
            initial={{ strokeDashoffset: 100 }} animate={{ strokeDashoffset: 26 }}
            transition={{ duration: 1.6, delay: 0.9, ease: "easeOut" }}
          />
        </svg>
        <div>
          <p className="text-xs font-extrabold">Anatomie — 74 %</p>
          <p className="text-[10px] text-[#52796F]">18 flashcards à réviser</p>
        </div>
      </div>
      <div className="rounded-2xl bg-[#173D32] p-3 text-white">
        <p className="text-[10px] text-[#A5BCA7]">QCM · Physiologie</p>
        <p className="mt-1 text-xs font-bold leading-snug">Quel organe produit la bile ?</p>
        {["Le pancréas", "Le foie", "La rate"].map((o, i) => (
          <motion.div
            key={o}
            initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.1 + i * 0.15 }}
            className={`mt-1.5 rounded-lg px-2 py-1.5 text-[10px] ${i === 1 ? "bg-[#A5BCA7] font-bold text-[#173D32]" : "bg-white/10"}`}
          >
            {o}
          </motion.div>
        ))}
      </div>
      <div className="mt-auto flex items-center gap-2 rounded-2xl bg-white p-3 text-[10px] shadow-sm">
        <Brain size={16} className="text-[#52796F]" />
        <span className="font-semibold">Coach IA : « Révise la circulation ce soir »</span>
      </div>
    </div>
  );
}

export function HeroVisual() {
  const reduce = useReducedMotion();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const mx = useSpring(rawX, { stiffness: 60, damping: 18 });
  const my = useSpring(rawY, { stiffness: 60, damping: 18 });
  const rotY = useTransform(mx, [-1, 1], [-14, 6]);
  const rotX = useTransform(my, [-1, 1], [8, -8]);

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    rawX.set(((e.clientX - r.left) / r.width) * 2 - 1);
    rawY.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };
  const onLeave = () => { rawX.set(0); rawY.set(0); };
  const float = (d: number) =>
    reduce ? {} : { animate: { y: [0, -12, 0] }, transition: { duration: 5 + d, repeat: Infinity, ease: "easeInOut" as const } };

  return (
    <div onMouseMove={onMove} onMouseLeave={onLeave}
      className="relative mx-auto h-[500px] w-full max-w-[560px] [perspective:1400px] md:h-[580px]">

      {/* Photo principale (public/mina1.jpeg) */}
      <Layer mx={mx} my={my} depth={10} className="left-[2%] top-0 h-[400px] w-[64%] md:h-[470px]">
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="h-full w-full overflow-hidden rounded-[2rem] shadow-2xl shadow-mina/30 ring-4 ring-white/70 dark:ring-white/10"
        >
          <img src="/mina1.jpeg" alt="Étudiante en santé qui révise avec Mina" fetchPriority="high"
            className="h-full w-full object-cover" />
        </motion.div>
      </Layer>

      {/* Téléphone */}
      <Layer mx={mx} my={my} depth={26} className="right-[0%] top-0">
        <motion.div
          initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.9, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.div
            style={{ rotateY: reduce ? 0 : rotY, rotateX: reduce ? 0 : rotX, transformStyle: "preserve-3d" }} {...float(1)}
            className="h-[400px] w-[196px] rounded-[2.4rem] border-[7px] border-[#173D32] bg-[#173D32] shadow-[0_40px_80px_-20px_rgba(23,61,50,.55)] md:h-[470px] md:w-[230px]"
          >
            <div className="relative h-full overflow-hidden rounded-[1.9rem]">
              <div className="absolute left-1/2 top-2 z-10 h-4 w-16 -translate-x-1/2 rounded-full bg-[#173D32]" />
              <PhoneScreen />
            </div>
          </motion.div>
        </motion.div>
      </Layer>

      {/* Carte Med Student */}
      <Layer mx={mx} my={my} depth={40} className="bottom-[7%] left-0">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 0.7 }}>
          <motion.div {...float(2)}
            className="flex w-56 items-center gap-3 rounded-2xl border border-white/60 bg-white/70 p-3 shadow-xl backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/70">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-mina text-white"><BookOpenCheck size={18} /></span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-mina">Mina Med Student</p>
              <p className="text-xs font-bold text-ink dark:text-white">+240 QCM disponibles</p>
            </div>
          </motion.div>
        </motion.div>
      </Layer>

      {/* Carte Care avec photo (public/pshy1.jpg) */}
      <Layer mx={mx} my={my} depth={52} className="bottom-0 right-[4%]">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9, duration: 0.7 }}>
          <motion.div {...float(3)}
            className="flex w-60 items-center gap-3 rounded-2xl border border-white/60 bg-white/70 p-3 shadow-xl backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/70">
            <img src="/pshy1.jpg" alt="" className="h-10 w-10 rounded-xl object-cover" />
            <div>
              <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-care"><HeartHandshake size={11} /> Mina Care</p>
              <p className="text-xs font-bold text-ink dark:text-white">Un psychologue t’écoute</p>
            </div>
            <span className="relative ml-auto flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
            </span>
          </motion.div>
        </motion.div>
      </Layer>
    </div>
  );
}