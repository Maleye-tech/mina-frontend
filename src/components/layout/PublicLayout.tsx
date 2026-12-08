

import { useEffect, useState } from "react";
import { Link, Outlet, useLocation } from "react-router";
import { AnimatePresence, motion } from "motion/react";
import { Menu, Moon, Sun, X } from "lucide-react";
import { Logo } from "../ui/Logo";
import { Button } from "../ui/Primitives";
import { useThemeStore } from "../../store/themeStore";

const LINKS = [
  ["Fonctionnalités", "/#fonctionnalites"],
  ["Mina Care", "/mina-care"],
  ["Tarifs", "/tarifs"],
  ["Partenaires", "/partenaires"],
  ["FAQ", "/#faq"],
] as const;

let initialLoadDone = false;

export function PublicLayout() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { dark, toggle } = useThemeStore();
  const { pathname, hash } = useLocation();

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  // Empêche le navigateur de restaurer l'ancienne position de scroll au rechargement
  useEffect(() => {
    if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";
  }, []);

  // Ferme le menu, remonte en haut ou descend vers l'ancre (#faq, #fonctionnalites…)
  useEffect(() => {
    setOpen(false);
    const h = window.location.hash;

    // Au premier chargement (actualisation) : toujours revenir tout en haut, sans ancre
    if (!initialLoadDone) {
      initialLoadDone = true;
      if (h) window.history.replaceState(null, "", window.location.pathname + window.location.search);
      window.scrollTo(0, 0);
      return;
    }

    if (h) {
      const t = setTimeout(
        () => document.getElementById(h.slice(1))?.scrollIntoView({ behavior: "smooth" }),
        200,
      );
      return () => clearTimeout(t);
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return (
    <div className="min-h-screen bg-canvas text-ink dark:bg-[#09111f] dark:text-slate-100">
      <header
        className={`sticky top-0 z-50 border-b transition-all duration-300 ${
          scrolled
            ? "glass border-line/70 shadow-[0_8px_30px_rgba(11,37,69,.06)] dark:border-white/10"
            : "border-transparent bg-[#f2f7f5] dark:bg-[#0a1624]"
        }`}
      >
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 lg:px-8">
          <Logo />

          <nav className="hidden items-center gap-8 lg:flex" aria-label="Navigation principale">
            {LINKS.map(([label, href]) => {
              const active = pathname === href;
              return (
                <Link
                  key={label}
                  to={href}
                  className={`group relative py-2 text-sm font-semibold transition-colors hover:text-mina ${
                    active ? "text-mina" : "text-slate-600 dark:text-slate-300"
                  }`}
                >
                  {label}
                  <span
                    className={`absolute inset-x-0 -bottom-0.5 h-0.5 origin-left rounded-full bg-mina transition-transform duration-300 ${
                      active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                    }`}
                  />
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            <button
              onClick={toggle}
              className="rounded-xl p-3 text-slate-500 transition hover:bg-slate-100 dark:hover:bg-white/8"
              aria-label="Changer le thème"
            >
              <motion.span key={String(dark)} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} className="block">
                {dark ? <Sun size={18} /> : <Moon size={18} />}
              </motion.span>
            </button>
            <Link to="/login">
              <Button variant="ghost">Se connecter</Button>
            </Link>
            <Link to="/register">
              <Button className="transition hover:-translate-y-0.5">Essai gratuit 3 jours</Button>
            </Link>
          </div>

          <button
            onClick={() => setOpen(!open)}
            className="rounded-xl p-2 lg:hidden"
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={open}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden border-t border-line bg-white lg:hidden dark:border-white/8 dark:bg-[#0a1624]"
            >
              <div className="px-5 py-4">
                {LINKS.map(([label, href], i) => (
                  <motion.div key={label} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * i }}>
                    <Link
                      to={href}
                      className="block border-b border-line py-3.5 font-semibold dark:border-white/8"
                    >
                      {label}
                    </Link>
                  </motion.div>
                ))}
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <Link to="/login">
                    <Button variant="secondary" className="w-full">Connexion</Button>
                  </Link>
                  <Link to="/register">
                    <Button className="w-full">Essai gratuit</Button>
                  </Link>
                </div>
                <button onClick={toggle} className="mt-4 flex items-center gap-2 text-sm font-semibold text-slate-500">
                  {dark ? <Sun size={16} /> : <Moon size={16} />}
                  {dark ? "Mode clair" : "Mode sombre"}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
      <Outlet />
    </div>
  );
}
