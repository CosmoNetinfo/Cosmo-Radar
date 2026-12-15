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
      className="h-10 w-10 shrink-0 md:h-12 md:w-12"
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
      <div className="flex items-center gap-3 p-4 md:p-5">
        <MarchioRadar />
        <div>
          <p className="text-xl font-bold leading-tight md:text-2xl">Cosmo Radar</p>
          <p className="mt-0.5 hidden text-sm leading-snug text-slate-300 sm:block">
            Google e Bing in un unico spazio, in italiano.
          </p>
        </div>
      </div>
      <nav
        aria-label="Pagine di Cosmo Radar"
        className="fixed inset-x-0 bottom-0 z-40 flex gap-1 overflow-x-auto border-t border-white/10 bg-cosmo-notte/95 px-2 pb-[env(safe-area-inset-bottom)] pt-2 shadow-[0_-8px_24px_rgba(11,18,32,0.35)] backdrop-blur md:static md:flex-col md:overflow-visible md:border-0 md:bg-transparent md:px-3 md:pb-5 md:pt-0 md:shadow-none"
      >
        {VOCI.map((v) => {
          const attiva = percorso === v.href;
          return (
            <Link
              key={v.href}
              href={`${v.href}${suffisso}`}
              aria-current={attiva ? "page" : undefined}
              className={
                attiva
                  ? "flex min-h-14 min-w-[4.6rem] shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl bg-cosmo-blu px-2 py-1.5 text-center text-[11px] font-semibold leading-tight text-white shadow-md shadow-blue-950/40 ring-1 ring-cosmo-cielo/50 md:min-h-0 md:min-w-0 md:flex-row md:justify-start md:gap-2.5 md:px-3.5 md:py-2.5 md:text-left md:text-sm"
                  : "flex min-h-14 min-w-[4.6rem] shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1.5 text-center text-[11px] leading-tight text-slate-200 transition hover:bg-white/10 hover:text-white md:min-h-0 md:min-w-0 md:flex-row md:justify-start md:gap-2.5 md:px-3.5 md:py-2.5 md:text-left md:text-sm"
              }
            >
              <span aria-hidden="true" className="text-lg leading-none md:text-base">{v.icona}</span>
              <span>{v.nome.replace(" motori", "").replace(" e crescita", "")}</span>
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
