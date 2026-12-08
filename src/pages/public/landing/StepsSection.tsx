// import { motion } from "motion/react";
// import { SectionTitle } from "../../../components/landing/SectionTitle";
// import { ease, fadeUp } from "../../../components/landing/motionPresets";

// const STEPS = [
//   ["1", "Inscris-toi", "Crée ton espace en toute simplicité."],
//   ["2", "Choisis ton niveau", "Mina adapte les contenus à ton cursus."],
//   ["3", "Étudie & évalue-toi", "Avance avec un plan clair et des QCM."],
//   ["4", "Sois accompagné", "Accède à Mina Care quand tu en as besoin."],
// ] as const;

// export function StepsSection() {
//   return (
//     <section className="px-5 py-24">
//       <SectionTitle eyebrow="Simplement" title="Commence en quelques minutes" />
//       <div className="relative mx-auto max-w-6xl">
//         {/* Ligne qui se dessine au scroll */}
//         <div className="absolute left-7 right-[calc(25%-28px)] top-7 hidden h-0.5 bg-line md:block dark:bg-white/10">
//           <motion.div
//             className="h-full origin-left bg-mina"
//             initial={{ scaleX: 0 }}
//             whileInView={{ scaleX: 1 }}
//             viewport={{ once: true, margin: "-100px" }}
//             transition={{ duration: 1.6, ease }}
//           />
//         </div>
//         <div className="grid gap-10 md:grid-cols-4 md:gap-8">
//           {STEPS.map(([num, title, desc], i) => (
//             <motion.div key={num} {...fadeUp(i)} className="relative">
//               <span className="relative z-10 grid h-14 w-14 place-items-center rounded-full bg-mina text-xl font-extrabold text-white shadow-lg shadow-mina/30 ring-8 ring-canvas dark:ring-[#09111f]">
//                 {num}
//               </span>
//               <h3 className="mt-5 text-lg font-extrabold">{title}</h3>
//               <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">{desc}</p>
//             </motion.div>
//           ))}
//         </div>
//       </div>
//     </section>
//   );
// }
import { motion } from "motion/react";

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1];

const STEPS = [
  ["1", "Inscris-toi", "Crée ton espace en toute simplicité.", "bg-mina shadow-mina/30"],
  ["2", "Choisis ton niveau", "Mina adapte les contenus à ton cursus.", "bg-mina shadow-mina/30"],
  ["3", "Étudie & évalue-toi", "Avance avec un plan clair et des QCM.", "bg-mina shadow-mina/30"],
  ["4", "Sois accompagné", "Accède à Mina Care quand tu en as besoin.", "bg-care shadow-care/30"],
] as const;

export function StepsSection() {
  return (
    <section className="px-5 py-12 md:py-14">
      {/* En-tête compact */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.6, ease }}
        className="mx-auto mb-8 max-w-2xl text-center"
      >
        <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-mina/10 px-3.5 py-1 text-sm font-bold text-mina">
          <span className="h-1.5 w-1.5 rounded-full bg-sun" />
          Simplement
        </p>
        <h2 className="text-balance text-3xl font-extrabold leading-tight tracking-[-.035em] md:text-4xl">
          Commence en quelques minutes
        </h2>
      </motion.div>

      <div className="relative mx-auto max-w-5xl">
        {/* Ligne qui se dessine au scroll (derrière les cercles) */}
        <div className="absolute left-5 right-[calc(25%-20px)] top-5 hidden h-0.5 bg-line md:block dark:bg-white/10">
          <motion.div
            className="h-full origin-left bg-gradient-to-r from-mina to-care"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 1.5, ease }}
          />
        </div>

        <div className="grid gap-6 md:grid-cols-4 md:gap-6">
          {STEPS.map(([num, title, desc, color], i) => (
            <motion.div
              key={num}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.6, delay: i * 0.1, ease }}
              whileHover={{ y: -4 }}
              className="flex items-start gap-4 md:block"
            >
              <span
                className={`relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full text-base font-extrabold text-white shadow-lg ring-4 ring-canvas dark:ring-[#09111f] ${color}`}
              >
                {num}
              </span>
              <div className="md:mt-3">
                <h3 className="font-extrabold">{title}</h3>
                <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">{desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}