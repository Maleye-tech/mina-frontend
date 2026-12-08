import { ArrowUp, ArrowUpRight, HeartPulse, Mail, MapPin, Share2 } from "lucide-react";
import { Link } from "react-router";
import { motion } from "motion/react";
import { Logo } from "../ui/Logo";
import { fadeUp } from "../landing/motionPresets";

const PLATFORM = [
  ["Fonctionnalités", "/#fonctionnalites"],
  ["Mina Care", "/mina-care"],
  ["Tarifs", "/tarifs"],
  ["Partenaires", "/partenaires"],
] as const;

const RESOURCES = ["Centre d’aide", "Confidentialité", "Mentions légales", "CGU"];

const linkClass =
  "relative mb-3.5 block w-fit text-sm text-slate-300 transition-colors duration-300 hover:text-white after:absolute after:-bottom-0.5 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-sun after:transition-transform after:duration-300 hover:after:scale-x-100";

export function Footer() {
  return (
    <footer className="px-3 pb-3 md:px-5 md:pb-5">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-gradient-to-br from-ink via-ink to-[#0b3b45] text-white ring-1 ring-white/10 md:rounded-[2.5rem]">
        {/* Filet de couleur en haut */}
        <div className="h-1 w-full bg-gradient-to-r from-mina via-sun to-care" />

        <div className="px-6 py-8 md:px-8 md:py-10">
          {/* Bandeau d'urgence */}
          <motion.div
            {...fadeUp()}
            className="mb-8 flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-3 text-sm leading-5 text-slate-300 backdrop-blur"
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-sun/15 text-sun">
              <HeartPulse size={16} />
            </span>
            <p className="pt-1">
              <strong className="text-white">Besoin d’aide immédiate ?</strong> En cas de détresse,
              contacte les urgences ou une personne de confiance. Numéros nationaux à configurer
              avec nos partenaires.
            </p>
          </motion.div>

          <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr_1fr]">
            {/* Marque + contact */}
            <motion.div {...fadeUp(0)}>
              <Logo light />
              <p className="mt-4 max-w-sm leading-6 text-slate-300">
                Le compagnon d’études et de bien-être pensé avec et pour les étudiants en santé
                d’Afrique francophone.
              </p>

              <a
                href="mailto:bonjour@mina.sn"
                className="group mt-6 inline-flex items-center gap-2.5 rounded-full bg-white py-2 pl-4 pr-1.5 font-bold text-ink shadow-lg shadow-black/20 transition hover:-translate-y-0.5"
              >
                <Mail size={15} className="text-mina" />
                bonjour@mina.sn
                <span className="grid h-8 w-8 place-items-center rounded-full bg-mina text-white transition duration-300 group-hover:rotate-45">
                  <ArrowUpRight size={15} />
                </span>
              </a>

              <p className="mt-4 flex items-center gap-2 text-sm text-slate-300">
                <MapPin size={14} className="text-sun" />
                Dakar, Sénégal
              </p>

              <div className="mt-4 flex gap-2">
                {["Réseau professionnel", "Réseau social"].map((label) => (
                  <a
                    key={label}
                    href="#"
                    aria-label={label}
                    className="grid h-10 w-10 place-items-center rounded-full border border-white/15 transition duration-300 hover:-translate-y-1 hover:border-mina hover:bg-mina"
                  >
                    <Share2 size={16} />
                  </a>
                ))}
              </div>
            </motion.div>

            {/* Liens */}
            <motion.div {...fadeUp(1)}>
              <h4 className="mb-4 text-sm font-bold text-sun">Plateforme</h4>
              {PLATFORM.map(([label, to]) => (
                <Link key={label} to={to} className={linkClass}>
                  {label}
                </Link>
              ))}
            </motion.div>

            <motion.div {...fadeUp(2)}>
              <h4 className="mb-4 text-sm font-bold text-sun">Ressources</h4>
              {RESOURCES.map((x) => (
                <Link key={x} to="/contact" className={linkClass}>
                  {x}
                </Link>
              ))}
            </motion.div>
          </div>

          {/* Bas de page */}
          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-4 text-[10px] text-slate-400 sm:flex-row">
            <p>
              © {new Date().getFullYear()} Mina. Conçu à Dakar pour l’Afrique.{" "}
              <span className="text-slate-300">Un projet Volkeno.</span>
            </p>
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="group flex items-center gap-2 font-semibold text-slate-300 transition hover:text-white"
              aria-label="Retour en haut de la page"
            >
              Retour en haut
              <span className="grid h-8 w-8 place-items-center rounded-full border border-white/15 transition duration-300 group-hover:-translate-y-1 group-hover:border-mina group-hover:bg-mina">
                <ArrowUp size={14} />
              </span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
