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
| **Panoramica** | Due riquadri grandi, Google e Bing: click, impressioni (quante volte il sito è apparso nei risultati), CTR medio e posizione media per Google, confronto con il periodo precedente e grafico con click e impressioni in due pannelli separati, assi leggibili, date in italiano e valori al passaggio del mouse o al tocco. Pulsanti per scaricare la serie del periodo in CSV e tutti i dati in JSON. |
| **Ricerche** | Con quali parole la gente trova il sito nel periodo scelto: tabella Google (periodo esatto) e tabella Bing (ricerche principali a settimane, copertura dichiarata) con click, impressioni e posizioni. |
| **Pagine** | Quali articoli e pagine portano visite dai motori nel periodo scelto: tabella Google e tabella Bing con click, impressioni, CTR e posizioni. |
| **Indicizzazione** | Sitemap su Google (ultima lettura, errori, avvisi, URL dichiarati) e scansione su Bing (pagine scansionate, pagine nell'indice, errori, risposte 2xx/3xx/4xx/5xx, blocchi da robots.txt). |
| **Avvisi** | Pagine e ricerche Google in calo o in crescita: periodo scelto contro il periodo precedente della stessa lunghezza, in grafico a barre (rosso calo, verde crescita) e in tabella. Segnala anche le sitemap con errori. |
| **Confronto motori** | Barra della quota di click Google/Bing nel periodo scelto, ricerche presenti su entrambi i motori, ricerche forti su un motore solo. Se un motore è assente, la quota lo dice chiaro e non finge un confronto vero. |
| **Idee e crescita** | Dai numeri alle decisioni editoriali: azioni della settimana (massimo 7, con perché, numeri e primo passo), quasi in prima pagina, impressioni alte con CTR basso, calo e crescita con azione, argomenti che tirano per tema, idee nuovi articoli da valutare e divari Bing contro Google. Ogni blocco ha spiegazione in italiano semplice e pulsante Scarica CSV. |
| **Impostazioni** | Stato dei collegamenti (Google, Bing, storico Supabase) in italiano semplice, scelta del periodo e tutti i pulsanti di download in un posto solo. Non mostra mai le chiavi: dice solo se ci sono o se mancano. |

### Scegliere il periodo: un giorno, una settimana, un mese, 3 mesi, personalizzata

In Panoramica, Ricerche, Pagine, Avvisi, Confronto motori, Idee e crescita e Impostazioni c'è il selettore **📅 Periodo**, con pulsanti grandi e periodo attivo ben visibile:

- **Un giorno**: l'ultimo giorno disponibile con dati, confrontato con il giorno prima. Non è oggi: Google aggiorna con 2-3 giorni di ritardo e l'app dice chiaro quale giorno sta mostrando, per Google e per Bing (possono non coincidere).
- **Una settimana**: ultimi 7 giorni, grafico a barre giorno per giorno.
- **Un mese**: ultimi 28 giorni, grafico a linee giorno per giorno. È il periodo predefinito.
- **3 mesi**: ultimi 90 giorni, grafico a linee con un punto per settimana.
- **Personalizzata**: data di inizio e data di fine scelte da te, massimo un anno. Date sbagliate (inizio dopo la fine, data non valida, periodo troppo lungo) danno un messaggio in italiano e intanto si mostrano gli ultimi 28 giorni, detto chiaro in pagina. Una data di fine nel futuro viene portata a oggi, con nota.

Il periodo resta scelto cambiando pagina e i download CSV e JSON lo rispettano, con il periodo nel nome del file (per esempio `cosmo-radar-panoramica-7-giorni-2026-12-14.csv` o, per la personalizzata, `cosmo-radar-panoramica-2026-11-01_2026-11-30-2026-12-14.csv`). Solo il CSV indicizzazione è senza periodo, perché mostra lo stato attuale.

Limiti onesti dei periodi:

- I periodi pronti finiscono all'ultimo giorno disponibile di ciascun motore, come nell'interfaccia di Search Console: i totali non includono giorni vuoti solo perché Google è in ritardo.
- Google ricerche e pagine si leggono per l'intervallo esatto scelto. Google conserva circa 16 mesi di dati: per date più vecchie può non esserci nulla.
- Bing totali giornalieri sono per giorno, ma **ricerche e pagine Bing sono righe settimanali**: per il periodo scelto si prendono le settimane che lo toccano e la pagina dichiara la copertura vera (per esempio «settimane dal 1 dic al 14 dic»). Per un giorno o una settimana, quindi, le tabelle Bing coprono una o due settimane: è detto chiaro, senza fingere un dettaglio giornaliero che Bing non dà.
- In Idee e crescita e Avvisi le soglie (impressioni minime, click di differenza) sono tarate su 28 giorni e si adattano alla lunghezza del periodo, con i valori dichiarati in pagina. Con un giorno o una settimana i numeri sono piccoli e rumorosi: per decidere cosa scrivere, un mese o 3 mesi sono più stabili.

### Idee e crescita: di cosa scrivere e come aumentare il traffico

La pagina **Idee e crescita** trasforma i dati già letti in decisioni concrete, senza inventare numeri. Ricerche e pagine Google sono del periodo scelto (righe principali lette dall'app); Bing dà le ricerche e pagine principali a settimane, per le settimane che toccano il periodo. «Assente tra le principali» non vuol dire zero certo. Le soglie qui sotto sono quelle del periodo predefinito di 28 giorni: con periodi diversi si adattano in proporzione e la pagina dichiara i valori usati.

- **🎯 Azioni della settimana**: massimo 7 azioni prioritarie, una per tipo di opportunità quando possibile, ognuna con perché, numeri veri e primo passo concreto. Se hai poco tempo, fai le prime tre e confronta dopo due settimane.
- **🚀 Quasi in prima pagina**: ricerche e pagine Google in posizione 4-20 con almeno 30 impressioni in 28 giorni (soglia adattata al periodo), ordinate per opportunità (tante impressioni e posizione vicina ai primi posti contano di più), con azione suggerita: risposta diretta, titolo e introduzione, esempi, link interni.
- **👀 Impressioni alte, pochi click (CTR basso)**: almeno 100 impressioni, posizione entro la seconda pagina e CTR sotto il 70% della media del sito (media calcolata sul periodo scelto Google). Mostra CTR attuale, media del sito e click mancanti stimati: una stima aritmetica rispetto alla media, non una promessa. L'azione tipica è riscrivere titolo e descrizione.
- **📉📈 Calo e crescita**: periodo scelto Google contro il periodo precedente della stessa lunghezza, solo movimenti di almeno 10 click in 28 giorni (soglia adattata al periodo), incluse pagine e ricerche sparite dalle principali. Cali da aggiornare e rilanciare sui social, crescite da cavalcare con un articolo collegato.
- **🧭 Argomenti che tirano**: ricerche principali Google e Bing raggruppate per tema con parole semplici (Linux, Windows, Mac e iPhone, Intelligenza artificiale, Software gratis e open source, Guide e come fare, Errori e problemi, Gaming, Sicurezza e privacy, Android e telefono, Altro), con click e impressioni per motore ed esempi. Una ricerca può stare in più temi: i conteggi si sovrappongono e non vanno sommati.
- **💡 Idee nuovi articoli**: idee da valutare, mai certezze. Ricerche Google con almeno 100 impressioni e posizione da 11 in giù (domanda vera, risposta debole o non dedicata), argomenti forti su Bing e assenti tra le principali Google, e il tema più forte come serie o guida raccolta. Dai dati non si vede quale pagina risponde a ogni ricerca: verifica sempre se un articolo dedicato esiste già.
- **⚖️ Bing contro Google**: dove Bing porta già click e Google è debole o assente tra le principali, e viceversa, con azione suggerita. «Bing forte, Google debole» è l'opportunità più calda perché la domanda è già dimostrata.

Se un motore non risponde, i blocchi che lo usano restano vuoti con una nota che lo spiega: mai un errore, mai zeri finti presentati come traffico vero. Ogni blocco ha il suo **Scarica CSV** con gli stessi numeri della pagina, e l'analisi completa è anche nel file **Scarica tutto (JSON)**.

### Grafici

- **Panoramica**: due pannelli, click e impressioni, perché le impressioni sono molte di più dei click e in un solo grafico schiaccerebbero la linea dei click. Ogni pannello ha la sua scala con numeri tondi (10, 20, 25, 50...), griglia leggera, date in italiano e legenda Google blu / Bing verde. Passando il mouse o toccando il grafico si vedono i valori esatti. I giorni senza dato restano vuoti, non zeri inventati.
- **Un giorno**: barre piene per l'ultimo giorno disponibile e barre chiare per il giorno prima, con i numeri scritti sopra: si capisce subito se è stata una giornata buona o fiacca.
- **Una settimana**: barre giorno per giorno, Google e Bing affiancati, valori scritti sopra le barre.
- **Un mese**: linee giorno per giorno con area leggera sotto.
- **3 mesi e personalizzate lunghe**: linee con un punto per settimana (personalizzate molto lunghe: un punto per circa un mese), così l'andamento si legge senza schiacciare 90 giorni in una riga.
- **Se un motore è assente o in errore** (per esempio Google in attesa di autorizzazione): il grafico mostra solo l'altro motore con la sua scala e una nota lo spiega. Niente linee schiacciate sul fondo.
- **Avvisi**: barre calo/crescita, rosso a sinistra e verde a destra, tagliate al 100% per restare leggibili; il numero accanto è quello vero.
- **Confronto motori**: barra unica della quota di click Google/Bing con percentuali; se un motore è assente, un avviso dice che la quota è calcolata solo sui click letti.

### Scaricare i dati per analizzarli

Ogni pagina ha il pulsante **Scarica CSV**; in Panoramica e in Impostazioni c'è anche **Scarica tutto (JSON)** con tutti i dati in un unico file, avvisi e stato dei collegamenti inclusi.

| Pulsante | File | Contenuto |
| --- | --- | --- |
| Panoramica | `cosmo-radar-panoramica-PERIODO-AAAA-MM-GG.csv` | Serie giornaliera del periodo scelto: data, click, impressioni, CTR e posizione media Google, click, impressioni e CTR Bing |
| Ricerche | `cosmo-radar-ricerche-PERIODO-AAAA-MM-GG.csv` | Ricerche Google e Bing con colonna Motore, click, impressioni, CTR e posizioni |
| Pagine | `cosmo-radar-pagine-PERIODO-AAAA-MM-GG.csv` | Pagine Google e Bing con colonna Motore, indirizzi completi, click, impressioni, CTR e posizioni |
| Indicizzazione | `cosmo-radar-indicizzazione-AAAA-MM-GG.csv` | Sitemap Google e scansione Bing giorno per giorno |
| Avvisi | `cosmo-radar-avvisi-PERIODO-AAAA-MM-GG.csv` | Pagine e ricerche Google in calo/crescita: click adesso, click prima, differenza e variazione % |
| Confronto motori | `cosmo-radar-confronto-PERIODO-AAAA-MM-GG.csv` | Ogni ricerca con presenza (Entrambi, Solo Google, Solo Bing) e numeri dei due motori, più la quota di click in nota |
| Idee e crescita: azioni | `cosmo-radar-idee-azioni-settimana-PERIODO-AAAA-MM-GG.csv` | Massimo 7 azioni prioritarie con perché, numeri e primo passo concreto |
| Idee e crescita: quasi in prima pagina | `cosmo-radar-idee-quasi-prima-PERIODO-AAAA-MM-GG.csv` | Ricerche e pagine Google posizione 4-20 con azione suggerita |
| Idee e crescita: CTR basso | `cosmo-radar-idee-ctr-PERIODO-AAAA-MM-GG.csv` | Impressioni alte e CTR sotto la media del sito, con click mancanti stimati |
| Idee e crescita: calo e crescita | `cosmo-radar-idee-calo-crescita-PERIODO-AAAA-MM-GG.csv` | Movimenti del periodo scelto contro il periodo precedente, con azione suggerita |
| Idee e crescita: temi | `cosmo-radar-idee-temi-PERIODO-AAAA-MM-GG.csv` | Argomenti che tirano: click e impressioni Google e Bing per tema, con esempi |
| Idee e crescita: idee articoli | `cosmo-radar-idee-articoli-PERIODO-AAAA-MM-GG.csv` | Idee da valutare con motivo basato sui numeri e primo passo |
| Idee e crescita: divari motori | `cosmo-radar-idee-divari-motori-PERIODO-AAAA-MM-GG.csv` | Bing forte/Google debole e viceversa, con azione suggerita |
| Scarica tutto | `cosmo-radar-tutto-PERIODO-AAAA-MM-GG.json` | Tutti i dati in un unico file JSON, per analisi con script o altri strumenti |

Come sono fatti i CSV, pensati per **Excel italiano**:

- separatore **punto e virgola**, decimali con la **virgola** (per esempio `4,25`), intestazioni in italiano;
- date in formato `AAAA-MM-GG`, numeri puliti senza separatore delle migliaia e senza simbolo %: la colonna «CTR (%)» contiene già la percentuale, `4,25` vuol dire 4,25%;
- il nome del file contiene il periodo scelto e la data del download (`PERIODO` è per esempio `1-giorno`, `7-giorni`, `28-giorni`, `90-giorni` o le date `2026-11-01_2026-11-30` della personalizzata); solo il CSV indicizzazione è senza periodo;
- ogni file dichiara in una riga `# Nota` il periodo scelto, gli intervalli effettivi Google e Bing e le note oneste (ritardo Google, copertura settimanale delle ricerche e pagine Bing);
- se un motore è assente o in errore, il file contiene i dati dell'altro motore e una riga finale `# Nota` che spiega l'assenza: mai un file vuoto senza spiegazione;
- i dati si rileggono lato server al momento del clic, come nelle pagine; il download è protetto dalla stessa password dell'app e **le chiavi non finiscono mai nei file**.

### Limiti detti chiari

- **Google ha ritardo**: i dati di rendimento sono di solito disponibili dopo 2-3 giorni. Il traffico di oggi non è ancora completo, quindi «un giorno» è l'ultimo giorno disponibile, detto chiaro in pagina. Google conserva circa 16 mesi di dati e il periodo personalizzato è al massimo un anno.
- **Bing ha dati più poveri**: ricerche e pagine sono solo le principali e arrivano in righe settimanali. Per il periodo scelto si prendono le settimane che lo toccano, con la copertura dichiarata in pagina e nei CSV. Una pagina assente dalla tabella Bing non vuol dire per forza zero visite.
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
components/     barra laterale, selettore periodo, schede, pulsanti download,
                grafici (grafici.tsx)
lib/            lettura Google, lettura Bing, storico Supabase, dati di esempio,
                periodo scelto e intervalli (periodo.ts),
                avvisi calo/crescita, idee e crescita (idee.ts),
                generazione CSV e JSON (csv.ts)
supabase/       schema.sql con le tabelle dello storico
middleware.ts   protezione con password
vercel.json     cron giornaliero per lo storico
```

## Sul cellulare: installarla come web app

Cosmo Radar è pensata anche per il telefono: navigazione in basso con il pollice, pulsanti grandi, tabelle che scorrono di lato senza rompere la pagina e grafici leggibili. Si può **installare come web app** (PWA): resta lo stesso sito, ma con la sua icona sulla schermata Home e senza la barra del browser, come un'app vera. Non serve Play Store né App Store e non costa nulla.

### Android (Chrome)

1. Apri l'indirizzo di Cosmo Radar in **Chrome** sul telefono ed entra con la password.
2. Tocca i **tre puntini** in alto a destra.
3. Tocca **Installa app** (in alcuni telefoni: **Aggiungi a schermata Home**).
4. Conferma con **Installa**. L'icona di Cosmo compare sulla schermata Home.
5. Da lì in poi apri Cosmo Radar dall'icona, come un'app.

### iPhone (Safari)

1. Apri l'indirizzo di Cosmo Radar in **Safari** ed entra con la password.
2. Tocca il pulsante **Condividi** (il quadrato con la freccia in su).
3. Scorri e tocca **Aggiungi alla schermata Home**.
4. Conferma con **Aggiungi**. L'icona compare sulla schermata Home.

Limiti onesti: la **password resta** (è la stessa dell'app, il telefono la ricorda come per i siti), serve la **connessione** perché i dati si leggono dal vivo da Google e Bing, e **niente dati privati viene salvato sul telefono**: il service worker non mette in cache pagine, dati o download, serve solo a rendere l'app installabile.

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
