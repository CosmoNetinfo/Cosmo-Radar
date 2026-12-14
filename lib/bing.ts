import type { Giorno, RigaPagina, RigaRicerca, ScansioneBing } from "./types";

// Lettura Bing Webmaster Tools tramite chiave API, sola lettura.
// Chiave solo lato server: BING_API_KEY e BING_SITE_URL.
// Attenzione: la chiave viaggia come parametro nell'indirizzo della richiesta,
// quindi gli indirizzi completi non vanno mai scritti nei log o negli errori.
//
// Difesa sui dati veri: Bing può restituire campi mancanti, nulli o come
// testo, e ricerche/pagine arrivano in righe settimanali duplicate (stessa
// ricerca o pagina ripetuta per ogni settimana). Qui normalizziamo tutto:
// numeri veri, testi veri, righe senza nome scartate, duplicati sommati.
// Così le pagine non esplodono mai per un campo strano di Bing.

export function bingConfigurato(): boolean {
  return Boolean(process.env.BING_API_KEY && process.env.BING_SITE_URL);
}

async function chiamaBing<T>(metodo: string): Promise<T[]> {
  const chiave = process.env.BING_API_KEY || "";
  const sito = process.env.BING_SITE_URL || "";
  const indirizzo =
    `https://ssl.bing.com/webmaster/api.svc/json/${metodo}` +
    `?apikey=${encodeURIComponent(chiave)}&siteUrl=${encodeURIComponent(sito)}`;
  const risposta = await fetch(indirizzo, { cache: "no-store" });
  if (!risposta.ok) throw new Error(`Bing Webmaster ha risposto ${risposta.status}`);
  const dati = (await risposta.json()) as { d?: unknown };
  return Array.isArray(dati.d) ? (dati.d as T[]) : [];
}

// Numero sicuro: null, testo o valori strani diventano 0.
function numero(valore: unknown): number {
  const n = typeof valore === "number" ? valore : Number(valore);
  return Number.isFinite(n) ? n : 0;
}

// Testo sicuro: null o altro diventano stringa vuota.
function testo(valore: unknown): string {
  return typeof valore === "string" ? valore.trim() : "";
}

// Bing restituisce le date come /Date(1234567890000)/
function dataBing(valore: unknown): string {
  if (typeof valore === "string") {
    const trovato = valore.match(/\/Date\((\d+)/);
    if (trovato) {
      const d = new Date(Number(trovato[1]));
      return Number.isNaN(d.getTime()) ? "" : d.toISOString().slice(0, 10);
    }
    return /^\d{4}-\d{2}-\d{2}/.test(valore) ? valore.slice(0, 10) : "";
  }
  return "";
}

type RigaTraffico = { Date?: unknown; Clicks?: unknown; Impressions?: unknown };

export async function bingGiorni(): Promise<Giorno[]> {
  const righe = await chiamaBing<RigaTraffico>("GetRankAndTrafficStats");
  return righe
    .map((r) => ({ data: dataBing(r?.Date), click: numero(r?.Clicks), impressioni: numero(r?.Impressions) }))
    .filter((g) => g.data)
    .sort((a, b) => a.data.localeCompare(b.data))
    .slice(-400);
}

type RigaQuery = {
  Query?: unknown;
  Clicks?: unknown;
  Impressions?: unknown;
  AvgClickPosition?: unknown;
  AvgImpressionPosition?: unknown;
  Date?: unknown;
};

// Somma le righe settimanali duplicate della stessa ricerca/pagina.
// Le posizioni medie si pesano: posizione click sui click, posizione
// impressioni sulle impressioni. Tiene la settimana più recente.
function aggrega<T extends { click: number; impressioni: number; posizioneClick?: number; posizioneImpressioni?: number; settimana?: string }>(
  righe: Array<{ nome: string; riga: T }>
): Array<{ nome: string; riga: T }> {
  const mappa = new Map<string, { nome: string; riga: T; pesoClick: number; pesoImpressioni: number }>();
  for (const { nome, riga } of righe) {
    const esistente = mappa.get(nome);
    if (!esistente) {
      mappa.set(nome, {
        nome,
        riga: { ...riga },
        pesoClick: (riga.posizioneClick || 0) * riga.click,
        pesoImpressioni: (riga.posizioneImpressioni || 0) * riga.impressioni,
      });
      continue;
    }
    esistente.pesoClick += (riga.posizioneClick || 0) * riga.click;
    esistente.pesoImpressioni += (riga.posizioneImpressioni || 0) * riga.impressioni;
    esistente.riga.click += riga.click;
    esistente.riga.impressioni += riga.impressioni;
    if (riga.settimana && (!esistente.riga.settimana || riga.settimana > esistente.riga.settimana)) {
      esistente.riga.settimana = riga.settimana;
    }
  }
  return [...mappa.values()]
    .map(({ nome, riga, pesoClick, pesoImpressioni }) => ({
      nome,
      riga: {
        ...riga,
        posizioneClick: riga.click > 0 ? pesoClick / riga.click : riga.posizioneClick,
        posizioneImpressioni:
          riga.impressioni > 0 ? pesoImpressioni / riga.impressioni : riga.posizioneImpressioni,
      },
    }))
    .sort((a, b) => b.riga.click - a.riga.click || b.riga.impressioni - a.riga.impressioni)
    .slice(0, 100);
}

// Ricerche e pagine Bing arrivano in righe settimanali: non esiste il
// dettaglio del singolo giorno. Con un intervallo si tengono le settimane
// che toccano il periodo scelto (settimana che inizia al massimo 6 giorni
// prima dell'inizio e non oltre la fine) e si restituisce la copertura
// vera, così pagina e CSV la dichiarano invece di fingere precisione.
export type RisultatoBing<T> = {
  righe: T[];
  copertura: { da: string; a: string } | null;
};

function filtraSettimane<T extends { settimana?: string }>(
  righe: T[],
  intervallo?: { inizio: string; fine: string }
): { righe: T[]; copertura: { da: string; a: string } | null } {
  const conData = righe.filter((r) => r.settimana);
  if (!intervallo) {
    const settimane = conData.map((r) => r.settimana as string).sort();
    return {
      righe,
      copertura: settimane.length
        ? { da: settimane[0], a: aggiungiGiorniBing(settimane[settimane.length - 1], 6) }
        : null,
    };
  }
  const inizioSettimanaMinimo = aggiungiGiorniBing(intervallo.inizio, -6);
  const tenute = righe.filter(
    (r) => !r.settimana || (r.settimana >= inizioSettimanaMinimo && r.settimana <= intervallo.fine)
  );
  const settimane = tenute
    .map((r) => r.settimana)
    .filter((s): s is string => Boolean(s))
    .sort();
  return {
    righe: tenute,
    copertura: settimane.length
      ? { da: settimane[0], a: aggiungiGiorniBing(settimane[settimane.length - 1], 6) }
      : null,
  };
}

function aggiungiGiorniBing(iso: string, giorni: number): string {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + giorni);
  return d.toISOString().slice(0, 10);
}

