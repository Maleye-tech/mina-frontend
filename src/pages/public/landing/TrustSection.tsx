// import { ShieldCheck } from "lucide-react";

// const GUARANTEES = [
//   ["E2E", "Chiffrement de bout en bout"],
//   ["CDP", "Conformité Sénégal"],
//   ["RGPD", "Contrôle des données"],
// ] as const;

// export function TrustSection() {
//   return (
//     <section className="bg-ink px-5 py-20 text-white">
//       <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[.8fr_1.2fr]">
//         <div>
//           <ShieldCheck size={42} className="text-sun" />
//           <h2 className="mt-5 text-3xl font-extrabold">La confiance n’est pas une option.</h2>
//           <p className="mt-3 text-sm leading-6 text-slate-300">
//             Sécurité et confidentialité sont intégrées dès la conception.
//           </p>
//         </div>
//         <div className="grid gap-4 sm:grid-cols-3">
//           {GUARANTEES.map((x) => (
//             <div key={x[0]} className="rounded-2xl bg-white/6 p-5">
//               <p className="text-xl font-extrabold text-sun">{x[0]}</p>
//               <p className="mt-2 text-xs text-slate-300">{x[1]}</p>
//             </div>
//           ))}
//         </div>
//       </div>
//     </section>
//   );
// }
import { motion } from "motion/react";
import { Check, ShieldCheck } from "lucide-react";
import { fadeUp } from "../../../components/landing/motionPresets";

const PILLARS = [
  {
    badge: "E2E",
    title: "Chiffrement de bout en bout",
    desc: "Tes échanges sont protégés pour rester privés.",
    color: "bg-mina",
  },
  {
    badge: "CDP",
    title: "Conformité Sénégal",
    desc: "Respect de la réglementation sénégalaise sur les données personnelles.",
    color: "bg-sun text-ink",
  },
  {
    badge: "RGPD",
    title: "Contrôle des données",
    desc: "Tu gardes la main sur tes informations personnelles.",
    color: "bg-care",
  },
];

export function TrustSection() {
  return (
    <section className="px-5 py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-12 overflow-hidden rounded-[2rem] bg-[#f2f7f5] p-8 md:p-14 lg:grid-cols-[1fr_1.1fr] dark:bg-panel">
        {/* Gauche : bouclier animé + titre */}
        <motion.div {...fadeUp()}>
          <div className="relative mb-8 grid h-20 w-20 place-items-center">
            <span className="absolute inset-0 animate-ping rounded-full bg-mina/25 [animation-duration:3s]" />
            <span className="absolute -inset-3 rounded-full border border-mina/20" />
            <span className="relative grid h-20 w-20 place-items-center rounded-full bg-mina text-white shadow-xl shadow-mina/30">
              <ShieldCheck size={36} />
            </span>
          </div>
          <h2 className="text-balance text-3xl font-extrabold leading-tight tracking-[-.035em] md:text-5xl">
            La confiance n’est pas une option.
          </h2>
          <p className="mt-5 max-w-md text-lg leading-8 text-slate-600 dark:text-slate-300">
            Sécurité et confidentialité sont intégrées dès la conception.
          </p>
        </motion.div>

        {/* Droite : les trois piliers */}
        <div className="grid gap-4">
          {PILLARS.map((p, i) => (
            <motion.div
              key={p.badge}
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.7, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ x: 8 }}
              className="group flex items-center gap-5 rounded-2xl border border-line bg-white p-5 shadow-card transition-shadow duration-300 hover:shadow-[0_20px_50px_rgba(15,118,110,.14)] dark:border-white/8 dark:bg-white/5"
            >
              <span className={`grid h-16 w-16 shrink-0 place-items-center rounded-2xl text-sm font-extrabold text-white transition duration-300 group-hover:rotate-6 ${p.color}`}>
                {p.badge}
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="font-extrabold">{p.title}</h3>
                <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">{p.desc}</p>
              </div>
              <span className="hidden h-8 w-8 shrink-0 place-items-center rounded-full bg-mina/10 text-mina sm:grid">
                <Check size={16} />
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}