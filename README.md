# 🛸 Cosmo Radar

Google Search Console e Bing Webmaster Tools in un unico spazio, in italiano semplice, con i dati salvati in casa.

![Next.js 14](https://img.shields.io/badge/Next.js-14-black) ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue) ![Deploy su Vercel](https://img.shields.io/badge/Deploy-Vercel-black) ![Uso personale](https://img.shields.io/badge/Uso-personale-green)

---

## Cos'è

Cosmo Radar è la dashboard personale di [Cosmonet.info](https://www.cosmonet.info/): legge tramite le API ufficiali i dati di **Google Search Console** e di **Bing Webmaster Tools** e li mette uno accanto all'altro, in italiano.

Serve a rispondere in un minuto alla domanda del mattino: *come va il sito su Google e su Bing?*

È l'idea delle dashboard a pagamento, ma fatta in casa: gratuita, senza carta, senza prova a tempo, con codice proprio e storico salvato nel proprio database. Non sostituisce Search Console e Bing Webmaster Tools: li legge e basta, in **sola lettura**. Non modifica nulla sui motori.

Senza chiavi l'app funziona comunque con **dati di esempio** e un avviso giallo ben visibile, così si può provare l'interfaccia prima di collegare gli account veri.

## Cosa fa, pagina per pagina

| Pagina | A cosa serve |
| --- | --- |
| **Panoramica** | Due riquadri grandi, Google e Bing: click, impressioni (quante volte il sito è apparso nei risultati), CTR medio e posizione media per Google, confronto con i 28 giorni prima e grafico giorno per giorno con click e impressioni in due pannelli separati, assi leggibili, date in italiano e valori al passaggio del mouse o al tocco. Pulsanti per scaricare la serie giornaliera in CSV e tutti i dati in JSON. |
| **Ricerche** | Con quali parole la gente trova il sito: tabella Google (ultimi 28 giorni) e tabella Bing (ricerche principali, aggiornamento settimanale) con click, impressioni e posizioni. |
| **Pagine** | Quali articoli e pagine portano visite dai motori: tabella Google e tabella Bing con click, impressioni, CTR e posizioni. |
| **Indicizzazione** | Sitemap su Google (ultima lettura, errori, avvisi, URL dichiarati) e scansione su Bing (pagine scansionate, pagine nell'indice, errori, risposte 2xx/3xx/4xx/5xx, blocchi da robots.txt). |
| **Avvisi** | Pagine e ricerche Google in calo o in crescita: ultimi 28 giorni contro i 28 giorni prima, in grafico a barre (rosso calo, verde crescita) e in tabella. Segnala anche le sitemap con errori. |
| **Confronto motori** | Barra della quota di click Google/Bing, ricerche presenti su entrambi i motori, ricerche forti su un motore solo. Se un motore è assente, la quota lo dice chiaro e non finge un confronto vero. |
| **Idee e crescita** | Dai numeri alle decisioni editoriali: azioni della settimana (massimo 7, con perché, numeri e primo passo), quasi in prima pagina, impressioni alte con CTR basso, calo e crescita con azione, argomenti che tirano per tema, idee nuovi articoli da valutare e divari Bing contro Google. Ogni blocco ha spiegazione in italiano semplice e pulsante Scarica CSV. |
| **Impostazioni** | Stato dei collegamenti (Google, Bing, storico Supabase) in italiano semplice e tutti i pulsanti di download in un posto solo. Non mostra mai le chiavi: dice solo se ci sono o se mancano. |

### Idee e crescita: di cosa scrivere e come aumentare il traffico

La pagina **Idee e crescita** trasforma i dati già letti in decisioni concrete, senza inventare numeri. Ricerche e pagine Google sono degli ultimi 28 giorni (righe principali lette dall'app); Bing dà le ricerche e pagine principali con aggiornamento settimanale. «Assente tra le principali» non vuol dire zero certo.

- **🎯 Azioni della settimana**: massimo 7 azioni prioritarie, una per tipo di opportunità quando possibile, ognuna con perché, numeri veri e primo passo concreto. Se hai poco tempo, fai le prime tre e confronta dopo due settimane.
- **🚀 Quasi in prima pagina**: ricerche e pagine Google in posizione 4-20 con almeno 30 impressioni in 28 giorni, ordinate per opportunità (tante impressioni e posizione vicina ai primi posti contano di più), con azione suggerita: risposta diretta, titolo e introduzione, esempi, link interni.
- **👀 Impressioni alte, pochi click (CTR basso)**: almeno 100 impressioni, posizione entro la seconda pagina e CTR sotto il 70% della media del sito (media calcolata sugli ultimi 28 giorni Google). Mostra CTR attuale, media del sito e click mancanti stimati: una stima aritmetica rispetto alla media, non una promessa. L'azione tipica è riscrivere titolo e descrizione.
- **📉📈 Calo e crescita**: ultimi 28 giorni Google contro i 28 prima, solo movimenti di almeno 10 click, incluse pagine e ricerche sparite dalle principali. Cali da aggiornare e rilanciare sui social, crescite da cavalcare con un articolo collegato.
- **🧭 Argomenti che tirano**: ricerche principali Google e Bing raggruppate per tema con parole semplici (Linux, Windows, Mac e iPhone, Intelligenza artificiale, Software gratis e open source, Guide e come fare, Errori e problemi, Gaming, Sicurezza e privacy, Android e telefono, Altro), con click e impressioni per motore ed esempi. Una ricerca può stare in più temi: i conteggi si sovrappongono e non vanno sommati.
- **💡 Idee nuovi articoli**: idee da valutare, mai certezze. Ricerche Google con almeno 100 impressioni e posizione da 11 in giù (domanda vera, risposta debole o non dedicata), argomenti forti su Bing e assenti tra le principali Google, e il tema più forte come serie o guida raccolta. Dai dati non si vede quale pagina risponde a ogni ricerca: verifica sempre se un articolo dedicato esiste già.
- **⚖️ Bing contro Google**: dove Bing porta già click e Google è debole o assente tra le principali, e viceversa, con azione suggerita. «Bing forte, Google debole» è l'opportunità più calda perché la domanda è già dimostrata.

Se un motore non risponde, i blocchi che lo usano restano vuoti con una nota che lo spiega: mai un errore, mai zeri finti presentati come traffico vero. Ogni blocco ha il suo **Scarica CSV** con gli stessi numeri della pagina, e l'analisi completa è anche nel file **Scarica tutto (JSON)**.

### Grafici

- **Panoramica**: due pannelli, click al giorno e impressioni al giorno, perché le impressioni sono molte di più dei click e in un solo grafico schiaccerebbero la linea dei click. Ogni pannello ha la sua scala con numeri tondi (10, 20, 25, 50...), griglia leggera, date in italiano e legenda Google blu / Bing verde. Passando il mouse o toccando il grafico si vedono i valori esatti del giorno. I giorni senza dato restano buchi nella linea, non zeri inventati.
- **Se un motore è assente o in errore** (per esempio Google in attesa di autorizzazione): il grafico mostra solo l'altro motore con la sua scala e una nota lo spiega. Niente linee schiacciate sul fondo.
- **Avvisi**: barre calo/crescita, rosso a sinistra e verde a destra, tagliate al 100% per restare leggibili; il numero accanto è quello vero.
- **Confronto motori**: barra unica della quota di click Google/Bing con percentuali; se un motore è assente, un avviso dice che la quota è calcolata solo sui click letti.

### Scaricare i dati per analizzarli

Ogni pagina ha il pulsante **Scarica CSV**; in Panoramica e in Impostazioni c'è anche **Scarica tutto (JSON)** con tutti i dati in un unico file, avvisi e stato dei collegamenti inclusi.

| Pulsante | File | Contenuto |
| --- | --- | --- |
| Panoramica | `cosmo-radar-panoramica-AAAA-MM-GG.csv` | Serie giornaliera: data, click, impressioni, CTR e posizione media Google, click, impressioni e CTR Bing |
| Ricerche | `cosmo-radar-ricerche-AAAA-MM-GG.csv` | Ricerche Google e Bing con colonna Motore, click, impressioni, CTR e posizioni |
| Pagine | `cosmo-radar-pagine-AAAA-MM-GG.csv` | Pagine Google e Bing con colonna Motore, indirizzi completi, click, impressioni, CTR e posizioni |
| Indicizzazione | `cosmo-radar-indicizzazione-AAAA-MM-GG.csv` | Sitemap Google e scansione Bing giorno per giorno |
| Avvisi | `cosmo-radar-avvisi-AAAA-MM-GG.csv` | Pagine e ricerche Google in calo/crescita: click adesso, click prima, differenza e variazione % |
| Confronto motori | `cosmo-radar-confronto-AAAA-MM-GG.csv` | Ogni ricerca con presenza (Entrambi, Solo Google, Solo Bing) e numeri dei due motori, più la quota di click in nota |
| Idee e crescita: azioni | `cosmo-radar-idee-azioni-settimana-AAAA-MM-GG.csv` | Massimo 7 azioni prioritarie con perché, numeri e primo passo concreto |
| Idee e crescita: quasi in prima pagina | `cosmo-radar-idee-quasi-prima-AAAA-MM-GG.csv` | Ricerche e pagine Google posizione 4-20 con azione suggerita |
| Idee e crescita: CTR basso | `cosmo-radar-idee-ctr-AAAA-MM-GG.csv` | Impressioni alte e CTR sotto la media del sito, con click mancanti stimati |
| Idee e crescita: calo e crescita | `cosmo-radar-idee-calo-crescita-AAAA-MM-GG.csv` | Movimenti 28 giorni contro 28 prima con azione suggerita |
| Idee e crescita: temi | `cosmo-radar-idee-temi-AAAA-MM-GG.csv` | Argomenti che tirano: click e impressioni Google e Bing per tema, con esempi |
| Idee e crescita: idee articoli | `cosmo-radar-idee-articoli-AAAA-MM-GG.csv` | Idee da valutare con motivo basato sui numeri e primo passo |
| Idee e crescita: divari motori | `cosmo-radar-idee-divari-motori-AAAA-MM-GG.csv` | Bing forte/Google debole e viceversa, con azione suggerita |
| Scarica tutto | `cosmo-radar-tutto-AAAA-MM-GG.json` | Tutti i dati in un unico file JSON, per analisi con script o altri strumenti |

Come sono fatti i CSV, pensati per **Excel italiano**:

- separatore **punto e virgola**, decimali con la **virgola** (per esempio `4,25`), intestazioni in italiano;
- date in formato `AAAA-MM-GG`, numeri puliti senza separatore delle migliaia e senza simbolo %: la colonna «CTR (%)» contiene già la percentuale, `4,25` vuol dire 4,25%;
- il nome del file contiene la data del download;
- se un motore è assente o in errore, il file contiene i dati dell'altro motore e una riga finale `# Nota` che spiega l'assenza: mai un file vuoto senza spiegazione;
- i dati si rileggono lato server al momento del clic, come nelle pagine; il download è protetto dalla stessa password dell'app e **le chiavi non finiscono mai nei file**.

### Limiti detti chiari

- **Google ha ritardo**: i dati di rendimento sono di solito disponibili dopo 2-3 giorni. Il traffico di oggi non è ancora completo.
- **Bing ha dati più poveri**: ricerche e pagine sono solo le principali e si aggiornano a ritmo settimanale. Una pagina assente dalla tabella Bing non vuol dire per forza zero visite.
- **I totali non sono perfettamente confrontabili**: i totali giornalieri Bing includono più sezioni di Bing (Web, Chat, News, Immagini, Video), non solo la ricerca web classica. Per questo le due linee del grafico non si sommano.
- **Niente «Richiedi indicizzazione» via API**: su Google si può controllare lo stato di una pagina, non premere il pulsante al posto tuo.
- **Un calo non dice il motivo**: può essere stagione, aggiornamenti dei motori, concorrenza o ritardo dei dati. L'app dice «controlla», non «è colpa di questo».

## Come è fatto

- **Next.js 14** (App Router), **TypeScript**, **Tailwind CSS**.
- Nessuna libreria esterna per le API: Google si legge firmando un JWT con la chiave dell'account di servizio, Bing con la sua chiave API, tutto lato server.
- Protezione con password (HTTP Basic) tramite `middleware.ts`, come Cosmo Control.
- Storico giornaliero facoltativo su **Supabase** (accesso REST, chiave segreta solo lato server), salvato da un cron Vercel giornaliero protetto da segreto.
- Senza chiavi: dati di esempio con avviso giallo. Se un motore non risponde, l'altro continua a funzionare e l'errore viene detto in italiano semplice.

```
app/            pagine (Panoramica, Ricerche, Pagine, Indicizzazione, Avvisi,
                Confronto motori, Idee e crescita, Impostazioni), route cron
                e route download
                app/api/scarica/[tipo] (CSV e JSON, protetta da password)
components/     barra laterale, schede, pulsanti download, grafici (grafici.tsx)
lib/            lettura Google, lettura Bing, storico Supabase, dati di esempio,
                avvisi calo/crescita, idee e crescita (idee.ts),
                generazione CSV e JSON (csv.ts)
supabase/       schema.sql con le tabelle dello storico
middleware.ts   protezione con password
vercel.json     cron giornaliero per lo storico
```

## Avvio locale

Serve Node.js 18.17 o successivo.

```bash
npm install
cp .env.example .env.local   # poi compila i valori, vedi sotto
npm run dev
```

Poi apri <http://localhost:3000>. Senza chiavi vedrai i dati di esempio con l'avviso giallo: è normale.

Per controllare il codice:

```bash
npm run typecheck
npm run lint
npm run build
```

## Installazione passo passo

L'ordine consigliato: prima la chiave Bing, poi Google, poi le variabili su Vercel, infine il deploy. Le chiavi vanno **solo** nelle variabili segrete lato server: mai in GitHub, mai in chat, mai negli screenshot.

### 1. Bing: creare la chiave API (schermata per schermata)

La chiave Bing è una sola per utente e vale per tutti i siti verificati di quell'account. Va trattata come una password.

1. Vai su [Bing Webmaster Tools](https://www.bing.com/webmasters) ed entra con l'account che gestisce Cosmonet.info.
2. Controlla che **cosmonet.info** sia nell'elenco dei siti e risulti **verificato**. Se non è verificato, aggiungilo e completalo prima: senza verifica l'API non dà i dati del sito.
3. In alto a destra apri le impostazioni: in inglese si chiamano **Settings** (Impostazioni).
4. Nel menu delle impostazioni apri **API Access** (Accesso API).
5. La prima volta Bing mostra le condizioni d'uso: leggile e **accettale**.
6. Apri la voce **API Key** (Chiave API).
7. Premi **Generate API Key** (Genera chiave API).
8. Bing mostra la chiave: **copiala subito** e mettila solo nella variabile `BING_API_KEY` su Vercel (passo 3 qui sotto). Non incollarla in chat e non salvarla in un file del progetto.
9. Se un giorno la chiave viene persa o finisce in mani sbagliate: torna nella stessa schermata, **cancella la chiave** e generane una nuova, poi aggiorna la variabile su Vercel e rifai il deploy.

Nota: la chiave Bing viaggia come parametro nell'indirizzo delle richieste API. Proprio per questo Cosmo Radar non scrive mai gli indirizzi completi nei log o nei messaggi di errore.

### 2. Google: account di servizio Search Console

È lo stesso principio già usato in Cosmo Control: un account di servizio Google con permesso di **sola lettura**, aggiunto come utente nella proprietà Search Console. Non dipende dal login giornaliero.

Se Cosmo Control legge già Search Console, puoi riusare lo stesso account di servizio. In futuro, per pulizia, si può creare un account separato solo per Cosmo Radar, così staccare un'app non tocca l'altra.

1. Controlla quale proprietà usa Cosmo Control: proprietà dominio, per esempio `sc-domain:cosmonet.info`, oppure proprietà con indirizzo, per esempio `https://www.cosmonet.info/`. In Cosmo Radar va scritto lo stesso nome, esattamente come lo vuole Google, nella variabile `GSC_SITE`.
2. Controlla che l'email dell'account di servizio (finisce con `@...iam.gserviceaccount.com`) sia tra gli utenti della proprietà: in Search Console, **Impostazioni → Utenti e autorizzazioni**. Se Cosmo Control legge già i dati, è già a posto.
3. Il file JSON dell'account di servizio va incollato **tutto in una riga sola** nella variabile `GSC_SERVICE_ACCOUNT_JSON` su Vercel. Il file JSON non va mai caricato su GitHub.
4. Se devi creare un account di servizio nuovo: vai su [Google Cloud Console](https://console.cloud.google.com/), crea o scegli un progetto, attiva l'API **Google Search Console API**, poi **IAM e amministrazione → Account di servizio → Crea account di servizio**, crea una chiave JSON e scaricala. Infine aggiungi l'email dell'account come utente nella proprietà Search Console con permesso di sola lettura (in Search Console: **Impostazioni → Utenti e autorizzazioni → Aggiungi utente**).
5. Alla prima prova confronta click e impressioni con l'interfaccia Search Console: devono tornare, tenendo conto del ritardo di 2-3 giorni.

### 3. Variabili su Vercel

1. Importa la repository su [Vercel](https://vercel.com/) (**Add New → Project**, cioè Aggiungi nuovo → Progetto, poi scegli la repository).
2. Prima del primo deploy, apri **Settings → Environment Variables** (Impostazioni → Variabili d'ambiente).
3. Aggiungi le variabili della tabella qui sotto, una per una: nome a sinistra, valore a destra, ambiente **Production** (e Preview se vuoi).
4. Dopo ogni cambio di variabili serve un **nuovo deploy**: Vercel → Deployments → menu del deploy → Redeploy.

| Variabile | Obbligatoria | Per cosa |
| --- | --- | --- |
| `APP_PASSWORD` | sì, in produzione | Password per entrare nell'app (qualsiasi nome utente) |
| `GSC_SERVICE_ACCOUNT_JSON` | per Google | File JSON dell'account di servizio, in una riga sola |
| `GSC_SITE` | per Google | Proprietà Search Console, es. `sc-domain:cosmonet.info` |
| `BING_API_KEY` | per Bing | Chiave API di Bing Webmaster Tools |
| `BING_SITE_URL` | per Bing | Sito verificato su Bing, es. `https://www.cosmonet.info/` |
| `SUPABASE_URL` | facoltativa | Storico giornaliero: indirizzo del progetto Supabase |
| `SUPABASE_SECRET_KEY` | facoltativa | Chiave segreta Supabase, solo lato server |
| `CRON_SECRET` | per lo storico | Stringa casuale lunga che protegge il cron giornaliero |

Per generare un segreto casuale:

```bash
openssl rand -base64 32 | tr '+/' '-_' | tr -d '=\n'; echo
```

### 4. Storico su Supabase (facoltativo)

Senza Supabase l'app funziona lo stesso, semplicemente non salva lo storico giornaliero.

1. Crea un progetto su [Supabase](https://supabase.com/) (piano gratuito).
2. Apri **SQL Editor → New query**, incolla tutto il contenuto di `supabase/schema.sql` e premi **Run** (Esegui).
3. In **Settings → API** copia l'indirizzo del progetto (`SUPABASE_URL`) e la chiave segreta **service_role** (`SUPABASE_SECRET_KEY`). La chiave segreta non deve mai arrivare nel browser.
4. Imposta anche `CRON_SECRET` su Vercel: il cron in `vercel.json` chiama `/api/cron/snapshot` ogni giorno alle 5:00 UTC e Vercel invia il segreto da solo.

### 5. Deploy e prima prova

1. Fai il deploy su Vercel.
2. Apri l'indirizzo dell'app: il browser chiede nome utente e password. Il nome utente può essere qualsiasi, la password è `APP_PASSWORD`.
3. Vai in **Impostazioni**: Google, Bing e Supabase devono risultare collegati. Se qualcosa è in errore, il messaggio è in italiano e dice cosa controllare.
4. Confronta la Panoramica con Search Console e Bing Webmaster Tools: i numeri devono tornare, con i ritardi detti sopra.

## Sicurezza

- Tutto il codice che usa chiavi gira **solo lato server**; nessuna variabile ha il prefisso `NEXT_PUBLIC_`.
- Le chiavi non stanno nel codice, non finiscono nei log e non vengono mostrate in schermata: la pagina Impostazioni dice solo «presente» o «mancante».
- La chiave Bing è unica per utente: se viene esposta, va cancellata e rigenerata in Bing Webmaster Tools.
- Le credenziali Google dell'account di servizio vanno trattate come password: se vengono esposte, vanno revocate e ricreate in Google Cloud Console.
- L'app è protetta da password: non è una pagina pubblica con i dati di traffico.
- Nel database vanno solo dati aggregati (click, impressioni, ricerche, pagine): niente nomi o dati personali dei visitatori, Search Console e Bing non li danno.
- Le tabelle Supabase hanno RLS attiva e nessuna policy: la chiave pubblica non vede nulla.
- Se il progetto diventa open source: pubblicare codice e istruzioni, mai chiavi, mai file `.env`, mai esportazioni con dati reali non volute.

## Licenza

Progetto personale di [Daniele Spalletti](https://www.cosmonet.info/) (CosmoNetinfo). Tutti i diritti riservati.
