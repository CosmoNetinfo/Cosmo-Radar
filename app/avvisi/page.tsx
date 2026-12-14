import { leggiDati, variazione } from "@/lib/data";
import { AvvisoEsempio, Scheda, formatta } from "@/components/ui";
import type { RigaPagina, RigaRicerca } from "@/lib/types";

type Variazione = { nome: string; adesso: number; prima: number };

function confronta<T extends { click: number }>(
  adesso: T[],
  prima: T[],
  nome: (r: T) => string
): Variazione[] {
  const mappaPrima = new Map(prima.map((r) => [nome(r), r.click]));
  return adesso
    .map((r) => ({ nome: nome(r), adesso: r.click, prima: mappaPrima.get(nome(r)) || 0 }))
    .filter((v) => v.prima > 0 && Math.abs(v.adesso - v.prima) >= 10)
    .sort((a, b) => (a.adesso - a.prima) / a.prima - (b.adesso - b.prima) / b.prima);
}

function Tabella({ titolo, righe }: { titolo: string; righe: Variazione[] }) {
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
  const pagine = confronta<RigaPagina>(dati.googlePagine, dati.googlePaginePrima, (p) => p.pagina);
  const ricerche = confronta<RigaRicerca>(dati.googleRicerche, dati.googleRicerchePrima, (r) => r.ricerca);
  return (
    <>
      <h1 className="mb-1 text-3xl font-bold">Avvisi</h1>
      <p className="mb-5 text-slate-600">
        Cosa guardare oggi: pagine e ricerche Google degli ultimi 28 giorni contro i 28 giorni
        prima. Un calo non dice da solo il motivo: può essere stagione, aggiornamenti dei motori,
        concorrenza o ritardo dei dati. L&apos;app dice «controlla», non «è colpa di questo».
      </p>
      <AvvisoEsempio messaggi={dati.avvisi} />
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
