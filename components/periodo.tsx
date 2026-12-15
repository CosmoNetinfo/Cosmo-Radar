import Link from "next/link";
import {
  PERIODI_PRONTI,
  aggiungiGiorni,
  oggiItalia,
  type Periodo,
} from "@/lib/periodo";

// Selettore del periodo: un giorno (ultimo disponibile), 7 giorni,
// 28 giorni (un mese), 90 giorni (3 mesi) e personalizzata con date.
// I pulsanti sono link con il periodo nell'indirizzo, così il periodo
// resta scelto cambiando pagina e i download lo rispettano.

export function SelettorePeriodo({
  periodo,
  percorso,
  descrizione,
}: {
  periodo: Periodo;
  percorso: string;
  descrizione?: string;
}) {
  const oggi = oggiItalia();
  const daPredefinita = periodo.daInserita || aggiungiGiorni(oggi, -27);
  const aPredefinita = periodo.aInserita || oggi;
  const personalizzataAttiva = periodo.codice === "personalizzata";

  const classiPulsante = (attivo: boolean) =>
    attivo
      ? "inline-flex min-h-11 items-center rounded-full bg-cosmo-blu px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/25 ring-2 ring-cosmo-cielo/60"
      : "inline-flex min-h-11 items-center rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 ring-1 ring-slate-300 transition hover:border-blue-300 hover:bg-blue-50 hover:text-cosmo-blu";

  return (
    <section
      aria-label="Scelta del periodo"
      className="mb-5 rounded-3xl border border-blue-100 bg-gradient-to-br from-blue-50 via-white to-sky-50 p-4 shadow-sm sm:p-5"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-sm font-bold uppercase tracking-wide text-slate-500">
          📅 Periodo
        </span>
        {PERIODI_PRONTI.map((p) => {
          const attivo = periodo.codice === p.codice;
          const href =
            p.codice === "mese" ? percorso : `${percorso}?periodo=${p.codice}`;
          return (
            <Link
              key={p.codice}
              href={href}
              aria-current={attivo ? "true" : undefined}
              className={classiPulsante(attivo)}
              title={p.etichetta}
            >
              {p.codice === "giorno"
                ? "Un giorno"
                : p.codice === "settimana"
                  ? "Una settimana"
                  : p.codice === "mese"
                    ? "Un mese"
                    : "3 mesi"}
              <span className={attivo ? "ml-1.5 font-normal text-blue-100" : "ml-1.5 font-normal text-slate-400"}>
                {p.codice === "giorno" ? "ultimo disponibile" : p.etichettaBreve}
              </span>
            </Link>
          );
        })}
        <span className={classiPulsante(personalizzataAttiva)} aria-current={personalizzataAttiva ? "true" : undefined}>
          Personalizzata
        </span>
      </div>

      <form
        method="get"
        action={percorso}
        className="mt-4 grid grid-cols-2 items-end gap-3 sm:flex sm:flex-wrap"
        aria-label="Periodo personalizzato con data di inizio e fine"
      >
        <input type="hidden" name="periodo" value="personalizzata" />
        <label className="min-w-0 text-sm font-medium text-slate-700">
          <span className="mb-1 block">Data di inizio</span>
          <input
            type="date"
            name="da"
            required
            defaultValue={daPredefinita}
            max={oggi}
            className="min-h-11 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-base sm:w-auto sm:text-sm text-slate-900 shadow-sm focus:border-cosmo-cielo focus:outline-none focus:ring-2 focus:ring-cosmo-cielo/50"
          />
        </label>
        <label className="min-w-0 text-sm font-medium text-slate-700">
          <span className="mb-1 block">Data di fine</span>
          <input
            type="date"
            name="a"
            required
            defaultValue={aPredefinita}
            max={oggi}
            className="min-h-11 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-base sm:w-auto sm:text-sm text-slate-900 shadow-sm focus:border-cosmo-cielo focus:outline-none focus:ring-2 focus:ring-cosmo-cielo/50"
          />
        </label>
        <button
          type="submit"
          className="col-span-2 min-h-11 rounded-full bg-cosmo-notte px-4 py-2.5 text-sm sm:col-span-1 font-semibold text-white shadow-sm transition hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmo-cielo"
        >
          Mostra questo periodo
        </button>
        <span className="col-span-2 text-sm text-slate-500 sm:col-span-1">
          Massimo un anno. Google aggiorna con 2-3 giorni di ritardo: l&apos;ultimo giorno con
          dati non è oggi.
        </span>
      </form>

      {periodo.problemi.map((problema) => (
        <p
          key={problema}
          className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm leading-relaxed text-amber-900"
        >
          ⚠️ {problema}
        </p>
      ))}
      {descrizione ? (
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          <strong className="text-slate-800">Stai vedendo:</strong> {descrizione}
        </p>
      ) : null}
    </section>
  );
}
