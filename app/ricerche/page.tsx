import { leggiDati } from "@/lib/data";
import { AvvisoEsempio, PulsanteScarica, RigaDownload, Scheda, decimale, formatta } from "@/components/ui";

export default async function Ricerche() {
  const dati = await leggiDati();
  return (
    <>
      <h1 className="mb-1 text-3xl font-bold">Ricerche</h1>
      <p className="mb-5 text-slate-600">
        Con quali parole la gente trova il sito. Google: ultimi 28 giorni. Bing: ricerche
        principali, aggiornate a ritmo settimanale; una ricerca assente su Bing non vuol dire
        per forza zero visite.
      </p>
      <AvvisoEsempio messaggi={dati.avvisi} />
      <RigaDownload>
        <PulsanteScarica tipo="ricerche">Scarica CSV ricerche</PulsanteScarica>
        <span className="text-sm text-slate-500">Google e Bing nello stesso file, con la colonna Motore.</span>
      </RigaDownload>
      <div className="grid gap-5 lg:grid-cols-2">
        <Scheda titolo="Ricerche su Google">
          {dati.googleRicerche.length === 0 ? (
            <p className="mb-3 text-slate-500">Nessun dato Google da mostrare: guarda l&apos;avviso qui sopra e le Impostazioni.</p>
          ) : null}
                    <table>
            <thead><tr><th>Ricerca</th><th>Click</th><th>Impressioni</th><th>CTR</th><th>Posizione</th></tr></thead>
            <tbody>
              {dati.googleRicerche.map((r, i) => (
                <tr key={`${r.ricerca}-${i}`}>
                  <td>{r.ricerca}</td><td>{formatta(r.click)}</td><td>{formatta(r.impressioni)}</td>
                  <td>{r.ctr !== undefined ? decimale(r.ctr * 100, "%") : "-"}</td>
                  <td>{decimale(r.posizione)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Scheda>
        <Scheda titolo="Ricerche su Bing">
          {dati.bingRicerche.length === 0 ? (
            <p className="mb-3 text-slate-500">Nessun dato Bing da mostrare: guarda l&apos;avviso qui sopra e le Impostazioni.</p>
          ) : null}
                    <table>
            <thead><tr><th>Ricerca</th><th>Click</th><th>Impressioni</th><th>Pos. click</th><th>Pos. impressioni</th></tr></thead>
            <tbody>
              {dati.bingRicerche.map((r, i) => (
                <tr key={`${r.ricerca}-${i}`}>
                  <td>{r.ricerca}</td><td>{formatta(r.click)}</td><td>{formatta(r.impressioni)}</td>
                  <td>{decimale(r.posizioneClick)}</td>
                  <td>{decimale(r.posizioneImpressioni)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Scheda>
      </div>
      <p className="mt-5 text-sm text-slate-500">
        Occasioni da migliorare: ricerche con tante impressioni e pochi click. Spesso vuol dire
        titolo o descrizione poco convincenti.
      </p>
    </>
  );
}
