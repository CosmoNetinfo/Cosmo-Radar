import { avvisiPagine, avvisiRicerche, sogliaMovimenti, type VariazioneRiga } from "./avvisi";
import { filtraGiorni, intervalloMotore } from "./periodo";
import type { DatiRadar, RigaPagina, RigaRicerca } from "./types";

// Idee e crescita: trasforma i numeri Google e Bing già letti in decisioni
// editoriali concrete per Cosmonet. Nessun numero inventato: ogni riga nasce
// dai dati in DatiRadar (ricerche e pagine Google del periodo scelto,
// ricerche e pagine principali Bing per le settimane del periodo,
// confronto Google periodo scelto contro periodo precedente).
// Le soglie sono tarate su 28 giorni e si adattano alla lunghezza del
// periodo scelto, con minimi per i periodi corti: le note lo dichiarano.
// Le soglie sono dette nelle note, così Daniele sa cosa resta fuori.
// Se un motore non risponde, i blocchi che lo usano restano vuoti e la nota
// lo spiega: mai un errore, mai zeri finti presentati come traffico vero.

export type Opportunita = {
  tipo: "Ricerca" | "Pagina";
  nome: string;
  click: number;
  impressioni: number;
  ctrPerc: number; // per esempio 1,7 vuol dire 1,7%
  posizione: number;
  punteggio: number; // solo per ordinare: impressioni pesate sulla vicinanza alla prima pagina
  azione: string;
};

export type CtrBasso = {
  tipo: "Ricerca" | "Pagina";
  nome: string;
  click: number;
  impressioni: number;
  ctrPerc: number;
  ctrMedioSitoPerc: number;
  posizione: number;
  // Stima aritmetica, non una promessa: click che mancano rispetto al CTR
  // medio del sito, a parità di impressioni.
  clickMancantiStimati: number;
  azione: string;
};

export type Movimento = VariazioneRiga & {
  tipo: "Pagina" | "Ricerca";
  azione: string;
};

export type Tema = {
  tema: string;
  ricerche: number; // quante ricerche principali cadono nel tema
  googleClick: number;
  googleImpressioni: number;
  bingClick: number;
  bingImpressioni: number;
  clickTotali: number;
  impressioniTotali: number;
  esempi: string[];
};

export type IdeaArticolo = {
  idea: string;
  motivo: string;
  click: number;
  impressioni: number;
  posizione: number | null;
  primoPasso: string;
};

export type DivarioMotori = {
  ricerca: string;
  direzione: "Bing forte, Google debole" | "Google forte, Bing debole";
  googleClick: number | null; // null = assente tra le ricerche principali lette
  googleImpressioni: number | null;
  bingClick: number | null;
  bingImpressioni: number | null;
  azione: string;
};

export type AzioneSettimana = {
  titolo: string;
  perche: string;
  numeri: string;
  primoPasso: string;
};

export type AnalisiIdee = {
  quasiPrimaPagina: Opportunita[];
  ctrBasso: CtrBasso[];
  ctrMedioSitoPerc: number | null;
  calo: Movimento[];
  crescita: Movimento[];
  temi: Tema[];
  ideeArticoli: IdeaArticolo[];
  divari: DivarioMotori[];
  azioniSettimana: AzioneSettimana[];
  note: string[];
};

// Soglie tarate su 28 giorni, adattate al periodo scelto.
function sogliePeriodo(dati: DatiRadar) {
  const fattore = dati.periodo.giorni / 28;
  return {
    quasiPrimaImpressioni: Math.max(5, Math.round(30 * fattore)),
    ctrImpressioni: Math.max(20, Math.round(100 * fattore)),
    temaClick: Math.max(5, Math.round(20 * fattore)),
    movimentiClick: sogliaMovimenti(dati.periodo.giorni),
  };
}

function sicuro(n: number | null | undefined): number {
  return typeof n === "number" && Number.isFinite(n) && n > 0 ? n : 0;
}

