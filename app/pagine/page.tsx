import { leggiDati } from "@/lib/data";
import { AvvisoEsempio, Scheda, formatta } from "@/components/ui";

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
      <div className="grid gap-5 lg:grid-cols-2">
        <Scheda titolo="Pagine su Google">
          <table>
            <thead><tr><th>Pagina</th><th>Click</th><th>Impressioni</th><th>CTR</th><th>Posizione</th></tr></thead>
            <tbody>
              {dati.googlePagine.map((p) => (
                <tr key={p.pagina}>
                  <td className="break-all">{percorso(p.pagina)}</td><td>{formatta(p.click)}</td>
                  <td>{formatta(p.impressioni)}</td>
                  <td>{p.ctr !== undefined ? `${(p.ctr * 100).toFixed(1).replace(".", ",")}%` : "-"}</td>
                  <td>{p.posizione?.toFixed(1).replace(".", ",") || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Scheda>
        <Scheda titolo="Pagine su Bing">
          <table>
            <thead><tr><th>Pagina</th><th>Click</th><th>Impressioni</th><th>Pos. click</th><th>Pos. impressioni</th></tr></thead>
            <tbody>
              {dati.bingPagine.map((p) => (
                <tr key={p.pagina}>
                  <td className="break-all">{percorso(p.pagina)}</td><td>{formatta(p.click)}</td>
                  <td>{formatta(p.impressioni)}</td>
                  <td>{p.posizioneClick?.toFixed(1).replace(".", ",") || "-"}</td>
                  <td>{p.posizioneImpressioni?.toFixed(1).replace(".", ",") || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Scheda>
      </div>
    </>
  );
}
