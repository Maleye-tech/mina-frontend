import { useState } from "react";
import { Link, useLocation } from "react-router";
import { motion } from "motion/react";
import {
  ArrowRight, BarChart3, Building2, CalendarCheck, Check, Clock, HeartHandshake, Lock,
  Mail, MapPin, MessageCircle, Send, Smartphone, Sparkles, Users, Wallet, type LucideIcon,
} from "lucide-react";
import { Footer } from "../../components/layout/Footer";
import { Badge, Button, Card } from "../../components/ui/Primitives";
import { fadeUp } from "../../components/landing/motionPresets";

type Page = {
  eyebrow: string;
  title: string;
  intro: string;
  tone: "care" | "mina";
  image: string;
  alt: string;
  chip: [LucideIcon, string, string];
  points: [LucideIcon, string, string][];
};

const PAGES: Record<string, Page> = {
  "/mina-care": {
    eyebrow: "Mina Care",
    title: "Un espace sûr pour souffler, parler et être accompagné.",
    intro: "Écoute anonyme, rendez-vous confidentiels et ressources pour prendre soin de ta santé mentale sans jugement.",
    tone: "care",
    image: "/pshy2.jpg",
    alt: "Séance d’écoute avec un psychologue",
    chip: [Lock, "Anonyme", "Tes échanges restent privés"],
    points: [
      [MessageCircle, "Écoute anonyme", "Parle librement avec un ambassadeur formé, sans donner ton nom."],
      [CalendarCheck, "Rendez-vous confidentiels", "Réserve un créneau avec un psychologue, en ligne ou en présentiel."],
      [HeartHandshake, "Ressources sans jugement", "Auto-évaluations et conseils pour comprendre ce que tu ressens."],
    ],
  },
  "/tarifs": {
    eyebrow: "Tarifs",
    title: "Un accès simple, transparent et accessible.",
    intro: "3 jours gratuits, puis 3 000 FCFA par mois ou 15 000 FCFA par an. Mina Care peut être subventionné.",
    tone: "mina",
    image: "/mina2.jpeg",
    alt: "Étudiants qui révisent ensemble",
    chip: [Wallet, "3 000 FCFA", "par mois, sans engagement"],
    points: [
      [Sparkles, "3 jours pour essayer", "Toutes les fonctionnalités, sans carte bancaire."],
      [Smartphone, "Paiement local", "Wave, Orange Money ou carte bancaire."],
      [HeartHandshake, "Mina Care subventionné", "Via les CROUS, universités et ONG partenaires."],
    ],
  },
  "/partenaires": {
    eyebrow: "Institutions",
    title: "Faisons de la réussite étudiante une responsabilité partagée.",
    intro: "Universités, CROUS et ONG : déployez Mina auprès de vos étudiants et mesurez un impact agrégé, jamais intrusif.",
    tone: "mina",
    image: "/mina3.jpeg",
    alt: "Groupe d’étudiants en santé",
    chip: [Building2, "Licences", "Par code ou import CSV"],
    points: [
      [Users, "Déploiement simple", "Attribuez des licences à vos étudiants par code ou import CSV."],
      [BarChart3, "Pilotage responsable", "Des indicateurs agrégés pour agir, jamais surveiller."],
      [Lock, "Confidentialité intégrée", "Pseudonymisation et accès strictement contrôlés dès la conception."],
    ],
  },
  "/contact": {
    eyebrow: "Nous contacter",
    title: "Construisons la suite ensemble.",
    intro: "Une question, un partenariat ou une démonstration ? Notre équipe à Dakar te répond rapidement.",
    tone: "mina",
    image: "/mina1.jpeg",
    alt: "Étudiante souriante",
    chip: [MapPin, "Dakar", "Sénégal"],
    points: [
      [Mail, "Une équipe disponible", "Échange avec nous pour une démonstration personnalisée."],
      [Clock, "Réponse rapide", "Nous revenons vers toi dans les meilleurs délais."],
      [Building2, "Partenariats", "Universités, CROUS, ONG : parlons de votre projet."],
    ],
  },
};

const PLANS = [
  ["Essai gratuit", "0 FCFA", "3 jours"],
  ["Mensuel", "3 000 FCFA", "par mois"],
  ["Annuel", "15 000 FCFA", "par an"],
] as const;

function ContactForm() {
  const [sent, setSent] = useState(false);
  const field =
    "w-full rounded-xl border border-line bg-white px-4 py-3 text-sm outline-none transition focus:border-mina focus:ring-4 focus:ring-mina/10 dark:border-white/10 dark:bg-white/5";
  return (
    <Card className="mx-auto max-w-2xl p-8">
      {sent ? (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="py-8 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-mina/10 text-mina"><Check /></span>
          <h2 className="mt-5 text-xl font-extrabold">Message envoyé</h2>
          <p className="mt-2 text-sm text-slate-500">Merci ! Nous te répondons très vite.</p>
        </motion.div>
      ) : (
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            // TODO : brancher sur ton API / service d'email
            setSent(true);
          }}
        >
          <input required placeholder="Ton nom" className={field} aria-label="Nom" />
          <input required type="email" placeholder="Ton email" className={field} aria-label="Email" />
          <textarea required rows={5} placeholder="Ton message" className={field} aria-label="Message" />
          <Button type="submit" size="lg">
            Envoyer le message <Send size={16} />
          </Button>
        </form>
      )}
    </Card>
  );
}

