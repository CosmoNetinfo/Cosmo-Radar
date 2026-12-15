import { leggiDati } from "@/lib/data";
import { intervalloIt, leggiPeriodo, parametriPeriodo } from "@/lib/periodo";
import { SelettorePeriodo } from "@/components/periodo";
import {
  AvvisoEsempio,
  ContenitoreTabella,
  IntestazionePagina,
  NotePeriodo,
  PulsanteScarica,
  RigaDownload,
  Scheda,
  decimale,
  formatta,
} from "@/components/ui";

function percorso(url: string): string {
  try {
    return new URL(url).pathname;
  } catch {
    return url;
  }
}

export default async function Pagine({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const periodo = leggiPeriodo(searchParams);
  const dati = await leggiDati(periodo);
  const parametri = parametriPeriodo(periodo);
  const totale = (righe: Array<{ click: number; impressioni: number }>) => ({
    click: righe.reduce((t, r) => t + r.click, 0),
    impressioni: righe.reduce((t, r) => t + r.impressioni, 0),
  });
  const totaleGoogle = totale(dati.googlePagine);
  const totaleBing = totale(dati.bingPagine);

  const descrizione =
    `${periodo.etichetta.toLowerCase()}. ` +
    (dati.intervalloGoogle
      ? `Google ${intervalloIt(dati.intervalloGoogle.inizio, dati.intervalloGoogle.fine)}. `
      : "") +
    (dati.bingCopertura
      ? `Bing a settimane: copertura dal ${intervalloIt(dati.bingCopertura.da, dati.bingCopertura.a)}.`
      : "Bing: nessuna settimana nel periodo scelto.");

  return (
    <>
      <IntestazionePagina titolo="Pagine">
        Quali articoli e pagine portano visite dai motori nel periodo scelto. Google dà le
        pagine principali del periodo esatto; Bing le dà a settimane, quindi per un giorno o una
        settimana le tabelle Bing coprono le settimane che toccano il periodo, detto chiaro qui
        sotto.
      </IntestazionePagina>
      <SelettorePeriodo periodo={periodo} percorso="/pagine" descrizione={descrizione} />
      <AvvisoEsempio messaggi={dati.avvisi} />
      <NotePeriodo note={dati.notePeriodo} />
      <RigaDownload>
        <PulsanteScarica tipo="pagine" parametri={parametri}>
          Scarica CSV pagine del periodo
        </PulsanteScarica>
        <span className="text-sm text-slate-500">
          Google e Bing nello stesso file, con la colonna Motore, gli indirizzi completi e il
          periodo nel nome del file.
        </span>
      </RigaDownload>
      <div className="grid gap-5 lg:grid-cols-2">
        <Scheda titolo="Pagine su Google" accento="google">
          {dati.googlePagine.length === 0 ? (
            <p className="mb-3 text-slate-500">
              Nessun dato Google da mostrare in questo periodo: guarda l&apos;avviso qui sopra e
              le Impostazioni.
            </p>
          ) : (
            <p className="mb-3 text-sm text-slate-500">
              {formatta(dati.googlePagine.length)} pagine principali ·{" "}
              {formatta(totaleGoogle.click)} click · {formatta(totaleGoogle.impressioni)}{" "}
              impressioni nel periodo scelto
            </p>
          )}
          <ContenitoreTabella>
            <table className="min-w-[460px]">
              <thead>
                <tr>
                  <th>Pagina</th>
                  <th>Click</th>
                  <th>Impressioni</th>
                  <th>CTR</th>
                  <th>Posizione</th>
                </tr>
              </thead>
              <tbody>
                {dati.googlePagine.map((p, i) => (
                  <tr key={`${p.pagina}-${i}`}>
                    <td className="break-all">{percorso(p.pagina)}</td>
                    <td className="font-semibold">{formatta(p.click)}</td>
                    <td>{formatta(p.impressioni)}</td>
                    <td>{p.ctr !== undefined ? decimale(p.ctr * 100, "%") : "-"}</td>
                    <td>{decimale(p.posizione)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ContenitoreTabella>
        </Scheda>
        <Scheda titolo="Pagine su Bing" accento="bing">
          {dati.bingPagine.length === 0 ? (
            <p className="mb-3 text-slate-500">
              Nessun dato Bing da mostrare per le settimane del periodo scelto: guarda
              l&apos;avviso qui sopra e le Impostazioni.
            </p>
          ) : (
            <p className="mb-3 text-sm text-slate-500">
              {formatta(dati.bingPagine.length)} pagine principali · {formatta(totaleBing.click)}{" "}
              click · {formatta(totaleBing.impressioni)} impressioni nelle settimane che toccano
              il periodo
            </p>
          )}
          <ContenitoreTabella>
            <table className="min-w-[460px]">
              <thead>
                <tr>
                  <th>Pagina</th>
                  <th>Click</th>
                  <th>Impressioni</th>
                  <th>Pos. click</th>
                  <th>Pos. impressioni</th>
                </tr>
              </thead>
              <tbody>
                {dati.bingPagine.map((p, i) => (
                  <tr key={`${p.pagina}-${i}`}>
                    <td className="break-all">{percorso(p.pagina)}</td>
                    <td className="font-semibold">{formatta(p.click)}</td>
                    <td>{formatta(p.impressioni)}</td>
                    <td>{decimale(p.posizioneClick)}</td>
                    <td>{decimale(p.posizioneImpressioni)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ContenitoreTabella>
        </Scheda>
      </div>
    </>
  );
}
