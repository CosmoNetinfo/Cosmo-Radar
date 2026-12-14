import { confrontoRicerche } from "@/lib/csv";
import { leggiDati } from "@/lib/data";
import { leggiPeriodo, parametriPeriodo, totaliPeriodo } from "@/lib/periodo";
import { GraficoQuota } from "@/components/grafici";
import { SelettorePeriodo } from "@/components/periodo";
import {
  AvvisoEsempio,
  IntestazionePagina,
  NotePeriodo,
  PulsanteScarica,
  RigaDownload,
  Scheda,
  formatta,
} from "@/components/ui";

export default async function Confronto({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const periodo = leggiPeriodo(searchParams);
  const dati = await leggiDati(periodo);
  const parametri = parametriPeriodo(periodo);
  const googleTotali = totaliPeriodo(dati.googleGiorni, periodo);
  const bingTotali = totaliPeriodo(dati.bingGiorni, periodo);
  const google = googleTotali.adesso;
  const bing = bingTotali.adesso;
  const googleAssente = googleTotali.giorniAdesso === 0;
  const bingAssente = bingTotali.giorniAdesso === 0;

  const righe = confrontoRicerche(dati);
  const entrambe = righe.filter((r) => r.presenza === "Entrambi");
  const soloGoogle = righe.filter((r) => r.presenza === "Solo Google");
  const soloBing = righe.filter((r) => r.presenza === "Solo Bing");

  return (
    <>
      <IntestazionePagina titolo="Confronto motori">
        Su Google e Bing ci trovano per le stesse cose, nel periodo scelto? Il confronto serve a
        farsi domande, non a dichiarare un vincitore: Bing ha dati più poveri e a settimane su
        ricerche e pagine, Google ha dati più ricchi ma con ritardo di alcuni giorni.
      </IntestazionePagina>
      <SelettorePeriodo
        periodo={periodo}
        percorso="/confronto"
        descrizione={`${periodo.etichetta.toLowerCase()}. La quota usa i totali giornalieri; le ricerche Bing coprono le settimane che toccano il periodo.`}
      />
      <AvvisoEsempio messaggi={dati.avvisi} />
      <NotePeriodo note={dati.notePeriodo} />
      <RigaDownload>
        <PulsanteScarica tipo="confronto" parametri={parametri}>Scarica CSV confronto del periodo</PulsanteScarica>
        <span className="text-sm text-slate-500">
          Ogni ricerca con presenza (entrambi, solo Google, solo Bing) e numeri dei due motori.
        </span>
      </RigaDownload>
      <Scheda titolo={`Quota di click, ${periodo.etichetta.toLowerCase()}`}>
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