function ctrPerc(click: number, impressioni: number): number {
  return impressioni > 0 ? (click / impressioni) * 100 : 0;
}

export function numeroIt(n: number, decimali = 0): string {
  return n.toLocaleString("it-IT", {
    minimumFractionDigits: decimali,
    maximumFractionDigits: decimali,
  });
}

function azioneQuasiPrima(tipo: "Ricerca" | "Pagina", posizione: number): string {
  if (posizione <= 7) {
    return tipo === "Ricerca"
      ? "Sei vicino ai primi posti: aggiungi nell'articolo che risponde una sezione con la risposta diretta a questa ricerca e un link da un articolo forte collegato."
      : "Sei vicino ai primi posti: rafforza titolo e prime righe con la risposta diretta e aggiungi link interni da articoli forti collegati.";
  }
  if (posizione <= 10) {
    return "Sei a un passo dalla prima pagina stabile: aggiorna titolo e introduzione con le parole della ricerca, aggiungi esempi pratici e la data di aggiornamento.";
  }
  return "Seconda pagina: aggiorna il contenuto con esempi e passaggi aggiornati, aggiungi una sezione domande frequenti e link interni da articoli collegati.";
}

// 1. Quasi in prima pagina: Google posizione 4-20 e impressioni sopra la
// soglia del periodo. Ordinate per opportunità: tante impressioni e
// posizione vicina ai primi posti contano di più.
function quasiPrimaPagina(dati: DatiRadar, sogliaImpressioni: number): Opportunita[] {
  const daRicerche: Opportunita[] = dati.googleRicerche
    .filter((r) => r.ricerca && sicuro(r.posizione) >= 4 && sicuro(r.posizione) <= 20 && sicuro(r.impressioni) >= sogliaImpressioni)
    .map((r) => ({
      tipo: "Ricerca" as const,
      nome: r.ricerca,
      click: sicuro(r.click),
      impressioni: sicuro(r.impressioni),
      ctrPerc: ctrPerc(sicuro(r.click), sicuro(r.impressioni)),
      posizione: sicuro(r.posizione),
      punteggio: sicuro(r.impressioni) * ((21 - sicuro(r.posizione)) / 17),
      azione: azioneQuasiPrima("Ricerca", sicuro(r.posizione)),
    }));
  const daPagine: Opportunita[] = dati.googlePagine
    .filter((p) => p.pagina && sicuro(p.posizione) >= 4 && sicuro(p.posizione) <= 20 && sicuro(p.impressioni) >= sogliaImpressioni)
    .map((p) => ({
      tipo: "Pagina" as const,
      nome: p.pagina,
      click: sicuro(p.click),
      impressioni: sicuro(p.impressioni),
      ctrPerc: ctrPerc(sicuro(p.click), sicuro(p.impressioni)),
      posizione: sicuro(p.posizione),
      punteggio: sicuro(p.impressioni) * ((21 - sicuro(p.posizione)) / 17),
      azione: azioneQuasiPrima("Pagina", sicuro(p.posizione)),
    }));
  return [...daRicerche, ...daPagine].sort((a, b) => b.punteggio - a.punteggio);
}

// CTR medio del sito: periodo scelto Google dai totali giornalieri.
// Se mancano, si usa la media pesata delle ricerche principali lette.
function ctrMedioSito(dati: DatiRadar): number | null {
  const ultimo = dati.googleGiorni.length
    ? dati.googleGiorni[dati.googleGiorni.length - 1].data
    : null;
  const intervallo = dati.intervalloGoogle || intervalloMotore(dati.periodo, ultimo);
  const ultimi = filtraGiorni(dati.googleGiorni, intervallo);
  const click = ultimi.reduce((t, g) => t + sicuro(g.click), 0);
  const impressioni = ultimi.reduce((t, g) => t + sicuro(g.impressioni), 0);
  if (impressioni > 0) return ctrPerc(click, impressioni);
  const c = dati.googleRicerche.reduce((t, r) => t + sicuro(r.click), 0);
  const i = dati.googleRicerche.reduce((t, r) => t + sicuro(r.impressioni), 0);
  return i > 0 ? ctrPerc(c, i) : null;
}

