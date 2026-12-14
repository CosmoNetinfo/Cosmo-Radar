import { leggiDati } from "@/lib/data";
import { AvvisoEsempio, PulsanteScarica, Scheda } from "@/components/ui";

export default async function Impostazioni() {
  const dati = await leggiDati();
  return (
    <>
      <h1 className="mb-1 text-3xl font-bold">Impostazioni</h1>
      <p className="mb-5 text-slate-600">
        Stato dei collegamenti. Questa pagina non mostra mai le chiavi: dice solo se ci sono o se
        mancano. Le chiavi si impostano su Vercel, in Settings → Environment Variables
        (Impostazioni → Variabili d&apos;ambiente), poi serve un nuovo deploy.
      </p>
      <AvvisoEsempio messaggi={dati.avvisi} />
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
            file JSON, con avvisi e stato dei collegamenti inclusi (mai le chiavi). I file CSV
            sono pensati per Excel italiano: separatore punto e virgola, decimali con la virgola.
            Se un motore è in errore, nel file c&apos;è l&apos;altro motore e una nota che lo
            spiega.
          </p>
          <div className="flex flex-wrap gap-2">
            <PulsanteScarica tipo="tutto">Scarica tutto (JSON)</PulsanteScarica>
            <PulsanteScarica tipo="panoramica">CSV serie giornaliera</PulsanteScarica>
            <PulsanteScarica tipo="ricerche">CSV ricerche</PulsanteScarica>
            <PulsanteScarica tipo="pagine">CSV pagine</PulsanteScarica>
            <PulsanteScarica tipo="indicizzazione">CSV indicizzazione</PulsanteScarica>
            <PulsanteScarica tipo="avvisi">CSV avvisi</PulsanteScarica>
            <PulsanteScarica tipo="confronto">CSV confronto</PulsanteScarica>
            <PulsanteScarica tipo="idee-azioni">CSV azioni della settimana</PulsanteScarica>
            <PulsanteScarica tipo="idee-quasi-prima">CSV quasi in prima pagina</PulsanteScarica>
            <PulsanteScarica tipo="idee-ctr">CSV CTR basso</PulsanteScarica>
            <PulsanteScarica tipo="idee-movimenti">CSV calo e crescita</PulsanteScarica>
            <PulsanteScarica tipo="idee-temi">CSV temi</PulsanteScarica>
            <PulsanteScarica tipo="idee-articoli">CSV idee articoli</PulsanteScarica>
            <PulsanteScarica tipo="idee-divari">CSV divari motori</PulsanteScarica>
          </div>
        </Scheda>
      </div>
      <div className="mt-5">
        <Scheda titolo="Variabili da impostare su Vercel">
          <table>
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
        </Scheda>
      </div>
    </>
  );
}
