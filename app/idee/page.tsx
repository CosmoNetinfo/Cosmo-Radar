import { sogliaMovimenti } from "@/lib/avvisi";
import { leggiDati } from "@/lib/data";
import { analizzaIdee, numeroIt } from "@/lib/idee";
import { descrizioneConfronto, leggiPeriodo, parametriPeriodo } from "@/lib/periodo";
import { SelettorePeriodo } from "@/components/periodo";
import {
  AvvisoEsempio,
  ContenitoreTabella,
  IntestazionePagina,
  NotePeriodo,
  PulsanteScarica,
  Scheda,
} from "@/components/ui";

// Idee e crescita: dai numeri Google e Bing alle decisioni editoriali.
// Ogni blocco spiega in italiano semplice cosa significa, come usarlo e
// ha il suo pulsante Scarica CSV con gli stessi numeri.

function Blocco({
  titolo,
  spiegazione,
  tipoCsv,
  etichettaCsv,
  parametri,
  children,
}: {
  titolo: string;
  spiegazione: string;
  tipoCsv: string;
  etichettaCsv: string;
  parametri: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mt-5">
      <Scheda titolo={titolo}>
        <p className="mb-3 text-sm leading-relaxed text-slate-600">{spiegazione}</p>
        <div className="mb-4">
          <PulsanteScarica tipo={tipoCsv} parametri={parametri}>
            {etichettaCsv}
          </PulsanteScarica>
        </div>
        {children}
      </Scheda>
    </div>
  );
}

function Vuoto({ testo }: { testo: string }) {
  return <p className="text-slate-500">{testo}</p>;
}