// 2. Impressioni alte e CTR basso: impressioni sopra la soglia del
// periodo, posizione entro la seconda pagina (oltre è normale prendere
// pochi click) e CTR sotto il 70% della media del sito. Ordinate per
// click mancanti stimati.
function ctrBasso(dati: DatiRadar, medio: number | null, sogliaImpressioni: number): CtrBasso[] {
  if (medio === null || medio <= 0) return [];
  const soglia = medio * 0.7;
  const righe: CtrBasso[] = [];
  const aggiungi = (tipo: "Ricerca" | "Pagina", nome: string, r: RigaRicerca | RigaPagina) => {
    const impressioni = sicuro(r.impressioni);
    const click = sicuro(r.click);
    const posizione = sicuro(r.posizione);
    const ctr = ctrPerc(click, impressioni);
    if (!nome || impressioni < sogliaImpressioni || posizione <= 0 || posizione > 20 || ctr >= soglia) return;
    righe.push({
      tipo,
      nome,
      click,
      impressioni,
      ctrPerc: ctr,
      ctrMedioSitoPerc: medio,
      posizione,
      clickMancantiStimati: Math.round(impressioni * ((medio - ctr) / 100)),
      azione:
        tipo === "Ricerca"
          ? "La gente ti vede ma non clicca: riscrivi titolo e descrizione dell'articolo che risponde con il beneficio concreto e le parole di questa ricerca, senza promettere cose che l'articolo non dà."
          : "La gente ti vede ma non clicca: riscrivi titolo e descrizione con il beneficio concreto nelle prime parole e controlla che rispondano alla ricerca che porta qui.",
    });
  };
  for (const r of dati.googleRicerche) aggiungi("Ricerca", r.ricerca, r);
  for (const p of dati.googlePagine) aggiungi("Pagina", p.pagina, p);
  return righe.sort((a, b) => b.clickMancantiStimati - a.clickMancantiStimati);
}

// 3. Calo e crescita periodo scelto contro periodo precedente, riusando
// la stessa logica della pagina Avvisi, con azione editoriale.
function movimenti(dati: DatiRadar): { calo: Movimento[]; crescita: Movimento[] } {
  const tutti: Movimento[] = [
    ...avvisiPagine(dati).map((v) => ({ ...v, tipo: "Pagina" as const, azione: "" })),
    ...avvisiRicerche(dati).map((v) => ({ ...v, tipo: "Ricerca" as const, azione: "" })),
  ];
  const calo = tutti
    .filter((m) => m.differenza < 0)
    .sort((a, b) => a.differenza - b.differenza)
    .map((m) => ({
      ...m,
      azione:
        m.tipo === "Pagina"
          ? "Aggiorna l'articolo (data, esempi, passaggi cambiati), controlla titolo e descrizione, poi rilancialo su Pagina, Instagram e gruppi dove è pertinente."
          : "Controlla quale articolo risponde a questa ricerca: aggiornalo con la risposta diretta in alto e rilancialo sui social.",
    }));
  const crescita = tutti
    .filter((m) => m.differenza > 0)
    .sort((a, b) => b.differenza - a.differenza)
    .map((m) => ({
      ...m,
      azione:
        m.tipo === "Pagina"
          ? "Sta tirando: crea un articolo collegato che approfondisce un punto, linkalo da qui e rilancia entrambi sui social."
          : "Domanda in crescita: valuta un articolo dedicato o una sezione più forte, e rilancia sui social quello che già risponde.",
    }));
  return { calo, crescita };
}