export function InfoPage() {
  const { pathname } = useLocation();
  const c = PAGES[pathname] || PAGES["/contact"];
  const care = c.tone === "care";
  const [ChipIcon, chipTitle, chipSub] = c.chip;

  return (
    <main>
      <section className="overflow-hidden bg-[#f2f7f5] px-5 pb-24 pt-10 dark:bg-[#0a1624] md:pt-16">
        <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[1.05fr_.95fr] lg:px-3">
          <motion.div initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <Badge tone={care ? "violet" : "teal"}>{c.eyebrow}</Badge>
            <h1 className="mt-6 text-balance text-4xl font-extrabold leading-[1.1] tracking-[-.04em] md:text-6xl">
              {c.title}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600 dark:text-slate-300">{c.intro}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/register">
                <Button variant={care ? "care" : "primary"} className="group w-full sm:w-auto">
                  Commencer <ArrowRight size={16} className="transition group-hover:translate-x-1" />
                </Button>
              </Link>
              <Link to="/contact">
                <Button variant="secondary" className="w-full sm:w-auto">Parler à l’équipe</Button>
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.15 }}
            className="relative mx-auto w-full max-w-md"
          >
            <img
              src={c.image}
              alt={c.alt}
              className={`aspect-[4/5] w-full rounded-[2.2rem] object-cover shadow-2xl ring-4 ring-white/70 dark:ring-white/10 ${care ? "shadow-care/25" : "shadow-mina/25"}`}
            />
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -bottom-6 -left-4 flex items-center gap-3 rounded-2xl border border-white/60 bg-white/80 p-3 pr-5 shadow-xl backdrop-blur-xl md:-left-10 dark:border-white/10 dark:bg-slate-900/80"
            >
              <span className={`grid h-10 w-10 place-items-center rounded-xl text-white ${care ? "bg-care" : "bg-mina"}`}>
                <ChipIcon size={18} />
              </span>
              <div>
                <p className="text-sm font-extrabold">{chipTitle}</p>
                <p className="text-xs text-slate-500">{chipSub}</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <section className="px-5 py-20">
        <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-3">
          {c.points.map(([Icon, t, d], i) => (
            <motion.div key={t} {...fadeUp(i)} whileHover={{ y: -6 }}>
              <Card className="group h-full transition-shadow duration-300 hover:shadow-[0_24px_60px_rgba(15,118,110,.14)]">
                <div
                  className={`inline-flex rounded-2xl p-3 transition duration-300 group-hover:rotate-6 ${
                    care ? "bg-care/10 text-care" : "bg-mina/10 text-mina"
                  }`}
                >
                  <Icon />
                </div>
                <h2 className="mt-6 text-lg font-extrabold">{t}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">{d}</p>
              </Card>
            </motion.div>
          ))}
        </div>

        {pathname === "/tarifs" && (
          <div className="mx-auto mt-10 grid max-w-6xl gap-5 md:grid-cols-3">
            {PLANS.map(([name, price, per], i) => (
              <motion.div key={name} {...fadeUp(i)}>
                <Card className={`text-center ${i === 2 ? "border-2 border-mina" : ""}`}>
                  <p className="font-extrabold">{name}</p>
                  <p className="mt-3 text-3xl font-extrabold text-mina">{price}</p>
                  <p className="text-xs text-slate-400">{per}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        )}

        {pathname === "/contact" && (
          <motion.div {...fadeUp()} className="mt-12">
            <ContactForm />
          </motion.div>
        )}
      </section>
      <Footer />
    </main>
  );
}

export function ErrorPage({ forbidden = false }: { forbidden?: boolean }) {
  return (
    <div className="flex min-h-[80vh] items-center justify-center px-5 text-center">
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}>
        <p className="text-8xl font-extrabold text-mina/20">{forbidden ? "403" : "404"}</p>
        <h1 className="mt-4 text-3xl font-extrabold">
          {forbidden ? "Accès non autorisé" : "Cette page s’est égarée"}
        </h1>
        <p className="mt-3 text-sm text-slate-500">
          {forbidden
            ? "Ton rôle ne permet pas d’accéder à cet espace."
            : "La page demandée n’existe pas ou a été déplacée."}
        </p>
        <Link to="/" className="mt-7 inline-block">
          <Button>Retour à l’accueil</Button>
        </Link>
      </motion.div>
    </div>
  );
}
