import { useEffect, useState } from "react";
import { AlertTriangle, Phone } from "lucide-react";
import { useFeaturesStore } from "../../../../store/featuresStore";
import { CareHome } from "./CareHome";
import { CareBooking } from "./CareBooking";
import { CareChat } from "./CareChat";
import { CareResources } from "./CareResources";
import { CareSelfTest } from "./CareSelfTest";
import { CareEvents } from "./CareEvents";

const TABS = [
  "Accueil",
  "Prendre RDV",
  "Tchat sécurisé",
  "Ressources",
  "Auto-évaluation",
  "Événements",
];

function CareHeader({ onSos }: { onSos: () => void }) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div>
        <p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-care">Mina Care</p>
        <h1 className="mt-1 text-2xl font-extrabold">Ton espace bien-être</h1>
      </div>
      <button
        onClick={onSos}
        className="min-h-11 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-lg transition hover:bg-red-700"
      >
        <AlertTriangle className="mr-1.5 inline" size={15} />
        SOS · Aide immédiate
      </button>
    </div>
  );
}

function CareTabs({
  tabs,
  tab,
  onSelect,
}: {
  tabs: string[];
  tab: string;
  onSelect: (tab: string) => void;
}) {
  return (
    <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
      {tabs.map((t) => (
        <button
          key={t}
          onClick={() => onSelect(t)}
          className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold ${tab === t ? "bg-care text-white" : "border border-violet-100 bg-white dark:border-white/10 dark:bg-panel"}`}
        >
          {t}
        </button>
      ))}
    </div>
  );
}

export function CarePage() {
  const [tab, setTab] = useState("Accueil");
  const mentalTests = useFeaturesStore((s) => s.features.mental_tests);
  const loadFeatures = useFeaturesStore((s) => s.load);
  useEffect(() => {
    void loadFeatures();
  }, [loadFeatures]);
  const tabs = mentalTests ? TABS : TABS.filter((t) => t !== "Auto-évaluation");
  const activeTab = tabs.includes(tab) ? tab : "Accueil";
  return (
    <div className="-m-4 min-h-[calc(100vh-72px)] bg-[#f5f3ff] p-4 dark:bg-care/5 md:-m-7 md:p-7">
      <CareHeader onSos={() => setTab("Accueil")} />
      <CareTabs tabs={tabs} tab={activeTab} onSelect={setTab} />
      {activeTab === "Accueil" && <CareHome onOpenChat={() => setTab("Tchat sécurisé")} />}
      {activeTab === "Prendre RDV" && <CareBooking />}
      {activeTab === "Tchat sécurisé" && <CareChat />}
      {activeTab === "Ressources" && <CareResources />}
      {activeTab === "Auto-évaluation" && <CareSelfTest />}
      {activeTab === "Événements" && <CareEvents />}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-white p-4 text-xs leading-5 text-red-700 dark:border-red-400/20 dark:bg-panel dark:text-red-300">
        <span>
          <AlertTriangle className="mr-2 inline" size={15} />
          <strong>En cas de détresse immédiate,</strong> appelle les contacts d’urgence listés sur
          l’accueil Mina Care ou une personne de confiance.
        </span>
        <button
          onClick={() => setTab("Accueil")}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 font-extrabold text-white transition hover:bg-red-700"
        >
          <Phone size={13} />
          Voir les numéros
        </button>
      </div>
    </div>
  );
}
