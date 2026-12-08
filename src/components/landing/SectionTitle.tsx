import { motion } from "motion/react";
import { ease } from "./motionPresets";

export const reveal = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.7, ease },
};

export function SectionTitle({
  eyebrow,
  title,
  text,
}: {
  eyebrow: string;
  title: string;
  text?: string;
}) {
  return (
    <motion.div {...reveal} className="mx-auto mb-14 max-w-2xl text-center">
      <p className="mb-5 inline-flex items-center gap-2 rounded-full bg-mina/10 px-4 py-1.5 text-sm font-bold text-mina">
        <span className="h-1.5 w-1.5 rounded-full bg-sun" />
        {eyebrow}
      </p>
      <h2 className="text-balance text-3xl font-extrabold leading-tight tracking-[-.035em] md:text-5xl">
        {title}
      </h2>
      {text && <p className="mt-5 text-lg leading-8 text-slate-600 dark:text-slate-300">{text}</p>}
    </motion.div>
  );
}
