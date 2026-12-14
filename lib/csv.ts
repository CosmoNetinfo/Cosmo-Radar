import { avvisiPagine, avvisiRicerche } from "./avvisi";
import { totali } from "./data";
import type { DatiRadar, Giorno, RigaPagina, RigaRicerca } from "./types";

// Download dei dati per analizzarli fuori dall'app (Excel, fogli di calcolo).
// CSV pensati per Excel italiano: separatore punto e virgola, decimali con
// la virgola, intestazioni in italiano, date in formato AAAA-MM-GG, numeri
// puliti senza separatore delle migliaia e senza simbolo % (la colonna CTR
// dice già "(%)": 4,25 vuol dire 4,25%).
// Se un motore è assente o in errore, il file contiene i dati dell'altro
// motore e una riga finale "# Nota" che spiega l'assenza: mai un file vuoto
// senza spiegazione, mai chiavi nei file.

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

function righeNota(dati: DatiRadar, googleVuoto: boolean, bingVuoto: boolean, colonne: number): Cella[][] {
  const note: Cella[][] = [];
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
  const perData = new Map<string, { google?: Giorno; bing?: Giorno }>();
  for (const g of dati.googleGiorni) perData.set(g.data, { ...perData.get(g.data), google: g });
  for (const b of dati.bingGiorni) perData.set(b.data, { ...perData.get(b.data), bing: b });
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
    ...righeNota(dati, dati.googleGiorni.length === 0, dati.bingGiorni.length === 0, intestazioni.length)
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
    ...righeNota(dati, dati.sitemap.length === 0, dati.scansioneBing.length === 0, intestazioni.length),
  ];
  return creaCsv(intestazioni, righe);
}

// --- Avvisi: calo e crescita Google, 28 giorni contro 28 prima ---

export function csvAvvisi(dati: DatiRadar): string {
  const intestazioni = [
    "Tipo",
    "Nome",
    "Click ultimi 28 giorni",
    "Click 28 giorni prima",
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
    righe.push(["# Nota", "Nessun calo o crescita importante da segnalare (soglia: almeno 10 click di differenza)."]);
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
  const google = totali(dati.googleGiorni, 28).adesso;
  const bing = totali(dati.bingGiorni, 28).adesso;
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
      `Quota click ultimi 28 giorni: Google ${google.click} click (${numeroCsv((google.click / totaleClick) * 100, 1)}%), Bing ${bing.click} click (${numeroCsv((bing.click / totaleClick) * 100, 1)}%). I conteggi non sono perfettamente confrontabili: i totali Bing includono più sezioni di Bing.`,
    ]);
  }
  righe.push(
    ...righeNota(dati, dati.googleRicerche.length === 0, dati.bingRicerche.length === 0, intestazioni.length)
  );
  return creaCsv(intestazioni, righe);
}

// --- Scarica tutto: un unico file JSON con tutti i dati e gli avvisi ---

export function jsonTutto(dati: DatiRadar): string {
  const google = totali(dati.googleGiorni, 28);
  const bing = totali(dati.bingGiorni, 28);
  const contenuto = {
    applicazione: "Cosmo Radar",
    generatoIl: new Date().toISOString(),
    datiDiEsempio: dati.esempio,
    avvisi: dati.avvisi,
    collegamenti: dati.collegamenti.map((c) => ({
      nome: c.nome,
      collegato: c.collegato,
      dettaglio: c.dettaglio,
      errore: c.errore,
    })),
    panoramica: {
      googleUltimi28Giorni: google.adesso,
      google28GiorniPrima: google.prima,
      bingUltimi28Giorni: bing.adesso,
      bing28GiorniPrima: bing.prima,
      googleGiorni: dati.googleGiorni,
      bingGiorni: dati.bingGiorni,
    },
    ricerche: { google: dati.googleRicerche, bing: dati.bingRicerche },
    pagine: { google: dati.googlePagine, bing: dati.bingPagine },
    indicizzazione: { sitemapGoogle: dati.sitemap, scansioneBing: dati.scansioneBing },
    avvisiCaloCrescita: { pagineGoogle: avvisiPagine(dati), ricercheGoogle: avvisiRicerche(dati) },
    confrontoRicerche: confrontoRicerche(dati),
  };
  return `${JSON.stringify(contenuto, null, 2)}\n`;
}
