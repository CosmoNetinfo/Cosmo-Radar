import { leggiDati } from "@/lib/data";
import { leggiPeriodo, parametriPeriodo } from "@/lib/periodo";
import { SelettorePeriodo } from "@/components/periodo";
import {
  AvvisoEsempio,
  ContenitoreTabella,
  IntestazionePagina,
  NotePeriodo,
  PulsanteScarica,
  Scheda,
} from "@/components/ui";

export default async function Impostazioni({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const periodo = leggiPeriodo(searchParams);
  const dati = await leggiDati(periodo);
  const parametri = parametriPeriodo(periodo);
  return (
    <>
      <IntestazionePagina titolo="Impostazioni">
        Stato dei collegamenti. Questa pagina non mostra mai le chiavi: dice solo se ci sono o se
        mancano. Le chiavi si impostano su Vercel, in Settings → Environment Variables
        (Impostazioni → Variabili d&apos;ambiente), poi serve un nuovo deploy.
      </IntestazionePagina>
      <SelettorePeriodo
        periodo={periodo}
        percorso="/impostazioni"
        descrizione={`I download qui sotto usano il periodo scelto: ${periodo.etichetta.toLowerCase()}. Solo il CSV indicizzazione è senza periodo, perché mostra lo stato attuale.`}
      />
      <AvvisoEsempio messaggi={dati.avvisi} />
      <NotePeriodo note={dati.notePeriodo} />
      <div className="grid gap-5 md:grid-cols-3">
        {dati.collegamenti.map((c) => (
          <Scheda key={c.nome} titolo={c.nome}>
            <p className={c.collegato && !c.errore ? "font-semibold text-emerald-600" : "font-semibold text-amber-600"}>
              {c.collegato && !c.errore ? "✅ Collegato" : c.collegato ? "⚠️ Chiavi presenti, lettura in errore" : "⚠️ Da collegare"}
            </p>
            <p className="mt-2 text-sm text-slate-600">{c.dettaglio}</p>
            {c.errore ? <p className="mt-2 text-sm text-red-600">{c.errore}</p> : null}
          </Scheda>
        ))}
      </div>
      <div className="mt-5">
        <Scheda titolo="Scarica i dati">
          <p className="mb-3 text-sm text-slate-600">
            Ogni pagina ha il suo pulsante Scarica CSV. Da qui puoi scaricare tutto in un unico
            file JSON, con avvisi e stato dei collegamenti inclusi (mai le chiavi). I file
            rispettano il periodo scelto qui sopra e lo portano nel nome; solo il CSV
            indicizzazione è senza periodo. I file CSV sono pensati per Excel italiano:
            separatore punto e virgola, decimali con la virgola. Se un motore è in errore, nel
            file c&apos;è l&apos;altro motore e una nota che lo spiega.
          </p>
          <div className="flex flex-wrap gap-2">
            <PulsanteScarica tipo="tutto" parametri={parametri}>Scarica tutto (JSON)</PulsanteScarica>
            <PulsanteScarica tipo="panoramica" parametri={parametri}>CSV serie giornaliera</PulsanteScarica>
            <PulsanteScarica tipo="ricerche" parametri={parametri}>CSV ricerche</PulsanteScarica>
            <PulsanteScarica tipo="pagine" parametri={parametri}>CSV pagine</PulsanteScarica>
            <PulsanteScarica tipo="indicizzazione">CSV indicizzazione</PulsanteScarica>
            <PulsanteScarica tipo="avvisi" parametri={parametri}>CSV avvisi</PulsanteScarica>
            <PulsanteScarica tipo="confronto" parametri={parametri}>CSV confronto</PulsanteScarica>
            <PulsanteScarica tipo="idee-azioni" parametri={parametri}>CSV azioni della settimana</PulsanteScarica>
            <PulsanteScarica tipo="idee-quasi-prima" parametri={parametri}>CSV quasi in prima pagina</PulsanteScarica>
            <PulsanteScarica tipo="idee-ctr" parametri={parametri}>CSV CTR basso</PulsanteScarica>
            <PulsanteScarica tipo="idee-movimenti" parametri={parametri}>CSV calo e crescita</PulsanteScarica>
            <PulsanteScarica tipo="idee-temi" parametri={parametri}>CSV temi</PulsanteScarica>
            <PulsanteScarica tipo="idee-articoli" parametri={parametri}>CSV idee articoli</PulsanteScarica>
            <PulsanteScarica tipo="idee-divari" parametri={parametri}>CSV divari motori</PulsanteScarica>
          </div>
        </Scheda>
      </div>
      <div className="mt-5">
        <Scheda titolo="Variabili da impostare su Vercel">
          <ContenitoreTabella>
          <table className="min-w-[480px]">
            <thead><tr><th>Nome</th><th>A cosa serve</th></tr></thead>
            <tbody>
              <tr><td>APP_PASSWORD</td><td>Password per entrare nell&apos;app</td></tr>
              <tr><td>GSC_SERVICE_ACCOUNT_JSON</td><td>File JSON dell&apos;account di servizio Google, in una riga sola</td></tr>
              <tr><td>GSC_SITE</td><td>Proprietà Search Console, per esempio sc-domain:cosmonet.info</td></tr>
              <tr><td>BING_API_KEY</td><td>Chiave API di Bing Webmaster Tools</td></tr>
              <tr><td>BING_SITE_URL</td><td>Sito verificato su Bing, per esempio https://www.cosmonet.info/</td></tr>
              <tr><td>SUPABASE_URL</td><td>Facoltativo: storico giornaliero</td></tr>
              <tr><td>SUPABASE_SECRET_KEY</td><td>Facoltativo: chiave segreta Supabase, solo lato server</td></tr>
              <tr><td>CRON_SECRET</td><td>Segreto che protegge la lettura programmata giornaliera</td></tr>
            </tbody>
          </table>
          </ContenitoreTabella>
        </Scheda>
      </div>
    </>
  );
}
