import { leggiDati, totali } from "@/lib/data";
import { AvvisoEsempio, Scheda, formatta } from "@/components/ui";

export default async function Confronto() {
  const dati = await leggiDati();
  const google = totali(dati.googleGiorni, 28).adesso;
  const bing = totali(dati.bingGiorni, 28).adesso;
  const totaleClick = google.click + bing.click;
  const quotaGoogle = totaleClick ? Math.round((google.click / totaleClick) * 100) : 0;

  const ricercheBing = new Map(dati.bingRicerche.map((r) => [(r.ricerca || "").toLowerCase(), r]));
  const ricercheGoogle = new Map(dati.googleRicerche.map((r) => [(r.ricerca || "").toLowerCase(), r]));
  const entrambe = dati.googleRicerche.filter((r) => ricercheBing.has((r.ricerca || "").toLowerCase()));
  const soloGoogle = dati.googleRicerche.filter((r) => !ricercheBing.has((r.ricerca || "").toLowerCase()));
  const soloBing = dati.bingRicerche.filter((r) => !ricercheGoogle.has((r.ricerca || "").toLowerCase()));

  return (
    <>
      <h1 className="mb-1 text-3xl font-bold">Confronto motori</h1>
      <p className="mb-5 text-slate-600">
        Su Google e Bing ci trovano per le stesse cose? Il confronto serve a farsi domande, non a
        dichiarare un vincitore: Bing ha dati più poveri e aggiornati più lentamente su ricerche
        e pagine, Google ha dati più ricchi ma con ritardo di alcuni giorni.
      </p>
      <AvvisoEsempio messaggi={dati.avvisi} />
      <Scheda titolo="Quota di click, ultimi 28 giorni">
        <p>
          Google {formatta(google.click)} click ({quotaGoogle}%) · Bing {formatta(bing.click)} click (
          {100 - quotaGoogle}%). I conteggi non sono perfettamente confrontabili: i totali Bing
          includono più sezioni di Bing.
        </p>
      </Scheda>
      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <Scheda titolo="Ricerche su entrambi">
          {entrambe.length === 0 ? <p className="text-slate-500">Nessuna ricerca in comune tra le principali.</p> : (
            <ul className="list-disc pl-5">{entrambe.slice(0, 15).map((r) => <li key={r.ricerca}>{r.ricerca}</li>)}</ul>
          )}
        </Scheda>
        <Scheda titolo="Forti su Google, assenti su Bing">
          {soloGoogle.length === 0 ? <p className="text-slate-500">Nessuna.</p> : (
            <ul className="list-disc pl-5">{soloGoogle.slice(0, 15).map((r) => <li key={r.ricerca}>{r.ricerca} ({formatta(r.click)} click Google)</li>)}</ul>
          )}
        </Scheda>
        <Scheda titolo="Forti su Bing, assenti su Google">
          {soloBing.length === 0 ? <p className="text-slate-500">Nessuna.</p> : (
            <ul className="list-disc pl-5">{soloBing.slice(0, 15).map((r) => <li key={r.ricerca}>{r.ricerca} ({formatta(r.click)} click Bing)</li>)}</ul>
          )}
        </Scheda>
      </div>
    </>
  );
}
