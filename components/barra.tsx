"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

// Barra laterale di Cosmo Radar. Il marchio è il radar già usato come
// icona dell'app, disegnato in SVG: niente ritagli o adesivi. Il periodo
// scelto resta nell'indirizzo cambiando pagina, così non si perde.

const VOCI = [
  { href: "/", nome: "Panoramica", icona: "🛸" },
  { href: "/ricerche", nome: "Ricerche", icona: "🔎" },
  { href: "/pagine", nome: "Pagine", icona: "📄" },
  { href: "/indicizzazione", nome: "Indicizzazione", icona: "🧭" },
  { href: "/avvisi", nome: "Avvisi", icona: "🔔" },
  { href: "/confronto", nome: "Confronto motori", icona: "⚖️" },
  { href: "/idee", nome: "Idee e crescita", icona: "💡" },
  { href: "/impostazioni", nome: "Impostazioni", icona: "⚙️" },
];

function MarchioRadar() {
  return (
    <svg
      viewBox="0 0 100 100"
      className="h-12 w-12 shrink-0"
      role="img"
      aria-label="Marchio Cosmo Radar"
    >
      <circle cx="50" cy="50" r="46" fill="#0b1220" stroke="#38bdf8" strokeWidth="2" />
      <circle cx="50" cy="50" r="34" fill="none" stroke="#38bdf8" strokeWidth="3" opacity="0.75" />
      <circle cx="50" cy="50" r="20" fill="none" stroke="#38bdf8" strokeWidth="3" opacity="0.9" />
      <circle cx="50" cy="50" r="6" fill="#38bdf8" />
      <line x1="50" y1="50" x2="78" y2="24" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
      <circle cx="70" cy="62" r="4" fill="#7dd3fc" />
    </svg>
  );
}

export function BarraLaterale() {
  const percorso = usePathname();
  const parametri = useSearchParams();
  const periodo = parametri.get("periodo");
  const query = new URLSearchParams();
  if (periodo) {
    query.set("periodo", periodo);
    const da = parametri.get("da");
    const a = parametri.get("a");
    if (da) query.set("da", da);
    if (a) query.set("a", a);
  }
  const suffisso = query.toString() ? `?${query.toString()}` : "";

  return (
    <aside className="w-full shrink-0 bg-gradient-to-b from-cosmo-notte via-[#0e1a33] to-[#12305e] text-white md:sticky md:top-0 md:min-h-screen md:w-64">
      <div className="flex items-center gap-3 p-5">
        <MarchioRadar />
        <div>
          <p className="text-2xl font-bold leading-tight">Cosmo Radar</p>
          <p className="mt-0.5 text-sm leading-snug text-slate-300">
            Google e Bing in un unico spazio, in italiano.
          </p>
        </div>
      </div>
      <nav aria-label="Pagine di Cosmo Radar" className="flex gap-1 overflow-x-auto px-3 pb-5 md:flex-col md:overflow-visible">
        {VOCI.map((v) => {
          const attiva = percorso === v.href;
          return (
            <Link
              key={v.href}
              href={`${v.href}${suffisso}`}
              aria-current={attiva ? "page" : undefined}
              className={
                attiva
                  ? "flex shrink-0 items-center gap-2.5 rounded-xl bg-cosmo-blu px-3.5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-950/40 ring-1 ring-cosmo-cielo/50"
                  : "flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm text-slate-200 transition hover:bg-white/10 hover:text-white"
              }
            >
              <span aria-hidden="true">{v.icona}</span>
              {v.nome}
            </Link>
          );
        })}
      </nav>
      <p className="hidden px-5 pb-6 text-xs leading-relaxed text-slate-400 md:block">
        Dati in sola lettura da Google Search Console e Bing Webmaster Tools. L&apos;app non
        modifica nulla sui motori.
      </p>
    </aside>
  );
}
