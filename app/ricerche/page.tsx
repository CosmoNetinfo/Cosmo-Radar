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

export default async function Ricerche({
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
  const totaleGoogle = totale(dati.googleRicerche);
  const totaleBing = totale(dati.bingRicerche);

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
      <IntestazionePagina titolo="Ricerche">
        Con quali parole la gente trova il sito nel periodo scelto. Google dà le ricerche
        principali del periodo esatto; Bing le dà a settimane, quindi per un giorno o una
        settimana le tabelle Bing coprono le settimane che toccano il periodo, detto chiaro qui
        sotto. Una ricerca assente su Bing non vuol dire per forza zero visite.
      </IntestazionePagina>
      <SelettorePeriodo periodo={periodo} percorso="/ricerche" descrizione={descrizione} />
      <AvvisoEsempio messaggi={dati.avvisi} />
      <NotePeriodo note={dati.notePeriodo} />
      <RigaDownload>
        <PulsanteScarica tipo="ricerche" parametri={parametri}>
          Scarica CSV ricerche del periodo
        </PulsanteScarica>
        <span className="text-sm text-slate-500">
          Google e Bing nello stesso file, con la colonna Motore e il periodo nel nome del file.
        </span>
      </RigaDownload>
      <div className="grid gap-5 lg:grid-cols-2">
        <Scheda titolo="Ricerche su Google" accento="google">
          {dati.googleRicerche.length === 0 ? (
            <p className="mb-3 text-slate-500">
              Nessun dato Google da mostrare in questo periodo: guarda l&apos;avviso qui sopra e
              le Impostazioni.
            </p>
          ) : (
            <p className="mb-3 text-sm text-slate-500">
              {formatta(dati.googleRicerche.length)} ricerche principali ·{" "}
              {formatta(totaleGoogle.click)} click · {formatta(totaleGoogle.impressioni)}{" "}
              impressioni nel periodo scelto
            </p>
          )}
          <ContenitoreTabella>
            <table className="min-w-[460px]">
              <thead>
                <tr>
                  <th>Ricerca</th>
                  <th>Click</th>
                  <th>Impressioni</th>
                  <th>CTR</th>
                  <th>Posizione</th>
                </tr>
              </thead>
              <tbody>
                {dati.googleRicerche.map((r, i) => (
                  <tr key={`${r.ricerca}-${i}`}>
                    <td>{r.ricerca}</td>
                    <td className="font-semibold">{formatta(r.click)}</td>
                    <td>{formatta(r.impressioni)}</td>
                    <td>{r.ctr !== undefined ? decimale(r.ctr * 100, "%") : "-"}</td>
                    <td>{decimale(r.posizione)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ContenitoreTabella>
        </Scheda>
        <Scheda titolo="Ricerche su Bing" accento="bing">
          {dati.bingRicerche.length === 0 ? (
            <p className="mb-3 text-slate-500">
              Nessun dato Bing da mostrare per le settimane del periodo scelto: guarda
              l&apos;avviso qui sopra e le Impostazioni.
            </p>
          ) : (
            <p className="mb-3 text-sm text-slate-500">
              {formatta(dati.bingRicerche.length)} ricerche principali ·{" "}
              {formatta(totaleBing.click)} click · {formatta(totaleBing.impressioni)} impressioni
              nelle settimane che toccano il periodo
            </p>
          )}
          <ContenitoreTabella>
            <table className="min-w-[460px]">
              <thead>
                <tr>
                  <th>Ricerca</th>
                  <th>Click</th>
                  <th>Impressioni</th>
                  <th>Pos. click</th>
                  <th>Pos. impressioni</th>
                </tr>
              </thead>
              <tbody>
                {dati.bingRicerche.map((r, i) => (
                  <tr key={`${r.ricerca}-${i}`}>
                    <td>{r.ricerca}</td>
                    <td className="font-semibold">{formatta(r.click)}</td>
                    <td>{formatta(r.impressioni)}</td>
                    <td>{decimale(r.posizioneClick)}</td>
                    <td>{decimale(r.posizioneImpressioni)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ContenitoreTabella>
        </Scheda>
      </div>
      <p className="mt-5 text-sm leading-relaxed text-slate-500">
        Occasioni da migliorare: ricerche con tante impressioni e pochi click. Spesso vuol dire
        titolo o descrizione poco convincenti. Con un giorno o una settimana i numeri sono
        piccoli: per decidere cosa scrivere, un mese o 3 mesi danno un quadro più stabile.
      </p>
    </>
  );
}
