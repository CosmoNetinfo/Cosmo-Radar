import { leggiDati } from "@/lib/data";
import { AvvisoEsempio, Scheda } from "@/components/ui";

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
