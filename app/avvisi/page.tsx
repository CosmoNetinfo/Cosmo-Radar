import { avvisiPagine, avvisiRicerche, sogliaMovimenti, type VariazioneRiga } from "@/lib/avvisi";
import { leggiDati, variazione } from "@/lib/data";
import { descrizioneConfronto, leggiPeriodo, parametriPeriodo } from "@/lib/periodo";
import { GraficoVariazioni } from "@/components/grafici";
import { SelettorePeriodo } from "@/components/periodo";
import {
  AvvisoEsempio,
  ContenitoreTabella,
  IntestazionePagina,
  NotePeriodo,
  PulsanteScarica,
  RigaDownload,
  Scheda,
  formatta,
} from "@/components/ui";

function Tabella({ titolo, righe }: { titolo: string; righe: VariazioneRiga[] }) {
  return (
    <Scheda titolo={titolo}>
      {righe.length === 0 ? (
        <p className="text-slate-500">Niente di importante da segnalare.</p>
      ) : (
        <ContenitoreTabella>
        <table className="min-w-[480px]">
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
        </ContenitoreTabella>
      )}
    </Scheda>
  );
}

export default async function Avvisi({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const periodo = leggiPeriodo(searchParams);
  const dati = await leggiDati(periodo);
  const parametri = parametriPeriodo(periodo);
  const pagine = avvisiPagine(dati);
  const ricerche = avvisiRicerche(dati);
  const googleAssente = dati.googlePagine.length === 0 && dati.googleRicerche.length === 0;
  return (
    <>
      <IntestazionePagina titolo="Avvisi">
        Cosa guardare oggi: pagine e ricerche Google del periodo scelto,{" "}
        {descrizioneConfronto(periodo)}. Un calo non dice da solo il motivo: può essere stagione,
        aggiornamenti dei motori, concorrenza o ritardo dei dati. L&apos;app dice «controlla»,
        non «è colpa di questo». Con un giorno o una settimana i movimenti sono rumorosi: per le
        decisioni vere guarda un mese o 3 mesi.
      </IntestazionePagina>
      <SelettorePeriodo
        periodo={periodo}
        percorso="/avvisi"
        descrizione={`${periodo.etichetta.toLowerCase()}, ${descrizioneConfronto(periodo)}. Soglia: almeno ${sogliaMovimenti(periodo.giorni)} click di differenza.`}
      />
      <AvvisoEsempio messaggi={dati.avvisi} />
      <NotePeriodo note={dati.notePeriodo} />
      <RigaDownload>
        <PulsanteScarica tipo="avvisi" parametri={parametri}>Scarica CSV avvisi del periodo</PulsanteScarica>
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
          <GraficoVariazioni righe={pagine} etichettaPeriodo={periodo.etichetta.toLowerCase()} />
        </Scheda>
        <Scheda titolo="Ricerche: calo e crescita in grafico">
          <GraficoVariazioni righe={ricerche} etichettaPeriodo={periodo.etichetta.toLowerCase()} />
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