// 4. Argomenti che tirano: raggruppa le ricerche principali Google e Bing
// per tema, con parole semplici. Una ricerca può stare in più temi (per
// esempio «linux gratis» in Linux e in Software gratis): i conteggi si
// sovrappongono e non vanno sommati tra temi.
const TEMI: Array<{ tema: string; parole: string[] }> = [
  { tema: "Linux", parole: ["linux", "ubuntu", "debian", "mint", "fedora", "arch", "kde", "gnome", "terminale", "distro"] },
  { tema: "Windows", parole: ["windows", "win11", "win10", "microsoft", "defender", "pc lento"] },
  { tema: "Mac e iPhone", parole: ["mac", "macos", "iphone", "ios", "apple", "ipad"] },
  { tema: "Intelligenza artificiale", parole: ["intelligenza artificiale", "chatgpt", "claude", "gemini", "llm", "modello", "agente", "prompt", " ai ", " ia "] },
  { tema: "Software gratis e open source", parole: ["gratis", "gratuito", "gratuita", "gratuiti", "open source", "free", "alternativa"] },
  { tema: "Guide e come fare", parole: ["guida", "come", "tutorial", "passo passo", "installare", "configurare", "usare", "creare"] },
  { tema: "Errori e problemi", parole: ["errore", "non funziona", "problema", "bloccato", "lento", "crash", "risolvere", "fix", "schermo"] },
  { tema: "Gaming", parole: ["gioco", "giochi", "gaming", "steam", "minecraft", "fps", "videogioco"] },
  { tema: "Sicurezza e privacy", parole: ["sicurezza", "privacy", "password", "antivirus", "vpn", "virus", "truffa"] },
  { tema: "Android e telefono", parole: ["android", "smartphone", "telefono", "whatsapp", "telegram", "cellulare"] },
];

function temiCheTirano(dati: DatiRadar): Tema[] {
  type Acc = Tema & { esempiConPeso: Array<{ nome: string; peso: number }> };
  const mappa = new Map<string, Acc>();
  const prendi = (tema: string): Acc => {
    let a = mappa.get(tema);
    if (!a) {
      a = {
        tema,
        ricerche: 0,
        googleClick: 0,
        googleImpressioni: 0,
        bingClick: 0,
        bingImpressioni: 0,
        clickTotali: 0,
        impressioniTotali: 0,
        esempi: [],
        esempiConPeso: [],
      };
      mappa.set(tema, a);
    }
    return a;
  };
  const classifica = (ricerca: string): string[] => {
    const testo = ` ${ricerca.toLowerCase()} `;
    const trovati = TEMI.filter((t) => t.parole.some((p) => testo.includes(p))).map((t) => t.tema);
    return trovati.length > 0 ? trovati : ["Altro"];
  };
  // Per non contare due volte la stessa ricerca presente su entrambi i
  // motori nel conteggio ricerche, si uniscono per nome minuscolo.
  const nomiVisti = new Map<string, Set<string>>();
  const aggiungi = (r: RigaRicerca, motore: "google" | "bing") => {
    if (!r.ricerca) return;
    for (const tema of classifica(r.ricerca)) {
      const a = prendi(tema);
      const chiave = r.ricerca.toLowerCase();
      let visti = nomiVisti.get(tema);
      if (!visti) {
        visti = new Set();
        nomiVisti.set(tema, visti);
      }
      if (!visti.has(chiave)) {
        visti.add(chiave);
        a.ricerche += 1;
      }
      if (motore === "google") {
        a.googleClick += sicuro(r.click);
        a.googleImpressioni += sicuro(r.impressioni);
      } else {
        a.bingClick += sicuro(r.click);
        a.bingImpressioni += sicuro(r.impressioni);
      }
      a.esempiConPeso.push({ nome: r.ricerca, peso: sicuro(r.click) * 10 + sicuro(r.impressioni) });
    }
  };
  for (const r of dati.googleRicerche) aggiungi(r, "google");
  for (const r of dati.bingRicerche) aggiungi(r, "bing");
  return [...mappa.values()]
    .map((a) => ({
      tema: a.tema,
      ricerche: a.ricerche,
      googleClick: a.googleClick,
      googleImpressioni: a.googleImpressioni,
      bingClick: a.bingClick,
      bingImpressioni: a.bingImpressioni,
      clickTotali: a.googleClick + a.bingClick,
      impressioniTotali: a.googleImpressioni + a.bingImpressioni,
      esempi: [...new Map(a.esempiConPeso.map((e) => [e.nome.toLowerCase(), e])).values()]
        .sort((x, y) => y.peso - x.peso)
        .slice(0, 3)
        .map((e) => e.nome),
    }))
    .filter((t) => t.ricerche > 0)
    .sort((a, b) => b.clickTotali - a.clickTotali || b.impressioniTotali - a.impressioniTotali);
}

