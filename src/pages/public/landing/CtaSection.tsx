import { Link } from "react-router";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { Button } from "../../../components/ui/Primitives";
import { Footer } from "../../../components/layout/Footer";
import { fadeUp } from "../../../components/landing/motionPresets";

export function CtaSection() {
  return (
    <>
      <section className="px-5 pb-24">
        <motion.div
          {...fadeUp()}
          className="relative mx-auto grid max-w-6xl items-center gap-10 overflow-hidden rounded-[32px] bg-gradient-to-br from-mina to-[#094f4b] px-8 py-12 text-white md:grid-cols-[1.1fr_.9fr] md:px-14 md:py-16"
        >
          <div className="relative z-10">
            <h2 className="text-balance text-3xl font-extrabold tracking-tight md:text-5xl">
              Ton prochain chapitre commence aujourd’hui.
            </h2>
            <p className="mt-4 max-w-md text-teal-50">
              3 jours pour découvrir Mina, sans engagement et sans carte bancaire.
            </p>
            <Link to="/register">
              <Button size="lg" className="group mt-8 bg-white text-mina shadow-xl shadow-black/20 transition hover:-translate-y-1 hover:bg-teal-50">
                Commencer mon essai gratuit
                <ArrowRight size={18} className="transition group-hover:translate-x-1" />
              </Button>
            </Link>
          </div>
          <motion.div
            whileHover={{ rotate: 0, scale: 1.02 }}
            initial={{ rotate: 3 }}
            className="relative hidden h-72 overflow-hidden rounded-[2rem] shadow-2xl ring-4 ring-white/30 md:block"
          >
            <img src="/mina3.jpeg" alt="Étudiants en santé souriants" loading="lazy" className="h-full w-full object-cover" />
          </motion.div>
        </motion.div>
      </section>
      <Footer />
    </>
  );
}
