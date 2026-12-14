import { leggiDati, variazione } from "@/lib/data";
import {
  descrizioneConfronto,
  filtraGiorni,
  intervalloIt,
  leggiPeriodo,
  parametriPeriodo,
  totaliPeriodo,
} from "@/lib/periodo";
import { GraficoAndamento } from "@/components/grafici";
import { SelettorePeriodo } from "@/components/periodo";
import {
  AvvisoEsempio,
  IntestazionePagina,
  NotePeriodo,
  Numero,
  PulsanteScarica,
  RigaDownload,
  Scheda,
  formatta,
  tonoVariazione,
} from "@/components/ui";

export default async function Panoramica({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const periodo = leggiPeriodo(searchParams);
  const dati = await leggiDati(periodo);
  const google = totaliPeriodo(dati.googleGiorni, periodo);
  const bing = totaliPeriodo(dati.bingGiorni, periodo);
  const ctrGoogle = google.adesso.impressioni
    ? ((google.adesso.click / google.adesso.impressioni) * 100).toFixed(1).replace(".", ",")
    : "0";
  const giorniGooglePeriodo = filtraGiorni(dati.googleGiorni, google.intervallo);
  const posizione = giorniGooglePeriodo.length
    ? (
        giorniGooglePeriodo.reduce((t, g) => t + (g.posizione || 0), 0) /
        Math.max(1, giorniGooglePeriodo.length)
      )
        .toFixed(1)
        .replace(".", ",")
    : "-";
  const googleAssente = google.giorniAdesso === 0;
  const bingAssente = bing.giorniAdesso === 0;
  const confronto = descrizioneConfronto(periodo);
  const parametri = parametriPeriodo(periodo);

  const descrizione =
    `${periodo.etichetta.toLowerCase()}. ` +
    (googleAssente
      ? "Google: nessun giorno con dati in questo periodo. "
      : `Google ${intervalloIt(google.intervallo.inizio, google.intervallo.fine)}` +
        (google.ultimoGiorno ? ` (ultimo giorno con dati: ${intervalloIt(google.ultimoGiorno, google.ultimoGiorno)})` : "") +
        ". ") +
    (bingAssente
      ? "Bing: nessun giorno con dati in questo periodo."
      : `Bing ${intervalloIt(bing.intervallo.inizio, bing.intervallo.fine)}.`);

  return (
    <>
      <IntestazionePagina titolo="Panoramica">
        Come va il sito su Google e su Bing nel periodo scelto, {confronto}. Impressioni vuol
        dire: quante volte il sito è apparso nei risultati. Google aggiorna i dati con 2-3 giorni
        di ritardo, quindi «un giorno» è l&apos;ultimo giorno disponibile, non oggi; i totali
        Bing includono più sezioni di Bing, non solo la ricerca web classica.
      </IntestazionePagina>
      <SelettorePeriodo periodo={periodo} percorso="/" descrizione={descrizione} />
      <AvvisoEsempio messaggi={dati.avvisi} />
      <NotePeriodo note={dati.notePeriodo} />
      <RigaDownload>
        <PulsanteScarica tipo="panoramica" parametri={parametri}>
          Scarica CSV serie del periodo
        </PulsanteScarica>
        <PulsanteScarica tipo="tutto" parametri={parametri}>
          Scarica tutto (JSON)
        </PulsanteScarica>
        <span className="text-sm text-slate-500">
          File per Excel e per le tue analisi, con il periodo scelto nel nome del file: se un
          motore è in errore, nel file c&apos;è l&apos;altro motore e una nota che lo spiega.
        </span>
      </RigaDownload>
      <div className="grid gap-5 md:grid-cols-2">
        <Scheda titolo="Google" accento="google">
          {googleAssente ? (
            <p className="mb-3 rounded-xl bg-amber-50 p-3 text-sm leading-relaxed text-amber-900">
              Nessun dato Google in questo periodo: i numeri qui sotto sono a zero perché Google
              non ha risposto o non ha ancora dati per queste date, non perché il sito ha avuto
              zero visite.
            </p>
          ) : (
            <p className="mb-3 text-sm text-slate-500">
              {intervalloIt(google.intervallo.inizio, google.intervallo.fine)} · variazioni{" "}
              {confronto}
            </p>
          )}
          <div className="grid grid-cols-2 gap-3">
            <Numero
              etichetta="Click"
              valore={formatta(google.adesso.click)}
              sotto={googleAssente ? "nessun dato" : variazione(google.adesso.click, google.prima.click)}
              tono={tonoVariazione(google.adesso.click, google.prima.click)}
            />
            <Numero
              etichetta="Impressioni"
              valore={formatta(google.adesso.impressioni)}
              sotto={
                googleAssente
                  ? "nessun dato"
                  : variazione(google.adesso.impressioni, google.prima.impressioni)
              }
              tono={tonoVariazione(google.adesso.impressioni, google.prima.impressioni)}
            />
            <Numero etichetta="CTR medio" valore={`${ctrGoogle}%`} sotto="click diviso impressioni" />
            <Numero etichetta="Posizione media" valore={posizione} sotto="1 vuol dire primo risultato" />
          </div>
        </Scheda>
        <Scheda titolo="Bing" accento="bing">
          {bingAssente ? (
            <p className="mb-3 rounded-xl bg-amber-50 p-3 text-sm leading-relaxed text-amber-900">
              Nessun dato Bing in questo periodo: i numeri qui sotto sono a zero perché Bing non
              ha risposto o non ha ancora dati per queste date, non perché il sito ha avuto zero
              visite.
            </p>
          ) : (
            <p className="mb-3 text-sm text-slate-500">
              {intervalloIt(bing.intervallo.inizio, bing.intervallo.fine)} · variazioni {confronto}
            </p>
          )}
          <div className="grid grid-cols-2 gap-3">
            <Numero
              etichetta="Click"
              valore={formatta(bing.adesso.click)}
              sotto={bingAssente ? "nessun dato" : variazione(bing.adesso.click, bing.prima.click)}
              tono={tonoVariazione(bing.adesso.click, bing.prima.click)}
            />
            <Numero
              etichetta="Impressioni"
              valore={formatta(bing.adesso.impressioni)}
              sotto={
                bingAssente
                  ? "nessun dato"
                  : variazione(bing.adesso.impressioni, bing.prima.impressioni)
              }
              tono={tonoVariazione(bing.adesso.impressioni, bing.prima.impressioni)}
            />
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-500">
            Bing, nei totali giornalieri, dà click e impressioni: CTR e posizione media li trovi
            nelle pagine Ricerche e Pagine. È normale che i riquadri non siano identici.
          </p>
        </Scheda>
      </div>
      <div className="mt-5">
        <Scheda
          titolo={
            periodo.giorni === 1
              ? "Ultimo giorno disponibile, confronto con il giorno prima"
              : periodo.giorni <= 31
                ? "Andamento giorno per giorno"
                : "Andamento settimana per settimana"
          }
        >
          <GraficoAndamento google={dati.googleGiorni} bing={dati.bingGiorni} periodo={periodo} />
        </Scheda>
      </div>
    </>
  );
}