// 6. Bing contro Google sulle ricerche principali lette. «Assente» vuol
// dire assente tra le ricerche principali che l'app legge, non zero certo.
function divariMotori(dati: DatiRadar): DivarioMotori[] {
  const google = new Map(dati.googleRicerche.filter((r) => r.ricerca).map((r) => [r.ricerca.toLowerCase(), r]));
  const bing = new Map(dati.bingRicerche.filter((r) => r.ricerca).map((r) => [r.ricerca.toLowerCase(), r]));
  const nomi = new Set([...google.keys(), ...bing.keys()]);
  const righe: DivarioMotori[] = [];
  for (const chiave of nomi) {
    const g = google.get(chiave);
    const b = bing.get(chiave);
    const gClick = g ? sicuro(g.click) : null;
    const bClick = b ? sicuro(b.click) : null;
    const nome = (g || b)?.ricerca || chiave;
    const bingForte =
      (bClick !== null && bClick >= 3 && (gClick === null || bClick >= Math.max(10, gClick * 4))) ||
      (!g && b !== undefined && sicuro(b.impressioni) >= 100);
    const googleForte =
      gClick !== null && gClick >= 10 && (bClick === null || gClick >= Math.max(20, bClick * 4));
    if (bingForte && !googleForte) {
      righe.push({
        ricerca: nome,
        direzione: "Bing forte, Google debole",
        googleClick: gClick,
        googleImpressioni: g ? sicuro(g.impressioni) : null,
        bingClick: bClick,
        bingImpressioni: b ? sicuro(b.impressioni) : null,
        azione:
          "Su Bing la gente ti trova già, su Google no o poco: controlla che l'articolo sia indicizzato su Google, rafforza titolo e link interni e aggiorna il contenuto. È un'opportunità già calda.",
      });
    } else if (googleForte && !bingForte) {
      righe.push({
        ricerca: nome,
        direzione: "Google forte, Bing debole",
        googleClick: gClick,
        googleImpressioni: g ? sicuro(g.impressioni) : null,
        bingClick: bClick,
        bingImpressioni: b ? sicuro(b.impressioni) : null,
        azione:
          "Su Google funziona, su Bing non si vede tra le principali: non inseguirlo a tutti i costi, ma condividi l'articolo e controlla in Indicizzazione che Bing scansioni il sito senza errori.",
      });
    }
  }
  return righe.sort(
    (a, b) =>
      Math.max(b.googleClick || 0, b.bingClick || 0) - Math.max(a.googleClick || 0, a.bingClick || 0)
  );
}

function titoloDiPartenza(ricerca: string): string {
  const pulita = ricerca.trim();
  const maiuscola = pulita.charAt(0).toUpperCase() + pulita.slice(1);
  if (/guida|come|tutorial/i.test(pulita)) return maiuscola;
  return `${maiuscola}: guida pratica`;
}