export default async function IdeeECrescita({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const periodo = leggiPeriodo(searchParams);
  const dati = await leggiDati(periodo);
  const parametri = parametriPeriodo(periodo);
  const a = analizzaIdee(dati);
  const etichetta = periodo.etichetta.toLowerCase();
  const sogliaQuasi = Math.max(5, Math.round((30 * periodo.giorni) / 28));
  const sogliaCtr = Math.max(20, Math.round((100 * periodo.giorni) / 28));
  const sogliaMov = sogliaMovimenti(periodo.giorni);
  const googleAssente = dati.googleRicerche.length === 0 && dati.googlePagine.length === 0;
  const bingAssente = dati.bingRicerche.length === 0;

  return (
    <>
      <IntestazionePagina titolo="Idee e crescita">
        Qui i numeri del periodo scelto diventano decisioni: cosa aggiornare, cosa riscrivere, di
        cosa scrivere ancora. Parti dalle <strong>Azioni della settimana</strong>, poi scendi nei
        blocchi se vuoi capire il perché. Le idee sono da valutare con la tua testa: i dati dicono
        dove la gente cerca già, non garantiscono traffico. Per decidere, un mese o 3 mesi sono
        più stabili di un giorno o una settimana.
      </IntestazionePagina>
      <SelettorePeriodo
        periodo={periodo}
        percorso="/idee"
        descrizione={`${etichetta}, ${descrizioneConfronto(periodo)}. Le soglie dei blocchi si adattano alla lunghezza del periodo e sono dichiarate in fondo alla pagina.`}
      />
      <AvvisoEsempio messaggi={dati.avvisi} />
      <NotePeriodo note={dati.notePeriodo} />
      {googleAssente || bingAssente ? (
        <p className="mb-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          ⚠️ {googleAssente && bingAssente
            ? "Google e Bing non hanno dato ricerche e pagine in questo momento: i blocchi restano vuoti per questo, non perché non ci sono opportunità."
            : googleAssente
              ? "Google non ha dato ricerche e pagine in questo momento: i blocchi basati su Google restano vuoti, temi e divari usano solo Bing."
              : "Bing non ha dato ricerche in questo momento: temi e divari usano solo Google."}
        </p>
      ) : null}

      <Blocco
        titolo="🎯 Azioni della settimana"
        spiegazione="Le massimo 7 cose da fare prima, una per tipo di opportunità, ognuna con perché, numeri veri e primo passo concreto. Se hai poco tempo, fai solo le prime tre e guarda tra due settimane se i numeri si muovono."
        tipoCsv="idee-azioni"
        parametri={parametri}
        etichettaCsv="Scarica CSV azioni della settimana"
      >
        {a.azioniSettimana.length === 0 ? (
          <Vuoto testo="Nessuna azione prioritaria dai dati letti: controlla in Impostazioni che Google e Bing rispondano." />
        ) : (
          <ol className="space-y-4">
            {a.azioniSettimana.map((azione, i) => (
              <li key={`${azione.titolo}-${i}`} className="rounded-xl border border-slate-200 p-4">
                <p className="font-semibold">
                  {i + 1}. {azione.titolo}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  <strong>Perché:</strong> {azione.perche}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  <strong>Numeri:</strong> {azione.numeri}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  <strong>Primo passo:</strong> {azione.primoPasso}
                </p>
              </li>
            ))}
          </ol>
        )}
      </Blocco>

      <Blocco
        titolo="🚀 Quasi in prima pagina"
        spiegazione={`Ricerche e pagine Google in posizione 4-20 con almeno ${sogliaQuasi} impressioni nel periodo scelto (${etichetta}): la gente ti vede già, sei vicino ai posti che portano click. Sono ordinate per opportunità (tante impressioni e posizione buona). Come usarlo: parti dall'alto, una alla volta, e segna la data dell'aggiornamento per confrontare dopo.`}
        tipoCsv="idee-quasi-prima"
        parametri={parametri}
        etichettaCsv="Scarica CSV quasi in prima pagina"
      >
        {a.quasiPrimaPagina.length === 0 ? (
          <Vuoto testo={`Nessuna ricerca o pagina Google in posizione 4-20 con almeno ${sogliaQuasi} impressioni nel periodo scelto.`} />
        ) : (
          <>
          <ContenitoreTabella>
            <table className="min-w-[560px]">
              <thead>
                <tr>
                  <th>Tipo</th><th>Nome</th><th>Click</th><th>Impressioni</th><th>CTR</th>
                  <th>Posizione</th><th>Azione suggerita</th>
                </tr>
              </thead>
              <tbody>
                {a.quasiPrimaPagina.slice(0, 15).map((o) => (
                  <tr key={`${o.tipo}-${o.nome}`}>
                    <td>{o.tipo}</td>
                    <td className="break-all">{o.nome}</td>
                    <td>{numeroIt(o.click)}</td>
                    <td>{numeroIt(o.impressioni)}</td>
                    <td>{numeroIt(o.ctrPerc, 1)}%</td>
                    <td>{numeroIt(o.posizione, 1)}</td>
                    <td className="min-w-56 text-sm text-slate-600">{o.azione}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            </ContenitoreTabella>
            {a.quasiPrimaPagina.length > 15 ? (
              <p className="mt-2 text-sm text-slate-500">
                In tabella le prime 15 di {numeroIt(a.quasiPrimaPagina.length)}: nel CSV ci sono tutte.
              </p>
            ) : null}
          </>
        )}
      </Blocco>

      <Blocco
        titolo="👀 Impressioni alte, pochi click (CTR basso)"
        spiegazione={`CTR vuol dire: su 100 volte che appari nei risultati, quante volte la gente clicca. Qui ci sono ricerche e pagine con almeno ${sogliaCtr} impressioni nel periodo scelto, posizione entro la seconda pagina e CTR sotto il 70% della media del sito${a.ctrMedioSitoPerc !== null ? ` (media sito ${numeroIt(a.ctrMedioSitoPerc, 1)}%)` : ""}. Come usarlo: il problema spesso è titolo e descrizione, non l'articolo. I click mancanti sono una stima aritmetica rispetto alla media, non una promessa.`}
        tipoCsv="idee-ctr"
        parametri={parametri}
        etichettaCsv="Scarica CSV CTR basso"
      >
        {a.ctrBasso.length === 0 ? (
          <Vuoto testo={`Nessuna ricerca o pagina con almeno ${sogliaCtr} impressioni nel periodo scelto, posizione entro 20 e CTR sotto il 70% della media del sito.`} />
        ) : (
          <>
          <ContenitoreTabella>
            <table className="min-w-[560px]">
              <thead>
                <tr>
                  <th>Tipo</th><th>Nome</th><th>Impressioni</th><th>CTR</th><th>Media sito</th>
                  <th>Posizione</th><th>Click mancanti stimati</th><th>Azione suggerita</th>
                </tr>
              </thead>
              <tbody>
                {a.ctrBasso.slice(0, 15).map((c) => (
                  <tr key={`${c.tipo}-${c.nome}`}>
                    <td>{c.tipo}</td>
                    <td className="break-all">{c.nome}</td>
                    <td>{numeroIt(c.impressioni)}</td>
                    <td className="font-semibold text-amber-700">{numeroIt(c.ctrPerc, 1)}%</td>
                    <td>{numeroIt(c.ctrMedioSitoPerc, 1)}%</td>
                    <td>{numeroIt(c.posizione, 1)}</td>
                    <td>{numeroIt(c.clickMancantiStimati)}</td>
                    <td className="min-w-56 text-sm text-slate-600">{c.azione}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            </ContenitoreTabella>
            {a.ctrBasso.length > 15 ? (
              <p className="mt-2 text-sm text-slate-500">
                In tabella le prime 15 di {numeroIt(a.ctrBasso.length)}: nel CSV ci sono tutte.
              </p>
            ) : null}
          </>
        )}
      </Blocco>

      <Blocco
        titolo="📉📈 Pagine e ricerche in calo e in crescita"
        spiegazione={`Periodo scelto (${etichetta}) Google ${descrizioneConfronto(periodo)}, solo movimenti di almeno ${sogliaMov} click. Un calo non dice da solo il motivo: stagione, aggiornamenti dei motori o concorrenza. Come usarlo: i cali grandi si aggiornano e si rilanciano sui social; le crescite si cavalcano con un articolo collegato, mentre l'argomento è caldo.`}
        tipoCsv="idee-movimenti"
        parametri={parametri}
        etichettaCsv="Scarica CSV calo e crescita"
      >
        <div className="grid gap-5 lg:grid-cols-2">
          <div>
            <h3 className="mb-2 font-semibold text-red-700">In calo</h3>
            {a.calo.length === 0 ? (
              <Vuoto testo={`Nessun calo di almeno ${sogliaMov} click.`} />
            ) : (
              <ul className="space-y-3">
                {a.calo.slice(0, 8).map((m) => (
                  <li key={`calo-${m.tipo}-${m.nome}`} className="text-sm">
                    <span className="break-all font-medium">{m.nome}</span>{" "}
                    <span className="text-slate-500">
                      ({m.tipo}, da {numeroIt(m.prima)} a {numeroIt(m.adesso)} click, {numeroIt(m.differenza)})
                    </span>
                    <br />
                    <span className="text-slate-600">{m.azione}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <h3 className="mb-2 font-semibold text-emerald-700">In crescita</h3>
            {a.crescita.length === 0 ? (
              <Vuoto testo={`Nessuna crescita di almeno ${sogliaMov} click.`} />
            ) : (
              <ul className="space-y-3">
                {a.crescita.slice(0, 8).map((m) => (
                  <li key={`crescita-${m.tipo}-${m.nome}`} className="text-sm">
                    <span className="break-all font-medium">{m.nome}</span>{" "}
                    <span className="text-slate-500">
                      ({m.tipo}, da {numeroIt(m.prima)} a {numeroIt(m.adesso)} click, +{numeroIt(m.differenza)})
                    </span>
                    <br />
                    <span className="text-slate-600">{m.azione}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </Blocco>

      <Blocco
        titolo="🧭 Argomenti che tirano"
        spiegazione="Le ricerche principali Google e Bing raggruppate per tema con parole semplici. Una ricerca può stare in più temi (per esempio «linux gratis» in Linux e in Software gratis), quindi i conteggi si sovrappongono e non vanno sommati. Come usarlo: i temi in alto sono quelli di cui scrivere ancora, con articoli collegati a quelli che già portano click."
        tipoCsv="idee-temi"
        parametri={parametri}
        etichettaCsv="Scarica CSV temi"
      >
        {a.temi.length === 0 ? (
          <Vuoto testo="Nessun tema da mostrare: mancano le ricerche principali Google e Bing." />
        ) : (
          <>
          <ContenitoreTabella>
            <table className="min-w-[560px]">
              <thead>
                <tr>
                  <th>Tema</th><th>Ricerche</th><th>Google click</th><th>Google impressioni</th>
                  <th>Bing click</th><th>Bing impressioni</th><th>Esempi</th>
                </tr>
              </thead>
              <tbody>
                {a.temi.map((t) => (
                  <tr key={t.tema}>
                    <td className="font-medium">{t.tema}</td>
                    <td>{numeroIt(t.ricerche)}</td>
                    <td>{numeroIt(t.googleClick)}</td>
                    <td>{numeroIt(t.googleImpressioni)}</td>
                    <td>{numeroIt(t.bingClick)}</td>
                    <td>{numeroIt(t.bingImpressioni)}</td>
                    <td className="min-w-48 text-sm text-slate-600">{t.esempi.join(" · ")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ContenitoreTabella>
          </>
        )}
      </Blocco>

      <Blocco
        titolo="💡 Idee nuovi articoli"
        spiegazione="Idee da valutare, mai certezze: ricerche con tante impressioni ma posizione debole, argomenti già caldi su Bing e assenti tra le principali Google, e il tema più forte. Dai dati non si vede quale pagina risponde a ogni ricerca, quindi verifica sempre se un articolo dedicato esiste già prima di scriverne uno nuovo."
        tipoCsv="idee-articoli"
        parametri={parametri}
        etichettaCsv="Scarica CSV idee articoli"
      >
        {a.ideeArticoli.length === 0 ? (
          <Vuoto testo={`Nessuna idea dai dati letti: servono ricerche con almeno ${sogliaCtr} impressioni nel periodo scelto e posizione debole, o forti su Bing e assenti tra le principali Google.`} />
        ) : (
          <ul className="space-y-4">
            {a.ideeArticoli.map((idea) => (
              <li key={idea.idea} className="rounded-xl border border-slate-200 p-4">
                <p className="font-semibold">{idea.idea}</p>
                <p className="mt-1 text-sm text-slate-600">{idea.motivo}</p>
                <p className="mt-1 text-sm text-slate-600">
                  <strong>Primo passo:</strong> {idea.primoPasso}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Blocco>

      <Blocco
        titolo="⚖️ Bing contro Google"
        spiegazione="Dove un motore porta già click e l'altro è debole o assente tra le ricerche principali lette. Assente tra le principali non vuol dire zero certo: Bing e Google danno solo le righe principali. Come usarlo: «Bing forte, Google debole» è l'opportunità più calda, perché la domanda è già dimostrata; il contrario si controlla senza inseguirlo a tutti i costi."
        tipoCsv="idee-divari"
        parametri={parametri}
        etichettaCsv="Scarica CSV divari motori"
      >
        {a.divari.length === 0 ? (
          <Vuoto testo="Nessun divario importante tra Google e Bing tra le ricerche principali lette." />
        ) : (
          <>
          <ContenitoreTabella>
            <table className="min-w-[560px]">
              <thead>
                <tr>
                  <th>Ricerca</th><th>Direzione</th><th>Google click</th><th>Bing click</th>
                  <th>Azione suggerita</th>
                </tr>
              </thead>
              <tbody>
                {a.divari.slice(0, 15).map((d) => (
                  <tr key={d.ricerca}>
                    <td className="break-all">{d.ricerca}</td>
                    <td>{d.direzione}</td>
                    <td>{d.googleClick === null ? "assente tra le principali" : numeroIt(d.googleClick)}</td>
                    <td>{d.bingClick === null ? "assente tra le principali" : numeroIt(d.bingClick)}</td>
                    <td className="min-w-56 text-sm text-slate-600">{d.azione}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            </ContenitoreTabella>
            {a.divari.length > 15 ? (
              <p className="mt-2 text-sm text-slate-500">
                In tabella i primi 15 di {numeroIt(a.divari.length)}: nel CSV ci sono tutti.
              </p>
            ) : null}
          </>
        )}
      </Blocco>

      <div className="mt-5 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
        <p className="mb-2 font-semibold text-slate-800">Come leggere questi numeri, senza illudersi</p>
        <ul className="list-disc space-y-1 pl-5">
          {a.note.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </div>
    </>
  );
}
