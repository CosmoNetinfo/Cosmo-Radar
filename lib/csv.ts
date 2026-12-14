import { avvisiPagine, avvisiRicerche, sogliaMovimenti } from "./avvisi";
import { analizzaIdee } from "./idee";
import { filtraGiorni, intervalloIt, totaliPeriodo } from "./periodo";
import type { DatiRadar, Giorno, RigaPagina, RigaRicerca } from "./types";

// Download dei dati per analizzarli fuori dall'app (Excel, fogli di calcolo).
// CSV pensati per Excel italiano: separatore punto e virgola, decimali con
// la virgola, intestazioni in italiano, date in formato AAAA-MM-GG, numeri
// puliti senza separatore delle migliaia e senza simbolo % (la colonna CTR
// dice già "(%)": 4,25 vuol dire 4,25%).
// Se un motore è assente o in errore, il file contiene i dati dell'altro
// motore e una riga finale "# Nota" che spiega l'assenza: mai un file vuoto
// senza spiegazione, mai chiavi nei file. Ogni file dichiara il periodo
// scelto e le note oneste (ritardo Google, copertura settimanale Bing).

type Cella = string | number | null | undefined;

function numeroCsv(valore: number | null | undefined, decimali = 2): string {
  if (typeof valore !== "number" || !Number.isFinite(valore)) return "";
  const arrotondato = Number(valore.toFixed(decimali));
  return String(arrotondato).replace(".", ",");
}