// 5. Idee nuovi articoli, da valutare e mai certezze. Dai dati non si vede
// quale pagina risponde a ogni ricerca: per questo ogni idea dice di
// verificare prima se un articolo dedicato esiste già.
function ideeArticoli(
  dati: DatiRadar,
  temi: Tema[],
  divari: DivarioMotori[],
  sogliaImpressioni: number,
  sogliaTemaClick: number
): IdeaArticolo[] {
  const idee: IdeaArticolo[] = [];
  const viste = new Set<string>();
  const aggiungi = (idea: IdeaArticolo, chiave: string) => {
    const k = chiave.toLowerCase();
    if (viste.has(k)) return;
    viste.add(k);
    idee.push(idea);
  };
  // Ricerche Google con tante impressioni ma posizione debole: domanda
  // vera, risposta del sito ancora debole o non dedicata.
  const deboli = dati.googleRicerche
    .filter((r) => r.ricerca && sicuro(r.impressioni) >= sogliaImpressioni && sicuro(r.posizione) >= 11)
    .sort((a, b) => sicuro(b.impressioni) - sicuro(a.impressioni));
  for (const r of deboli.slice(0, 8)) {
    aggiungi(
      {
        idea: titoloDiPartenza(r.ricerca),
        motivo: `Su Google questa ricerca ha ${numeroIt(sicuro(r.impressioni))} impressioni nel periodo scelto (${dati.periodo.etichetta.toLowerCase()}) ma posizione media ${numeroIt(sicuro(r.posizione), 1)}: la domanda c'è, la risposta di Cosmonet è debole o non dedicata. Da valutare, non è una certezza.`,
        click: sicuro(r.click),
        impressioni: sicuro(r.impressioni),
        posizione: sicuro(r.posizione),
        primoPasso:
          "Verifica se esiste già un articolo dedicato: se no, scrivilo rispondendo subito alla ricerca nelle prime righe; se sì, rafforzalo e linkalo da articoli collegati.",
      },
      r.ricerca
    );
  }
  // Ricerche forti su Bing e assenti tra le principali Google.
  for (const d of divari.filter((x) => x.direzione === "Bing forte, Google debole" && x.googleClick === null).slice(0, 4)) {
    aggiungi(
      {
        idea: titoloDiPartenza(d.ricerca),
        motivo: `Su Bing porta già ${numeroIt(d.bingClick || 0)} click e ${numeroIt(d.bingImpressioni || 0)} impressioni, mentre tra le ricerche principali Google non compare: argomento già caldo su un motore. Da valutare.`,
        click: d.bingClick || 0,
        impressioni: d.bingImpressioni || 0,
        posizione: null,
        primoPasso:
          "Controlla l'articolo che risponde su Bing: aggiornalo per Google con titolo chiaro, risposta diretta e link interni, poi rilancialo sui social.",
      },
      d.ricerca
    );
  }
  // Tema più forte: serie o guida raccolta, solo se i numeri lo sostengono.
  const temaForte = temi.find((t) => t.tema !== "Altro" && t.clickTotali >= sogliaTemaClick);
  if (temaForte) {
    aggiungi(
      {
        idea: `Serie o guida raccolta: ${temaForte.tema}`,
        motivo: `È il tema con più click tra le ricerche principali: ${numeroIt(temaForte.clickTotali)} click e ${numeroIt(temaForte.impressioniTotali)} impressioni tra Google e Bing, su ${numeroIt(temaForte.ricerche)} ricerche. Scrivere ancora qui segue una domanda già dimostrata. Da valutare.`,
        click: temaForte.clickTotali,
        impressioni: temaForte.impressioniTotali,
        posizione: null,
        primoPasso:
          "Scegli l'esempio più cercato del tema e fanne un articolo collegato a quelli forti, con link reciproci; oppure una pagina raccolta che li unisce.",
      },
      `tema:${temaForte.tema}`
    );
  }
  return idee.slice(0, 12);
}

