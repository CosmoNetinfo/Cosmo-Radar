import { avvisiPagine, avvisiRicerche, type VariazioneRiga } from "@/lib/avvisi";
import { leggiDati, variazione } from "@/lib/data";
import { GraficoVariazioni } from "@/components/grafici";
import { AvvisoEsempio, PulsanteScarica, RigaDownload, Scheda, formatta } from "@/components/ui";

function Tabella({ titolo, righe }: { titolo: string; righe: VariazioneRiga[] }) {
  return (
    <Scheda titolo={titolo}>
      {righe.length === 0 ? (
        <p className="text-slate-500">Niente di importante da segnalare.</p>
      ) : (
        <table>
          <thead><tr><th>Nome</th><th>Click adesso</th><th>Click prima</th><th>Variazione</th></tr></thead>
          <tbody>
            {righe.slice(0, 15).map((r) => (
              <tr key={r.nome}>
                <td className="break-all">{r.nome}</td>
                <td>{formatta(r.adesso)}</td><td>{formatta(r.prima)}</td>
                <td className={r.adesso < r.prima ? "font-semibold text-red-600" : "font-semibold text-emerald-600"}>
                  {variazione(r.adesso, r.prima)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Scheda>
  );
}

export default async function Avvisi() {
  const dati = await leggiDati();
  const pagine = avvisiPagine(dati);
  const ricerche = avvisiRicerche(dati);
  const googleAssente = dati.googlePagine.length === 0 && dati.googleRicerche.length === 0;
  return (
    <>
      <h1 className="mb-1 text-3xl font-bold">Avvisi</h1>
      <p className="mb-5 text-slate-600">
        Cosa guardare oggi: pagine e ricerche Google degli ultimi 28 giorni contro i 28 giorni
        prima. Un calo non dice da solo il motivo: può essere stagione, aggiornamenti dei motori,
        concorrenza o ritardo dei dati. L&apos;app dice «controlla», non «è colpa di questo».
      </p>
      <AvvisoEsempio messaggi={dati.avvisi} />
      <RigaDownload>
        <PulsanteScarica tipo="avvisi">Scarica CSV avvisi</PulsanteScarica>
        <span className="text-sm text-slate-500">
          Tutte le pagine e ricerche in calo o crescita, non solo le prime in tabella.
        </span>
      </RigaDownload>
      {googleAssente ? (
        <p className="mb-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          ⚠️ Gli avvisi calo/crescita usano i dati Google, che in questo momento non arrivano
          (vedi avviso qui sopra): le tabelle sono vuote per questo, non perché va tutto bene.
        </p>
      ) : null}
      <div className="mb-5 grid gap-5 lg:grid-cols-2">
        <Scheda titolo="Pagine: calo e crescita in grafico">
          <GraficoVariazioni righe={pagine} />
        </Scheda>
        <Scheda titolo="Ricerche: calo e crescita in grafico">
          <GraficoVariazioni righe={ricerche} />
        </Scheda>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Tabella titolo="Pagine Google in calo e crescita" righe={pagine} />
        <Tabella titolo="Ricerche Google in calo e crescita" righe={ricerche} />
      </div>
      {dati.sitemap.some((s) => s.errori > 0) ? (
        <p className="mt-5 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900">
          ⚠️ Una sitemap Google ha errori: guarda la pagina Indicizzazione.
        </p>
      ) : null}
    </>
  );
}
