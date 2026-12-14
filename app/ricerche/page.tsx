import { leggiDati } from "@/lib/data";
import { AvvisoEsempio, Scheda, formatta } from "@/components/ui";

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
      <div className="grid gap-5 lg:grid-cols-2">
        <Scheda titolo="Ricerche su Google">
          <table>
            <thead><tr><th>Ricerca</th><th>Click</th><th>Impressioni</th><th>CTR</th><th>Posizione</th></tr></thead>
            <tbody>
              {dati.googleRicerche.map((r) => (
                <tr key={r.ricerca}>
                  <td>{r.ricerca}</td><td>{formatta(r.click)}</td><td>{formatta(r.impressioni)}</td>
                  <td>{r.ctr !== undefined ? `${(r.ctr * 100).toFixed(1).replace(".", ",")}%` : "-"}</td>
                  <td>{r.posizione?.toFixed(1).replace(".", ",") || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Scheda>
        <Scheda titolo="Ricerche su Bing">
          <table>
            <thead><tr><th>Ricerca</th><th>Click</th><th>Impressioni</th><th>Pos. click</th><th>Pos. impressioni</th></tr></thead>
            <tbody>
              {dati.bingRicerche.map((r) => (
                <tr key={r.ricerca}>
                  <td>{r.ricerca}</td><td>{formatta(r.click)}</td><td>{formatta(r.impressioni)}</td>
                  <td>{r.posizioneClick?.toFixed(1).replace(".", ",") || "-"}</td>
                  <td>{r.posizioneImpressioni?.toFixed(1).replace(".", ",") || "-"}</td>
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
