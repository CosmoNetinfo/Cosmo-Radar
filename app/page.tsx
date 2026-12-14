import { leggiDati, totali, variazione } from "@/lib/data";
import { GraficoAndamento } from "@/components/grafici";
import { AvvisoEsempio, Numero, PulsanteScarica, RigaDownload, Scheda, formatta } from "@/components/ui";

export default async function Panoramica() {
  const dati = await leggiDati();
  const google = totali(dati.googleGiorni, 28);
  const bing = totali(dati.bingGiorni, 28);
  const ctrGoogle = google.adesso.impressioni
    ? ((google.adesso.click / google.adesso.impressioni) * 100).toFixed(1).replace(".", ",")
    : "0";
  const posizione = dati.googleGiorni.length
    ? (dati.googleGiorni.slice(-28).reduce((t, g) => t + (g.posizione || 0), 0) /
        Math.max(1, dati.googleGiorni.slice(-28).length)).toFixed(1).replace(".", ",")
    : "-";
  const googleAssente = dati.googleGiorni.length === 0;
  const bingAssente = dati.bingGiorni.length === 0;

  return (
    <>
      <h1 className="mb-1 text-3xl font-bold">Panoramica</h1>
      <p className="mb-5 text-slate-600">
        Ultimi 28 giorni contro i 28 giorni prima. Impressioni vuol dire: quante volte il sito è
        apparso nei risultati. Google aggiorna i dati con 2-3 giorni di ritardo; i totali Bing
        includono più sezioni di Bing, non solo la ricerca web classica.
      </p>
      <AvvisoEsempio messaggi={dati.avvisi} />
      <RigaDownload>
        <PulsanteScarica tipo="panoramica">Scarica CSV serie giornaliera</PulsanteScarica>
        <PulsanteScarica tipo="tutto">Scarica tutto (JSON)</PulsanteScarica>
        <span className="text-sm text-slate-500">
          File per Excel e per le tue analisi: se un motore è in errore, nel file c&apos;è
          l&apos;altro motore e una nota che lo spiega.
        </span>
      </RigaDownload>
      <div className="grid gap-5 md:grid-cols-2">
        <Scheda titolo="Google">
          {googleAssente ? (
            <p className="mb-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
              Nessun dato Google in questo periodo: i numeri qui sotto sono a zero perché Google
              non ha risposto, non perché il sito ha avuto zero visite.
            </p>
          ) : null}
          <div className="grid grid-cols-2 gap-4">
            <Numero etichetta="Click" valore={formatta(google.adesso.click)} sotto={googleAssente ? "nessun dato" : variazione(google.adesso.click, google.prima.click)} />
            <Numero etichetta="Impressioni" valore={formatta(google.adesso.impressioni)} sotto={googleAssente ? "nessun dato" : variazione(google.adesso.impressioni, google.prima.impressioni)} />
            <Numero etichetta="CTR medio" valore={`${ctrGoogle}%`} sotto="click diviso impressioni" />
            <Numero etichetta="Posizione media" valore={posizione} sotto="1 vuol dire primo risultato" />
          </div>
        </Scheda>
        <Scheda titolo="Bing">
          {bingAssente ? (
            <p className="mb-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
              Nessun dato Bing in questo periodo: i numeri qui sotto sono a zero perché Bing non
              ha risposto, non perché il sito ha avuto zero visite.
            </p>
          ) : null}
          <div className="grid grid-cols-2 gap-4">
            <Numero etichetta="Click" valore={formatta(bing.adesso.click)} sotto={bingAssente ? "nessun dato" : variazione(bing.adesso.click, bing.prima.click)} />
            <Numero etichetta="Impressioni" valore={formatta(bing.adesso.impressioni)} sotto={bingAssente ? "nessun dato" : variazione(bing.adesso.impressioni, bing.prima.impressioni)} />
          </div>
          <p className="mt-3 text-sm text-slate-500">
            Bing, nei totali giornalieri, dà click e impressioni: CTR e posizione media li trovi
            nelle pagine Ricerche e Pagine. È normale che i riquadri non siano identici.
          </p>
        </Scheda>
      </div>
      <div className="mt-5">
        <Scheda titolo="Andamento giorno per giorno">
          <GraficoAndamento google={dati.googleGiorni} bing={dati.bingGiorni} />
        </Scheda>
      </div>
    </>
  );
}