// 7. Azioni della settimana: massimo 7, una per blocco quando possibile,
// ognuna con perché, numeri veri e primo passo concreto.
function azioniSettimana(
  a: Omit<AnalisiIdee, "azioniSettimana" | "note">,
  etichettaPeriodo: string
): AzioneSettimana[] {
  const azioni: AzioneSettimana[] = [];
  const usati = new Set<string>();
  const aggiungi = (azione: AzioneSettimana, chiave: string) => {
    const k = chiave.toLowerCase();
    if (azioni.length >= 7 || usati.has(k)) return;
    usati.add(k);
    azioni.push(azione);
  };
  const quasi = a.quasiPrimaPagina[0];
  if (quasi) {
    aggiungi(
      {
        titolo: `Spingi verso la prima pagina: ${quasi.nome}`,
        perche: "È l'opportunità più vicina: tante impressioni e posizione già buona su Google.",
        numeri: `${numeroIt(quasi.impressioni)} impressioni, ${numeroIt(quasi.click)} click, posizione media ${numeroIt(quasi.posizione, 1)} nel periodo scelto (${etichettaPeriodo}).`,
        primoPasso: quasi.azione,
      },
      quasi.nome
    );
  }
  const ctr = a.ctrBasso[0];
  if (ctr) {
    aggiungi(
      {
        titolo: `Riscrivi titolo e descrizione: ${ctr.nome}`,
        perche: "La gente ti vede nei risultati ma clicca meno della media del sito.",
        numeri: `${numeroIt(ctr.impressioni)} impressioni, CTR ${numeroIt(ctr.ctrPerc, 1)}% contro media sito ${numeroIt(ctr.ctrMedioSitoPerc, 1)}%, circa ${numeroIt(ctr.clickMancantiStimati)} click mancanti stimati nel periodo scelto (${etichettaPeriodo}).`,
        primoPasso: ctr.azione,
      },
      ctr.nome
    );
  }
  const calo = a.calo[0];
  if (calo) {
    aggiungi(
      {
        titolo: `Recupera il calo: ${calo.nome}`,
        perche: "È la perdita di click più grande rispetto al periodo precedente.",
        numeri: `Da ${numeroIt(calo.prima)} a ${numeroIt(calo.adesso)} click (${numeroIt(calo.differenza)}).`,
        primoPasso: calo.azione,
      },
      calo.nome
    );
  }
  const crescita = a.crescita[0];
  if (crescita) {
    aggiungi(
      {
        titolo: `Cavalca la crescita: ${crescita.nome}`,
        perche: "Sta già tirando: un articolo collegato e un rilancio costano poco e seguono la domanda.",
        numeri: `Da ${numeroIt(crescita.prima)} a ${numeroIt(crescita.adesso)} click (+${numeroIt(crescita.differenza)}).`,
        primoPasso: crescita.azione,
      },
      crescita.nome
    );
  }
  const idea = a.ideeArticoli[0];
  if (idea) {
    aggiungi(
      {
        titolo: `Valuta il nuovo articolo: ${idea.idea}`,
        perche: idea.motivo,
        numeri: `${numeroIt(idea.impressioni)} impressioni e ${numeroIt(idea.click)} click nei dati letti${idea.posizione ? `, posizione media ${numeroIt(idea.posizione, 1)}` : ""}.`,
        primoPasso: idea.primoPasso,
      },
      idea.idea
    );
  }
  const divario = a.divari[0];
  if (divario) {
    aggiungi(
      {
        titolo: `Chiudi il divario tra motori: ${divario.ricerca}`,
        perche: divario.direzione + ": un motore dimostra già che l'argomento interessa.",
        numeri: `Google ${divario.googleClick === null ? "assente tra le principali" : `${numeroIt(divario.googleClick)} click`}, Bing ${divario.bingClick === null ? "assente tra le principali" : `${numeroIt(divario.bingClick)} click`}.`,
        primoPasso: divario.azione,
      },
      divario.ricerca
    );
  }
  const tema = a.temi.find((t) => t.tema !== "Altro");
  if (tema) {
    aggiungi(
      {
        titolo: `Scrivi ancora sul tema forte: ${tema.tema}`,
        perche: "È l'argomento che porta più click tra le ricerche principali.",
        numeri: `${numeroIt(tema.clickTotali)} click e ${numeroIt(tema.impressioniTotali)} impressioni tra Google e Bing, esempi: ${tema.esempi.join(", ") || "nessun esempio"}.`,
        primoPasso:
          "Prendi l'esempio più cercato e fanne un articolo collegato a quelli forti, con link reciproci e rilancio sui social.",
      },
      `tema:${tema.tema}`
    );
  }
  // Se qualche blocco è vuoto, si riempie con le opportunità successive.
  for (const q of a.quasiPrimaPagina.slice(1)) {
    aggiungi(
      {
        titolo: `Spingi verso la prima pagina: ${q.nome}`,
        perche: "Opportunità successiva per impressioni e posizione su Google.",
        numeri: `${numeroIt(q.impressioni)} impressioni, ${numeroIt(q.click)} click, posizione media ${numeroIt(q.posizione, 1)} nel periodo scelto (${etichettaPeriodo}).`,
        primoPasso: q.azione,
      },
      q.nome
    );
  }
  for (const c of a.ctrBasso.slice(1)) {
    aggiungi(
      {
        titolo: `Riscrivi titolo e descrizione: ${c.nome}`,
        perche: "Impressioni alte e CTR sotto la media del sito.",
        numeri: `${numeroIt(c.impressioni)} impressioni, CTR ${numeroIt(c.ctrPerc, 1)}% contro media sito ${numeroIt(c.ctrMedioSitoPerc, 1)}%.`,
        primoPasso: c.azione,
      },
      c.nome
    );
  }
  return azioni;
}

