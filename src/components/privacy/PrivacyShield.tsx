import { Heart, Plus, ShieldCheck } from "lucide-react";

function BrandMark() {
  return (
    <div className="inline-flex items-center gap-2.5" aria-hidden="true">
      <div
        className="relative flex h-[34px] w-[34px] items-center justify-center rounded-[11px] bg-[#0F766E]"
      >
        <Plus size={22} color="#fff" strokeWidth={3} className="absolute" />
        <Heart
          size={13}
          color="#F5A524"
          fill="#F5A524"
          strokeWidth={0}
          className="absolute translate-y-[1px]"
        />
      </div>
      <span className="text-xl font-extrabold tracking-tight text-ink dark:text-white">
        mina<span className="text-mina">.</span>
      </span>
    </div>
  );
}

export function PrivacyShield() {
  return (
    <div id="mina-privacy-shield" aria-hidden="true">
      <div className="flex max-w-sm flex-col items-center text-center">
        <BrandMark />
        <div className="mt-8 flex h-14 w-14 items-center justify-center rounded-2xl bg-mina/10 text-mina dark:bg-mina/20">
          <ShieldCheck size={28} />
        </div>
        <p className="mt-4 text-base font-extrabold text-ink dark:text-white">
          Contenu confidentiel masqué
        </p>
        <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">
          Mina protège automatiquement tes données personnelles lorsque l’application n’est plus au
          premier plan.
        </p>
        <p className="mt-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">
          Reviens dans Mina pour reprendre
        </p>
      </div>
    </div>
  );
}