function cellaCsv(valore: Cella): string {
  if (valore === null || valore === undefined) return "";
  let testo = typeof valore === "number" ? numeroCsv(valore, Number.isInteger(valore) ? 0 : 2) : valore;
  // Protezione fogli di calcolo: una ricerca che inizia con = + @ non deve
  // diventare una formula quando si apre il file in Excel.
  if (/^[=+@\t]/.test(testo)) testo = `'${testo}`;
  if (/[";\n\r]/.test(testo)) testo = `"${testo.replace(/"/g, '""')}"`;
  return testo;
}

export function creaCsv(intestazioni: string[], righe: Cella[][]): string {
  const linee = [intestazioni, ...righe].map((riga) => riga.map(cellaCsv).join(";"));
  // BOM iniziale: aiuta Excel a riconoscere le lettere accentate.
  return `\uFEFF${linee.join("\r\n")}\r\n`;
}

// Avviso da scrivere nel file quando un motore non ha dati.
function notaMotoreAssente(dati: DatiRadar, motore: "Google" | "Bing"): string | null {
  const collegamento = dati.collegamenti.find((c) => c.nome.startsWith(motore));
  if (collegamento?.errore) return `${motore} assente in questo file: ${collegamento.errore}`;
  if (collegamento && !collegamento.collegato) {
    return `${motore} assente in questo file: non collegato (${collegamento.dettaglio}).`;
  }
  return `${motore}: nessun dato da esportare in questo periodo.`;
}

function righeNota(
  dati: DatiRadar,
  googleVuoto: boolean,
  bingVuoto: boolean,
  colonne: number,
  includiPeriodo = true
): Cella[][] {
  const note: Cella[][] = [];
  if (includiPeriodo) {
    const parti = [`Periodo scelto: ${dati.periodo.etichetta.toLowerCase()}.`];
    if (dati.intervalloGoogle) {
      parti.push(
        `Google ${intervalloIt(dati.intervalloGoogle.inizio, dati.intervalloGoogle.fine)}.`
      );
    }
    if (dati.intervalloBing) {
      parti.push(`Bing ${intervalloIt(dati.intervalloBing.inizio, dati.intervalloBing.fine)}.`);
    }
    note.push(["# Nota", parti.join(" ")]);
    for (const nota of dati.notePeriodo) note.push(["# Nota", nota]);
    for (const problema of dati.periodo.problemi) note.push(["# Nota", problema]);
  }
  if (googleVuoto) note.push(["# Nota", notaMotoreAssente(dati, "Google")]);
  if (bingVuoto) note.push(["# Nota", notaMotoreAssente(dati, "Bing")]);
  if (dati.esempio) note.push(["# Nota", "Dati di esempio: nessuna chiave configurata, numeri finti."]);
  return note.map((n) => [...n, ...Array(Math.max(0, colonne - n.length)).fill("")]);
}

function ctrPercento(click: number, impressioni: number): string {
  return impressioni > 0 ? numeroCsv((click / impressioni) * 100) : "";
}

// --- Panoramica: serie giornaliera Google e Bing affiancati per data ---

export function csvPanoramica(dati: DatiRadar): string {
  const intestazioni = [
    "Data",
    "Google click",
    "Google impressioni",
    "Google CTR (%)",
    "Google posizione media",
    "Bing click",
    "Bing impressioni",
    "Bing CTR (%)",
  ];
  const intervalloGoogle = totaliPeriodo(dati.googleGiorni, dati.periodo).intervallo;
  const intervalloBing = totaliPeriodo(dati.bingGiorni, dati.periodo).intervallo;
  const googlePeriodo = filtraGiorni(dati.googleGiorni, intervalloGoogle);
  const bingPeriodo = filtraGiorni(dati.bingGiorni, intervalloBing);
  const perData = new Map<string, { google?: Giorno; bing?: Giorno }>();
  for (const g of googlePeriodo) perData.set(g.data, { ...perData.get(g.data), google: g });
  for (const b of bingPeriodo) perData.set(b.data, { ...perData.get(b.data), bing: b });
  const righe: Cella[][] = [...perData.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([data, { google, bing }]) => [
      data,
      google ? google.click : "",
      google ? google.impressioni : "",
      google ? ctrPercento(google.click, google.impressioni) : "",
      google?.posizione !== undefined ? numeroCsv(google.posizione) : "",
      bing ? bing.click : "",
      bing ? bing.impressioni : "",
      bing ? ctrPercento(bing.click, bing.impressioni) : "",
    ]);
  righe.push(
    ...righeNota(dati, googlePeriodo.length === 0, bingPeriodo.length === 0, intestazioni.length)
  );
  return creaCsv(intestazioni, righe);
}

// --- Ricerche e Pagine ---

function csvRicercheOPagine(
  dati: DatiRadar,
  google: Array<RigaRicerca | RigaPagina>,
  bing: Array<RigaRicerca | RigaPagina>,
  nomeColonna: "Ricerca" | "Pagina",
  nomeDi: (r: RigaRicerca | RigaPagina) => string
): string {
  const intestazioni = [
    "Motore",
    nomeColonna,
    "Click",
    "Impressioni",
    "CTR (%)",
    "Posizione media (Google)",
    "Posizione click (Bing)",
    "Posizione impressioni (Bing)",
    "Settimana di riferimento (Bing)",
  ];
  const riga = (motore: string, r: RigaRicerca | RigaPagina): Cella[] => [
    motore,
    nomeDi(r),
    r.click,
    r.impressioni,
    ctrPercento(r.click, r.impressioni),
    r.posizione !== undefined ? numeroCsv(r.posizione) : "",
    r.posizioneClick !== undefined ? numeroCsv(r.posizioneClick) : "",
    r.posizioneImpressioni !== undefined ? numeroCsv(r.posizioneImpressioni) : "",
    r.settimana || "",
  ];
  const righe: Cella[][] = [
    ...google.map((r) => riga("Google", r)),
    ...bing.map((r) => riga("Bing", r)),
    ...righeNota(dati, google.length === 0, bing.length === 0, intestazioni.length),
  ];
  return creaCsv(intestazioni, righe);
}

export function csvRicerche(dati: DatiRadar): string {
  return csvRicercheOPagine(
    dati,
    dati.googleRicerche,
    dati.bingRicerche,
    "Ricerca",
    (r) => (r as RigaRicerca).ricerca
  );
}

export function csvPagine(dati: DatiRadar): string {
  return csvRicercheOPagine(
    dati,
    dati.googlePagine,
    dati.bingPagine,
    "Pagina",
    (r) => (r as RigaPagina).pagina
  );
}

// --- Indicizzazione: sitemap Google e scansione Bing ---

export function csvIndicizzazione(dati: DatiRadar): string {
  const intestazioni = [
    "Sezione",
    "Elemento",
    "Data",
    "Errori",
    "Avvisi",
    "URL dichiarati",
    "Pagine scansionate",
    "Pagine nell'indice",
    "Risposte ok (2xx)",
    "Reindirizzamenti (3xx)",
    "Pagine non trovate (4xx)",
    "Errori del server (5xx)",
    "Blocchi da robots.txt",
  ];
  const righe: Cella[][] = [
    ...dati.sitemap.map((s): Cella[] => [
      "Sitemap Google",
      s.percorso,
      s.ultimaLettura ? s.ultimaLettura.slice(0, 10) : "",
      s.errori,
      s.avvisi,
      s.urlDichiarati !== null ? s.urlDichiarati : "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
    ]),
    ...dati.scansioneBing.map((s): Cella[] => [
      "Scansione Bing",
      "Giorno di scansione",
      s.data,
      s.errori,
      "",
      "",
      s.pagineScansionate,
      s.pagineIndice,
      s.risposte2xx,
      s.risposte3xx,
      s.risposte4xx,
      s.risposte5xx,
      s.blocchiRobots,
    ]),
    ...righeNota(dati, dati.sitemap.length === 0, dati.scansioneBing.length === 0, intestazioni.length, false),
  ];
  return creaCsv(intestazioni, righe);
}

// --- Avvisi: calo e crescita Google, periodo scelto contro precedente ---

export function csvAvvisi(dati: DatiRadar): string {
  const intestazioni = [
    "Tipo",
    "Nome",
    "Click nel periodo scelto",
    "Click nel periodo precedente",
    "Differenza click",
    "Variazione (%)",
  ];
  const righe: Cella[][] = [
    ...avvisiPagine(dati).map((v): Cella[] => [
      "Pagina Google",
      v.nome,
      v.adesso,
      v.prima,
      v.differenza,
      numeroCsv(v.variazionePerc, 1),
    ]),
    ...avvisiRicerche(dati).map((v): Cella[] => [
      "Ricerca Google",
      v.nome,
      v.adesso,
      v.prima,
      v.differenza,
      numeroCsv(v.variazionePerc, 1),
    ]),
  ];
  if (righe.length === 0) {
    righe.push(["# Nota", `Nessun calo o crescita importante da segnalare (soglia per questo periodo: almeno ${sogliaMovimenti(dati.periodo.giorni)} click di differenza).`]);
  }
  righe.push(
    ...righeNota(
      dati,
      dati.googlePagine.length === 0 && dati.googleRicerche.length === 0,
      false,
      intestazioni.length
    )
  );
  return creaCsv(intestazioni, righe);
}

// --- Confronto motori: ricerche su entrambi o su uno solo ---

export type RigaConfronto = {
  ricerca: string;
  presenza: "Entrambi" | "Solo Google" | "Solo Bing";
  google?: RigaRicerca;
  bing?: RigaRicerca;
};

export function confrontoRicerche(dati: DatiRadar): RigaConfronto[] {
  const bingPerNome = new Map(dati.bingRicerche.map((r) => [(r.ricerca || "").toLowerCase(), r]));
  const googlePerNome = new Map(dati.googleRicerche.map((r) => [(r.ricerca || "").toLowerCase(), r]));
  const righe: RigaConfronto[] = [];
  for (const g of dati.googleRicerche) {
    const b = bingPerNome.get((g.ricerca || "").toLowerCase());
    righe.push({ ricerca: g.ricerca, presenza: b ? "Entrambi" : "Solo Google", google: g, bing: b });
  }
  for (const b of dati.bingRicerche) {
    if (!googlePerNome.has((b.ricerca || "").toLowerCase())) {
      righe.push({ ricerca: b.ricerca, presenza: "Solo Bing", bing: b });
    }
  }
  return righe.sort(
    (a, b) =>
      (b.google?.click || 0) + (b.bing?.click || 0) - ((a.google?.click || 0) + (a.bing?.click || 0))
  );
}

export function csvConfronto(dati: DatiRadar): string {
  const intestazioni = [
    "Ricerca",
    "Presenza",
    "Google click",
    "Google impressioni",
    "Google CTR (%)",
    "Google posizione media",
    "Bing click",
    "Bing impressioni",
    "Bing CTR (%)",
    "Bing posizione click",
    "Bing posizione impressioni",
  ];
  const google = totaliPeriodo(dati.googleGiorni, dati.periodo).adesso;
  const bing = totaliPeriodo(dati.bingGiorni, dati.periodo).adesso;
  const totaleClick = google.click + bing.click;
  const righe: Cella[][] = confrontoRicerche(dati).map((r) => [
    r.ricerca,
    r.presenza,
    r.google ? r.google.click : "",
    r.google ? r.google.impressioni : "",
    r.google ? ctrPercento(r.google.click, r.google.impressioni) : "",
    r.google?.posizione !== undefined ? numeroCsv(r.google.posizione) : "",
    r.bing ? r.bing.click : "",
    r.bing ? r.bing.impressioni : "",
    r.bing ? ctrPercento(r.bing.click, r.bing.impressioni) : "",
    r.bing?.posizioneClick !== undefined ? numeroCsv(r.bing.posizioneClick) : "",
    r.bing?.posizioneImpressioni !== undefined ? numeroCsv(r.bing.posizioneImpressioni) : "",
  ]);
  // Riepilogo quota click in fondo, come righe nota leggibili.
  if (totaleClick > 0) {
    righe.push([
      "# Nota",
      `Quota click nel periodo scelto (${dati.periodo.etichetta.toLowerCase()}): Google ${google.click} click (${numeroCsv((google.click / totaleClick) * 100, 1)}%), Bing ${bing.click} click (${numeroCsv((bing.click / totaleClick) * 100, 1)}%). I conteggi non sono perfettamente confrontabili: i totali Bing includono più sezioni di Bing.`,
    ]);
  }
  righe.push(
    ...righeNota(dati, dati.googleRicerche.length === 0, dati.bingRicerche.length === 0, intestazioni.length)
  );
  return creaCsv(intestazioni, righe);
}

// --- Idee e crescita: un CSV per blocco, stessi numeri della pagina ---

function csvIdeeGenerico(
  dati: DatiRadar,
  intestazioni: string[],
  righe: Cella[][],
  notaVuoto: string
): string {
  const tutte = [...righe];
  if (tutte.length === 0) tutte.push(["# Nota", notaVuoto]);
  tutte.push(
    ...righeNota(
      dati,
      dati.googleRicerche.length === 0 && dati.googlePagine.length === 0,
      dati.bingRicerche.length === 0,
      intestazioni.length
    )
  );
  return creaCsv(intestazioni, tutte);
}

export function csvIdeeQuasiPrima(dati: DatiRadar): string {
  const intestazioni = ["Tipo", "Nome", "Click nel periodo scelto", "Impressioni nel periodo scelto", "CTR (%)", "Posizione media Google", "Azione suggerita"];
  const righe = analizzaIdee(dati).quasiPrimaPagina.map((o): Cella[] => [
    o.tipo, o.nome, o.click, o.impressioni, numeroCsv(o.ctrPerc), numeroCsv(o.posizione, 1), o.azione,
  ]);
  return csvIdeeGenerico(dati, intestazioni, righe, "Nessuna ricerca o pagina Google in posizione 4-20 sopra la soglia di impressioni del periodo scelto.");
}

export function csvIdeeCtr(dati: DatiRadar): string {
  const intestazioni = ["Tipo", "Nome", "Click nel periodo scelto", "Impressioni nel periodo scelto", "CTR (%)", "CTR medio sito (%)", "Posizione media Google", "Click mancanti stimati", "Azione suggerita"];
  const righe = analizzaIdee(dati).ctrBasso.map((c): Cella[] => [
    c.tipo, c.nome, c.click, c.impressioni, numeroCsv(c.ctrPerc), numeroCsv(c.ctrMedioSitoPerc), numeroCsv(c.posizione, 1), c.clickMancantiStimati, c.azione,
  ]);
  return csvIdeeGenerico(dati, intestazioni, righe, "Nessuna ricerca o pagina sopra la soglia di impressioni del periodo scelto, posizione entro 20 e CTR sotto il 70% della media del sito. I click mancanti sono una stima aritmetica, non una promessa.");
}

export function csvIdeeMovimenti(dati: DatiRadar): string {
  const intestazioni = ["Andamento", "Tipo", "Nome", "Click nel periodo scelto", "Click nel periodo precedente", "Differenza click", "Variazione (%)", "Azione suggerita"];
  const a = analizzaIdee(dati);
  const righe: Cella[][] = [
    ...a.calo.map((m): Cella[] => ["Calo", m.tipo, m.nome, m.adesso, m.prima, m.differenza, numeroCsv(m.variazionePerc, 1), m.azione]),
    ...a.crescita.map((m): Cella[] => ["Crescita", m.tipo, m.nome, m.adesso, m.prima, m.differenza, numeroCsv(m.variazionePerc, 1), m.azione]),
  ];
  return csvIdeeGenerico(dati, intestazioni, righe, "Nessun calo o crescita sopra la soglia di click del periodo scelto, contro il periodo precedente.");
}

export function csvIdeeTemi(dati: DatiRadar): string {
  const intestazioni = ["Tema", "Ricerche principali", "Google click", "Google impressioni", "Bing click", "Bing impressioni", "Click totali", "Impressioni totali", "Esempi di ricerche"];
  const righe = analizzaIdee(dati).temi.map((t): Cella[] => [
    t.tema, t.ricerche, t.googleClick, t.googleImpressioni, t.bingClick, t.bingImpressioni, t.clickTotali, t.impressioniTotali, t.esempi.join(" | "),
  ]);
  const csv = csvIdeeGenerico(dati, intestazioni, righe, "Nessun tema da mostrare: mancano le ricerche principali Google e Bing.");
  return csv;
}

export function csvIdeeArticoli(dati: DatiRadar): string {
  const intestazioni = ["Idea da valutare", "Motivo basato sui numeri", "Click nei dati letti", "Impressioni nei dati letti", "Posizione media Google", "Primo passo"];
  const righe = analizzaIdee(dati).ideeArticoli.map((i): Cella[] => [
    i.idea, i.motivo, i.click, i.impressioni, i.posizione !== null ? numeroCsv(i.posizione, 1) : "", i.primoPasso,
  ]);
  return csvIdeeGenerico(dati, intestazioni, righe, "Nessuna idea articolo dai dati letti: servono ricerche sopra la soglia di impressioni del periodo scelto e posizione debole, o forti su Bing e assenti tra le principali Google.");
}

export function csvIdeeDivari(dati: DatiRadar): string {
  const intestazioni = ["Ricerca", "Direzione", "Google click", "Google impressioni", "Bing click", "Bing impressioni", "Azione suggerita"];
  const righe = analizzaIdee(dati).divari.map((d): Cella[] => [
    d.ricerca,
    d.direzione,
    d.googleClick !== null ? d.googleClick : "assente tra le principali",
    d.googleImpressioni !== null ? d.googleImpressioni : "",
    d.bingClick !== null ? d.bingClick : "assente tra le principali",
    d.bingImpressioni !== null ? d.bingImpressioni : "",
    d.azione,
  ]);
  return csvIdeeGenerico(dati, intestazioni, righe, "Nessun divario importante tra Google e Bing tra le ricerche principali lette. Assente tra le principali non vuol dire zero certo.");
}

export function csvIdeeAzioni(dati: DatiRadar): string {
  const intestazioni = ["Priorità", "Azione della settimana", "Perché", "Numeri", "Primo passo concreto"];
  const righe = analizzaIdee(dati).azioniSettimana.map((a, i): Cella[] => [
    i + 1, a.titolo, a.perche, a.numeri, a.primoPasso,
  ]);
  return csvIdeeGenerico(dati, intestazioni, righe, "Nessuna azione prioritaria dai dati letti: controlla che Google e Bing rispondano in Impostazioni.");
}

// --- Scarica tutto: un unico file JSON con tutti i dati e gli avvisi ---

export function jsonTutto(dati: DatiRadar): string {
  const google = totaliPeriodo(dati.googleGiorni, dati.periodo);
  const bing = totaliPeriodo(dati.bingGiorni, dati.periodo);
  const contenuto = {
    applicazione: "Cosmo Radar",
    generatoIl: new Date().toISOString(),
    datiDiEsempio: dati.esempio,
    periodo: {
      codice: dati.periodo.codice,
      etichetta: dati.periodo.etichetta,
      giorni: dati.periodo.giorni,
      intervalloGoogle: dati.intervalloGoogle,
      intervalloBing: dati.intervalloBing,
      coperturaRicerchePagineBing: dati.bingCopertura,
      note: dati.notePeriodo,
      problemi: dati.periodo.problemi,
    },
    avvisi: dati.avvisi,
    collegamenti: dati.collegamenti.map((c) => ({
      nome: c.nome,
      collegato: c.collegato,
      dettaglio: c.dettaglio,
      errore: c.errore,
    })),
    panoramica: {
      googlePeriodoScelto: google.adesso,
      googlePeriodoPrecedente: google.prima,
      bingPeriodoScelto: bing.adesso,
      bingPeriodoPrecedente: bing.prima,
      googleGiorni: filtraGiorni(dati.googleGiorni, google.intervallo),
      bingGiorni: filtraGiorni(dati.bingGiorni, bing.intervallo),
    },
    ricerche: { google: dati.googleRicerche, bing: dati.bingRicerche },
    pagine: { google: dati.googlePagine, bing: dati.bingPagine },
    indicizzazione: { sitemapGoogle: dati.sitemap, scansioneBing: dati.scansioneBing },
    avvisiCaloCrescita: { pagineGoogle: avvisiPagine(dati), ricercheGoogle: avvisiRicerche(dati) },
    confrontoRicerche: confrontoRicerche(dati),
    ideeECrescita: analizzaIdee(dati),
  };
  return `${JSON.stringify(contenuto, null, 2)}\n`;
}
