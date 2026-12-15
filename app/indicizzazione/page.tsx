import { leggiDati } from "@/lib/data";
import { leggiPeriodo } from "@/lib/periodo";
import {
  AvvisoEsempio,
  ContenitoreTabella,
  IntestazionePagina,
  PulsanteScarica,
  RigaDownload,
  Scheda,
  formatta,
} from "@/components/ui";

export default async function Indicizzazione({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const periodo = leggiPeriodo(searchParams);
  const dati = await leggiDati(periodo);
  const scansione = dati.scansioneBing[0];
  return (
    <>
      <IntestazionePagina titolo="Indicizzazione">
        Google e Bing riescono a leggere il sito? Ci sono errori? La sitemap è l&apos;elenco delle
        pagine che dichiariamo ai motori. Nota onesta: tramite API si può controllare lo stato
        di una pagina su Google, ma non premere «Richiedi indicizzazione» al posto tuo. Questa
        pagina mostra lo stato attuale e non dipende dal periodo scelto nelle altre pagine.
      </IntestazionePagina>
      <AvvisoEsempio messaggi={dati.avvisi} />
      <RigaDownload>
        <PulsanteScarica tipo="indicizzazione">Scarica CSV indicizzazione</PulsanteScarica>
        <span className="text-sm text-slate-500">Sitemap Google e scansione Bing giorno per giorno.</span>
      </RigaDownload>
      <div className="grid gap-5 lg:grid-cols-2">
        <Scheda titolo="Sitemap su Google" accento="google">
          {dati.sitemap.length === 0 ? (
            <p className="text-slate-500">Nessuna sitemap letta. Controlla il collegamento Google nelle Impostazioni.</p>
          ) : (
            <ContenitoreTabella>
            <table className="min-w-[460px]">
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
            </ContenitoreTabella>
          )}
        </Scheda>
        <Scheda titolo="Scansione su Bing" accento="bing">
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
