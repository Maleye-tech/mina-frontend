import { useState } from "react";
import { Link } from "react-router";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Plus } from "lucide-react";
import { fadeUp } from "../../../components/landing/motionPresets";

const CATS = [
  {
    id: "etudier",
    label: "Étudier",
    items: [
      ["Mina fonctionne-t-il sans Internet ?", "Oui. Télécharge tes cours, fiches et flashcards en Wi-Fi puis étudie partout. Tes progrès se synchronisent au retour de la connexion."],
      ["À qui s’adresse Mina ?", "Aux étudiants en médecine, pharmacie, odontologie et filières de santé, de la première année à l’internat."],
      ["Les contenus sont-ils adaptés au Sénégal ?", "Oui. Les matières, cas cliniques et recommandations sont adaptés au contexte local."],
    ],
  },
  {
    id: "care",
    label: "Mina Care",
    items: [
      ["Mina Care est-il vraiment confidentiel ?", "Oui. La pseudonymisation est activée par défaut et les échanges sont conçus pour accueillir un chiffrement de bout en bout."],
      ["Mina remplace-t-il un médecin ?", "Non. Mina Care informe, écoute et oriente, mais ne remplace jamais un diagnostic ni une prise en charge médicale."],
      ["Qui sont les ambassadeurs ?", "Des étudiants pairs formés à l’écoute, à la prévention et à l’orientation vers un professionnel."],
    ],
  },
  {
    id: "paiement",
    label: "Abonnement",
    items: [
      ["Combien coûte l’abonnement ?", "3 000 FCFA par mois ou 15 000 FCFA par an, après 3 jours d’essai gratuit sans engagement."],
      ["Comment payer ?", "Par Wave, Orange Money ou carte bancaire. Le paiement est traité par notre partenaire de confiance."],
      ["Puis-je annuler mon abonnement ?", "Oui, à tout moment depuis ton espace Abonnement. Ton accès reste actif jusqu’à la fin de la période payée."],
      ["Les universités peuvent-elles financer des accès ?", "Oui. Les établissements, CROUS et ONG peuvent attribuer des licences subventionnées par code ou import CSV."],
    ],
  },
] as const;

export function FaqSection() {
  const [cat, setCat] = useState(0);
  const [open, setOpen] = useState(0);
  const current = CATS[cat];

  return (
    <section id="faq" className="scroll-mt-20 px-5 py-12 md:py-14">
      <div className="mx-auto grid max-w-5xl items-start gap-8 lg:grid-cols-[.75fr_1.25fr] lg:gap-12">
        {/* Gauche : compact */}
        <motion.div {...fadeUp()}>
          <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-mina/10 px-3.5 py-1 text-sm font-bold text-mina">
            <span className="h-1.5 w-1.5 rounded-full bg-sun" />
            Questions fréquentes
          </p>
          <h2 className="text-balance text-3xl font-extrabold leading-tight tracking-[-.035em] md:text-4xl">
            Tu te poses des questions ?
          </h2>
          <p className="mt-3 text-slate-600 dark:text-slate-300">
            Les réponses aux questions que les étudiants nous posent le plus souvent.
          </p>
          <Link
            to="/contact"
            className="group mt-5 inline-flex items-center gap-3 rounded-full border border-line bg-white py-1.5 pl-1.5 pr-4 text-sm font-bold shadow-card transition hover:-translate-y-0.5 dark:border-white/8 dark:bg-panel"
          >
            <img src="/pshy3.jpg" alt="" loading="lazy" className="h-9 w-9 rounded-full object-cover" />
            Une autre question ? <span className="text-mina">Écris-nous</span>
            <ArrowRight size={15} className="text-mina transition group-hover:translate-x-1" />
          </Link>
        </motion.div>

        {/* Droite : un seul bloc, sans espaces entre les questions */}
        <motion.div
          {...fadeUp(1)}
          className="overflow-hidden rounded-2xl border border-line bg-white shadow-card dark:border-white/8 dark:bg-panel"
        >
          <div className="grid grid-cols-3 gap-1 border-b border-line bg-slate-50 p-1.5 dark:border-white/8 dark:bg-white/5" role="tablist">
            {CATS.map((c, i) => (
              <button
                key={c.id}
                role="tab"
                aria-selected={cat === i}
                onClick={() => { setCat(i); setOpen(0); }}
                className={`relative rounded-xl px-2 py-2 text-sm font-bold transition-colors ${
                  cat === i ? "text-white" : "text-slate-500 hover:text-ink dark:hover:text-white"
                }`}
              >
                {cat === i && (
                  <motion.span
                    layoutId="faq-tab"
                    className="absolute inset-0 rounded-xl bg-mina shadow-md shadow-mina/25"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <span className="relative">{c.label}</span>
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="divide-y divide-line dark:divide-white/8"
            >
              {current.items.map(([q, a], i) => {
                const isOpen = open === i;
                return (
                  <div key={q} className={isOpen ? "bg-mina/[0.04]" : ""}>
                    <button
                      onClick={() => setOpen(isOpen ? -1 : i)}
                      aria-expanded={isOpen}
                      className={`flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left text-[15px] font-bold transition-colors hover:text-mina ${isOpen ? "text-mina" : ""}`}
                    >
                      {q}
                      <Plus size={18} className={`shrink-0 transition-transform duration-300 ${isOpen ? "rotate-45" : ""}`} />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25 }}
                          className="overflow-hidden"
                        >
                          <p className="px-5 pb-4 text-sm leading-6 text-slate-600 dark:text-slate-400">{a}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}