export async function bingRicerche(
  intervallo?: { inizio: string; fine: string }
): Promise<RisultatoBing<RigaRicerca>> {
  const righe = await chiamaBing<RigaQuery>("GetQueryStats");
  const pulite = righe
    .map((r) => ({
      ricerca: testo(r?.Query),
      click: numero(r?.Clicks),
      impressioni: numero(r?.Impressions),
      posizioneClick: numero(r?.AvgClickPosition) || undefined,
      posizioneImpressioni: numero(r?.AvgImpressionPosition) || undefined,
      settimana: dataBing(r?.Date) || undefined,
    }) as RigaRicerca)
    .filter((x) => x.ricerca);
  const { righe: filtrate, copertura } = filtraSettimane(pulite, intervallo);
  return {
    righe: aggrega(filtrate.map((riga) => ({ nome: riga.ricerca, riga }))).map((x) => x.riga),
    copertura,
  };
}

export async function bingPagine(
  intervallo?: { inizio: string; fine: string }
): Promise<RisultatoBing<RigaPagina>> {
  const righe = await chiamaBing<RigaQuery>("GetPageStats");
  const pulite = righe
    .map((r) => ({
      // Bing chiama "Query" anche l'indirizzo pagina in GetPageStats
      pagina: testo(r?.Query),
      click: numero(r?.Clicks),
      impressioni: numero(r?.Impressions),
      posizioneClick: numero(r?.AvgClickPosition) || undefined,
      posizioneImpressioni: numero(r?.AvgImpressionPosition) || undefined,
      settimana: dataBing(r?.Date) || undefined,
    }) as RigaPagina)
    .filter((x) => x.pagina);
  const { righe: filtrate, copertura } = filtraSettimane(pulite, intervallo);
  return {
    righe: aggrega(filtrate.map((riga) => ({ nome: riga.pagina, riga }))).map((x) => x.riga),
    copertura,
  };
}

type RigaScansione = {
  Date?: unknown;
  CrawledPages?: unknown;
  InIndex?: unknown;
  CrawlErrors?: unknown;
  Code2xx?: unknown;
  Code3xx?: unknown;
  Code4xx?: unknown;
  Code5xx?: unknown;
  BlockedByRobotsTxt?: unknown;
};

export async function bingScansione(): Promise<ScansioneBing[]> {
  const righe = await chiamaBing<RigaScansione>("GetCrawlStats");
  return righe
    .map((r) => ({
      data: dataBing(r?.Date),
      pagineScansionate: numero(r?.CrawledPages),
      pagineIndice: numero(r?.InIndex),
      errori: numero(r?.CrawlErrors),
      risposte2xx: numero(r?.Code2xx),
      risposte3xx: numero(r?.Code3xx),
      risposte4xx: numero(r?.Code4xx),
      risposte5xx: numero(r?.Code5xx),
      blocchiRobots: numero(r?.BlockedByRobotsTxt),
    }))
    .filter((s) => s.data)
    .sort((a, b) => b.data.localeCompare(a.data));
}
