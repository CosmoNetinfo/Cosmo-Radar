import { leggiDati } from "@/lib/data";
import { AvvisoEsempio, PulsanteScarica, RigaDownload, Scheda, formatta } from "@/components/ui";

export default async function Indicizzazione() {
  const dati = await leggiDati();
  const scansione = dati.scansioneBing[0];
  return (
    <>
      <h1 className="mb-1 text-3xl font-bold">Indicizzazione</h1>
      <p className="mb-5 text-slate-600">
        Google e Bing riescono a leggere il sito? Ci sono errori? La sitemap è l&apos;elenco delle
        pagine che dichiariamo ai motori. Nota onesta: tramite API si può controllare lo stato
        di una pagina su Google, ma non premere «Richiedi indicizzazione» al posto tuo.
      </p>
      <AvvisoEsempio messaggi={dati.avvisi} />
      <RigaDownload>
        <PulsanteScarica tipo="indicizzazione">Scarica CSV indicizzazione</PulsanteScarica>
        <span className="text-sm text-slate-500">Sitemap Google e scansione Bing giorno per giorno.</span>
      </RigaDownload>
      <div className="grid gap-5 lg:grid-cols-2">
        <Scheda titolo="Sitemap su Google">
          {dati.sitemap.length === 0 ? (
            <p className="text-slate-500">Nessuna sitemap letta. Controlla il collegamento Google nelle Impostazioni.</p>
          ) : (
            <table>
              <thead><tr><th>Sitemap</th><th>Ultima lettura</th><th>Errori</th><th>Avvisi</th><th>URL dichiarati</th></tr></thead>
              <tbody>
                {dati.sitemap.map((s) => (
                  <tr key={s.percorso}>
                    <td className="break-all">{s.percorso}</td>
                    <td>{s.ultimaLettura ? s.ultimaLettura.slice(0, 10) : "-"}</td>
                    <td>{s.errori}</td><td>{s.avvisi}</td>
                    <td>{s.urlDichiarati !== null ? formatta(s.urlDichiarati) : "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Scheda>
        <Scheda titolo="Scansione su Bing">
          {!scansione ? (
            <p className="text-slate-500">Nessun dato di scansione Bing. Controlla il collegamento Bing nelle Impostazioni.</p>
          ) : (
            <>
              <p className="mb-3 text-sm text-slate-500">Ultimo giorno disponibile: {scansione.data}</p>
              <table>
                <tbody>
                  <tr><td>Pagine scansionate</td><td>{formatta(scansione.pagineScansionate)}</td></tr>
                  <tr><td>Pagine nell&apos;indice</td><td>{formatta(scansione.pagineIndice)}</td></tr>
                  <tr><td>Errori di scansione</td><td>{formatta(scansione.errori)}</td></tr>
                  <tr><td>Risposte ok (2xx)</td><td>{formatta(scansione.risposte2xx)}</td></tr>
                  <tr><td>Reindirizzamenti (3xx)</td><td>{formatta(scansione.risposte3xx)}</td></tr>
                  <tr><td>Pagine non trovate (4xx)</td><td>{formatta(scansione.risposte4xx)}</td></tr>
                  <tr><td>Errori del server (5xx)</td><td>{formatta(scansione.risposte5xx)}</td></tr>
                  <tr><td>Blocchi da robots.txt</td><td>{formatta(scansione.blocchiRobots)}</td></tr>
                </tbody>
              </table>
            </>
          )}
        </Scheda>
      </div>
    </>
  );
}
