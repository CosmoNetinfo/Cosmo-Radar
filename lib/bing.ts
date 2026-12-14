import type { Giorno, RigaPagina, RigaRicerca, ScansioneBing } from "./types";

// Lettura Bing Webmaster Tools tramite chiave API, sola lettura.
// Chiave solo lato server: BING_API_KEY e BING_SITE_URL.
// Attenzione: la chiave viaggia come parametro nell'indirizzo della richiesta,
// quindi gli indirizzi completi non vanno mai scritti nei log o negli errori.

export function bingConfigurato(): boolean {
  return Boolean(process.env.BING_API_KEY && process.env.BING_SITE_URL);
}

async function chiamaBing<T>(metodo: string): Promise<T> {
  const chiave = process.env.BING_API_KEY || "";
  const sito = process.env.BING_SITE_URL || "";
  const indirizzo =
    `https://ssl.bing.com/webmaster/api.svc/json/${metodo}` +
    `?apikey=${encodeURIComponent(chiave)}&siteUrl=${encodeURIComponent(sito)}`;
  const risposta = await fetch(indirizzo, { cache: "no-store" });
  if (!risposta.ok) throw new Error(`Bing Webmaster ha risposto ${risposta.status}`);
  const dati = (await risposta.json()) as { d?: T };
  return dati.d as T;
}

// Bing restituisce le date come /Date(1234567890000)/
function dataBing(valore: unknown): string {
  if (typeof valore === "string") {
    const trovato = valore.match(/\/Date\((\d+)\)\//);
    if (trovato) return new Date(Number(trovato[1])).toISOString().slice(0, 10);
    return valore.slice(0, 10);
  }
  return "";
}

type RigaTraffico = { Date: string; Clicks: number; Impressions: number };

export async function bingGiorni(): Promise<Giorno[]> {
  const righe = await chiamaBing<RigaTraffico[]>("GetRankAndTrafficStats");
  return (righe || [])
    .map((r) => ({ data: dataBing(r.Date), click: r.Clicks, impressioni: r.Impressions }))
    .filter((g) => g.data)
    .sort((a, b) => a.data.localeCompare(b.data))
    .slice(-90);
}

type RigaQuery = {
  Query: string;
  Clicks: number;
  Impressions: number;
  AvgClickPosition: number;
  AvgImpressionPosition: number;
  Date?: string;
};

export async function bingRicerche(): Promise<RigaRicerca[]> {
  const righe = await chiamaBing<RigaQuery[]>("GetQueryStats");
  return (righe || []).map((r) => ({
    ricerca: r.Query,
    click: r.Clicks,
    impressioni: r.Impressions,
    posizioneClick: r.AvgClickPosition,
    posizioneImpressioni: r.AvgImpressionPosition,
    settimana: r.Date ? dataBing(r.Date) : undefined,
  }));
}

type RigaPaginaBing = {
  Query: string; // Bing chiama "Query" anche l'indirizzo pagina in GetPageStats
  Clicks: number;
  Impressions: number;
  AvgClickPosition: number;
  AvgImpressionPosition: number;
  Date?: string;
};

export async function bingPagine(): Promise<RigaPagina[]> {
  const righe = await chiamaBing<RigaPaginaBing[]>("GetPageStats");
  return (righe || []).map((r) => ({
    pagina: r.Query,
    click: r.Clicks,
    impressioni: r.Impressions,
    posizioneClick: r.AvgClickPosition,
    posizioneImpressioni: r.AvgImpressionPosition,
    settimana: r.Date ? dataBing(r.Date) : undefined,
  }));
}

type RigaScansione = {
  Date: string;
  CrawledPages: number;
  InIndex: number;
  CrawlErrors: number;
  Code2xx: number;
  Code3xx: number;
  Code4xx: number;
  Code5xx: number;
  BlockedByRobotsTxt: number;
};

export async function bingScansione(): Promise<ScansioneBing[]> {
  const righe = await chiamaBing<RigaScansione[]>("GetCrawlStats");
  return (righe || [])
    .map((r) => ({
      data: dataBing(r.Date),
      pagineScansionate: r.CrawledPages,
      pagineIndice: r.InIndex,
      errori: r.CrawlErrors,
      risposte2xx: r.Code2xx,
      risposte3xx: r.Code3xx,
      risposte4xx: r.Code4xx,
      risposte5xx: r.Code5xx,
      blocchiRobots: r.BlockedByRobotsTxt,
    }))
    .filter((s) => s.data)
    .sort((a, b) => b.data.localeCompare(a.data));
}
