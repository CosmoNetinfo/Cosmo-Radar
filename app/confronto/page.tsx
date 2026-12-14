import { confrontoRicerche } from "@/lib/csv";
import { leggiDati, totali } from "@/lib/data";
import { GraficoQuota } from "@/components/grafici";
import { AvvisoEsempio, PulsanteScarica, RigaDownload, Scheda, formatta } from "@/components/ui";

export default async function Confronto() {
  const dati = await leggiDati();
  const google = totali(dati.googleGiorni, 28).adesso;
  const bing = totali(dati.bingGiorni, 28).adesso;
  const googleAssente = dati.googleGiorni.length === 0;
  const bingAssente = dati.bingGiorni.length === 0;

  const righe = confrontoRicerche(dati);
  const entrambe = righe.filter((r) => r.presenza === "Entrambi");
  const soloGoogle = righe.filter((r) => r.presenza === "Solo Google");
  const soloBing = righe.filter((r) => r.presenza === "Solo Bing");

  return (
    <>
      <h1 className="mb-1 text-3xl font-bold">Confronto motori</h1>
      <p className="mb-5 text-slate-600">
        Su Google e Bing ci trovano per le stesse cose? Il confronto serve a farsi domande, non a
        dichiarare un vincitore: Bing ha dati più poveri e aggiornati più lentamente su ricerche
        e pagine, Google ha dati più ricchi ma con ritardo di alcuni giorni.
      </p>
      <AvvisoEsempio messaggi={dati.avvisi} />
      <RigaDownload>
        <PulsanteScarica tipo="confronto">Scarica CSV confronto</PulsanteScarica>
        <span className="text-sm text-slate-500">
          Ogni ricerca con presenza (entrambi, solo Google, solo Bing) e numeri dei due motori.
        </span>
      </RigaDownload>
      <Scheda titolo="Quota di click, ultimi 28 giorni">
        <GraficoQuota
          googleClick={google.click}
          bingClick={bing.click}
          googleAssente={googleAssente}
          bingAssente={bingAssente}
        />
        <p className="mt-3 text-sm text-slate-500">
          I conteggi non sono perfettamente confrontabili: i totali Bing includono più sezioni di
          Bing, non solo la ricerca web classica.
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
            <ul className="list-disc pl-5">{soloGoogle.slice(0, 15).map((r) => <li key={r.ricerca}>{r.ricerca} ({formatta(r.google?.click || 0)} click Google)</li>)}</ul>
          )}
        </Scheda>
        <Scheda titolo="Forti su Bing, assenti su Google">
          {soloBing.length === 0 ? <p className="text-slate-500">Nessuna.</p> : (
            <ul className="list-disc pl-5">{soloBing.slice(0, 15).map((r) => <li key={r.ricerca}>{r.ricerca} ({formatta(r.bing?.click || 0)} click Bing)</li>)}</ul>
          )}
        </Scheda>
      </div>
    </>
  );
}
