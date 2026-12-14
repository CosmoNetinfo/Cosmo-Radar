import { leggiDati, totali, variazione } from "@/lib/data";
import { AvvisoEsempio, GraficoGiornaliero, Numero, Scheda, formatta } from "@/components/ui";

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

  return (
    <>
      <h1 className="mb-1 text-3xl font-bold">Panoramica</h1>
      <p className="mb-5 text-slate-600">
        Ultimi 28 giorni contro i 28 giorni prima. Impressioni vuol dire: quante volte il sito è
        apparso nei risultati. Google aggiorna i dati con 2-3 giorni di ritardo; i totali Bing
        includono più sezioni di Bing, non solo la ricerca web classica.
      </p>
      <AvvisoEsempio messaggi={dati.avvisi} />
      <div className="grid gap-5 md:grid-cols-2">
        <Scheda titolo="Google">
          <div className="grid grid-cols-2 gap-4">
            <Numero etichetta="Click" valore={formatta(google.adesso.click)} sotto={variazione(google.adesso.click, google.prima.click)} />
            <Numero etichetta="Impressioni" valore={formatta(google.adesso.impressioni)} sotto={variazione(google.adesso.impressioni, google.prima.impressioni)} />
            <Numero etichetta="CTR medio" valore={`${ctrGoogle}%`} sotto="click diviso impressioni" />
            <Numero etichetta="Posizione media" valore={posizione} sotto="1 vuol dire primo risultato" />
          </div>
        </Scheda>
        <Scheda titolo="Bing">
          <div className="grid grid-cols-2 gap-4">
            <Numero etichetta="Click" valore={formatta(bing.adesso.click)} sotto={variazione(bing.adesso.click, bing.prima.click)} />
            <Numero etichetta="Impressioni" valore={formatta(bing.adesso.impressioni)} sotto={variazione(bing.adesso.impressioni, bing.prima.impressioni)} />
          </div>
          <p className="mt-3 text-sm text-slate-500">
            Bing, nei totali giornalieri, dà click e impressioni: CTR e posizione media li trovi
            nelle pagine Ricerche e Pagine. È normale che i riquadri non siano identici.
          </p>
        </Scheda>
      </div>
      <div className="mt-5">
        <Scheda titolo="Click al giorno">
          <GraficoGiornaliero google={dati.googleGiorni} bing={dati.bingGiorni} />
        </Scheda>
      </div>
    </>
  );
}