export function analizzaIdee(dati: DatiRadar): AnalisiIdee {
  const soglie = sogliePeriodo(dati);
  const etichetta = dati.periodo.etichetta.toLowerCase();
  const note: string[] = [
    `I numeri Google di ricerche e pagine sono del periodo scelto (${etichetta}) e coprono le righe principali lette dall'app; Bing dà le ricerche e pagine principali a settimane, per le settimane che toccano il periodo. Assente tra le principali non vuol dire zero certo.`,
    `Soglie usate per questo periodo: quasi in prima pagina = posizione Google 4-20 e almeno ${soglie.quasiPrimaImpressioni} impressioni; CTR basso = almeno ${soglie.ctrImpressioni} impressioni, posizione entro 20 e CTR sotto il 70% della media del sito; calo/crescita = almeno ${soglie.movimentiClick} click di differenza contro il periodo precedente. Le soglie sono tarate su 28 giorni e si adattano alla lunghezza del periodo: con un giorno o una settimana i numeri sono piccoli e vanno letti con cautela.`,
    "Le idee articolo sono da valutare, mai certezze: dai dati non si vede quale pagina risponde a ogni ricerca, quindi verifica sempre se un articolo dedicato esiste già.",
  ];
  if (dati.googleRicerche.length === 0 && dati.googlePagine.length === 0) {
    note.push(
      "Google non ha dato ricerche e pagine in questo momento: quasi in prima pagina, CTR basso, calo/crescita e idee da Google restano vuoti. Temi e divari usano solo Bing, se presente."
    );
  }
  if (dati.bingRicerche.length === 0) {
    note.push(
      "Bing non ha dato ricerche in questo momento: temi e divari usano solo Google, se presente."
    );
  }
  if (dati.esempio) {
    note.push("Dati di esempio: numeri finti, servono solo a provare la pagina.");
  }
  const medio = ctrMedioSito(dati);
  const { calo, crescita } = movimenti(dati);
  const temi = temiCheTirano(dati);
  const divari = divariMotori(dati);
  const base = {
    quasiPrimaPagina: quasiPrimaPagina(dati, soglie.quasiPrimaImpressioni),
    ctrBasso: ctrBasso(dati, medio, soglie.ctrImpressioni),
    ctrMedioSitoPerc: medio,
    calo,
    crescita,
    temi,
    ideeArticoli: ideeArticoli(dati, temi, divari, soglie.ctrImpressioni, soglie.temaClick),
    divari,
  };
  return { ...base, azioniSettimana: azioniSettimana(base, etichetta), note };
}
