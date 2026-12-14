import { leggiDati } from "@/lib/data";
import { AvvisoEsempio, PulsanteScarica, RigaDownload, Scheda, decimale, formatta } from "@/components/ui";

function percorso(url: string): string {
  try {
    return new URL(url).pathname;
  } catch {
    return url;
  }
}

export default async function Pagine() {
  const dati = await leggiDati();
  return (
    <>
      <h1 className="mb-1 text-3xl font-bold">Pagine</h1>
      <p className="mb-5 text-slate-600">
        Quali articoli e pagine portano visite dai motori. Google: ultimi 28 giorni. Bing:
        pagine principali, aggiornate a ritmo settimanale.
      </p>
      <AvvisoEsempio messaggi={dati.avvisi} />
      <RigaDownload>
        <PulsanteScarica tipo="pagine">Scarica CSV pagine</PulsanteScarica>
        <span className="text-sm text-slate-500">Google e Bing nello stesso file, con la colonna Motore e gli indirizzi completi.</span>
      </RigaDownload>
      <div className="grid gap-5 lg:grid-cols-2">
        <Scheda titolo="Pagine su Google">
          {dati.googlePagine.length === 0 ? (
            <p className="mb-3 text-slate-500">Nessun dato Google da mostrare: guarda l&apos;avviso qui sopra e le Impostazioni.</p>
          ) : null}
                    <table>
            <thead><tr><th>Pagina</th><th>Click</th><th>Impressioni</th><th>CTR</th><th>Posizione</th></tr></thead>
            <tbody>
              {dati.googlePagine.map((p, i) => (
                <tr key={`${p.pagina}-${i}`}>
                  <td className="break-all">{percorso(p.pagina)}</td><td>{formatta(p.click)}</td>
                  <td>{formatta(p.impressioni)}</td>
                  <td>{p.ctr !== undefined ? decimale(p.ctr * 100, "%") : "-"}</td>
                  <td>{decimale(p.posizione)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Scheda>
        <Scheda titolo="Pagine su Bing">
          {dati.bingPagine.length === 0 ? (
            <p className="mb-3 text-slate-500">Nessun dato Bing da mostrare: guarda l&apos;avviso qui sopra e le Impostazioni.</p>
          ) : null}
                    <table>
            <thead><tr><th>Pagina</th><th>Click</th><th>Impressioni</th><th>Pos. click</th><th>Pos. impressioni</th></tr></thead>
            <tbody>
              {dati.bingPagine.map((p, i) => (
                <tr key={`${p.pagina}-${i}`}>
                  <td className="break-all">{percorso(p.pagina)}</td><td>{formatta(p.click)}</td>
                  <td>{formatta(p.impressioni)}</td>
                  <td>{decimale(p.posizioneClick)}</td>
                  <td>{decimale(p.posizioneImpressioni)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Scheda>
      </div>
    </>
  );
}
