import { createSign } from "node:crypto";
import type { Giorno, RigaPagina, RigaRicerca, SitemapGoogle } from "./types";

// Lettura Google Search Console tramite account di servizio, sola lettura.
// Chiavi solo lato server: GSC_SERVICE_ACCOUNT_JSON e GSC_SITE.
// Nessuna libreria esterna: il token si chiede firmando un JWT con la chiave privata.

const AMBITO = "https://www.googleapis.com/auth/webmasters.readonly";

type AccountServizio = { client_email: string; private_key: string };

function account(): AccountServizio | null {
  const raw = process.env.GSC_SERVICE_ACCOUNT_JSON;
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as AccountServizio;
    if (!parsed.client_email || !parsed.private_key) return null;
    return { ...parsed, private_key: parsed.private_key.replace(/\\n/g, "\n") };
  } catch {
    return null;
  }
}

export function googleConfigurato(): boolean {
  return Boolean(account() && process.env.GSC_SITE);
}

function base64url(input: string | Buffer): string {
  return Buffer.from(input).toString("base64url");
}

let tokenCache: { token: string; scade: number } | null = null;

async function tokenGoogle(): Promise<string> {
  if (tokenCache && tokenCache.scade > Date.now() + 60_000) return tokenCache.token;
  const acc = account();
  if (!acc) throw new Error("Account di servizio Google mancante");
  const ora = Math.floor(Date.now() / 1000);
  const intestazione = base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const corpo = base64url(
    JSON.stringify({
      iss: acc.client_email,
      scope: AMBITO,
      aud: "https://oauth2.googleapis.com/token",
      iat: ora,
      exp: ora + 3600,
    })
  );
  const firma = createSign("RSA-SHA256").update(`${intestazione}.${corpo}`).sign(acc.private_key);
  const jwt = `${intestazione}.${corpo}.${base64url(firma)}`;
  const risposta = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: jwt,
    }),
    cache: "no-store",
  });
  if (!risposta.ok) throw new Error(`Google ha rifiutato l'accesso (${risposta.status})`);
  const dati = (await risposta.json()) as { access_token: string; expires_in: number };
  tokenCache = { token: dati.access_token, scade: Date.now() + dati.expires_in * 1000 };
  return dati.access_token;
}

async function chiamaGoogle(percorso: string, opzioni?: RequestInit): Promise<unknown> {
  const token = await tokenGoogle();
  const risposta = await fetch(`https://www.googleapis.com/webmasters/v3${percorso}`, {
    ...opzioni,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(opzioni?.headers || {}),
    },
    cache: "no-store",
  });
  if (!risposta.ok) throw new Error(`Google Search Console ha risposto ${risposta.status}`);
  return risposta.json();
}

function sito(): string {
  return encodeURIComponent(process.env.GSC_SITE || "");
}

function dataGiorniFa(giorni: number): string {
  const d = new Date();
  d.setDate(d.getDate() - giorni);
  return d.toISOString().slice(0, 10);
}

export type IntervalloDate = { inizio: string; fine: string };

type RigaApi = {
  keys?: unknown[];
  clicks?: unknown;
  impressions?: unknown;
  ctr?: unknown;
  position?: unknown;
};

// Numero sicuro: campi mancanti o strani diventano 0, mai un crash in pagina.
function numero(valore: unknown): number {
  const n = typeof valore === "number" ? valore : Number(valore);
  return Number.isFinite(n) ? n : 0;
}

function chiave(r: RigaApi): string {
  const k = Array.isArray(r?.keys) ? r.keys[0] : "";
  return typeof k === "string" ? k : "";
}

async function analisi(
  dimensione: string,
  intervallo: IntervalloDate,
  limite = 100
): Promise<RigaApi[]> {
  const dati = (await chiamaGoogle(`/sites/${sito()}/searchAnalytics/query`, {
    method: "POST",
    body: JSON.stringify({
      startDate: intervallo.inizio,
      endDate: intervallo.fine,
      dimensions: [dimensione],
      rowLimit: limite,
    }),
  })) as { rows?: RigaApi[] };
  return Array.isArray(dati.rows) ? dati.rows : [];
}

// Serie giornaliera. Senza intervallo: ultimi 90 giorni (cron storico).
// Con intervallo: la finestra chiesta, anche lunga (periodo + confronto).
// Google conserva circa 16 mesi e aggiorna con 2-3 giorni di ritardo:
// gli ultimi giorni possono mancare, è normale e va detto in pagina.
export async function googleGiorni(intervallo?: IntervalloDate): Promise<Giorno[]> {
  const finestra = intervallo || { inizio: dataGiorniFa(90), fine: dataGiorniFa(0) };
  const righe = await analisi("date", finestra, 800);
  return righe
    .map((r) => ({
      data: chiave(r),
      click: numero(r?.clicks),
      impressioni: numero(r?.impressions),
      ctr: numero(r?.ctr),
      posizione: numero(r?.position),
    }))
    .filter((g) => g.data)
    .sort((a, b) => a.data.localeCompare(b.data));
}

export async function googleRicerche(intervallo: IntervalloDate): Promise<RigaRicerca[]> {
  const righe = await analisi("query", intervallo, 100);
  return righe
    .map((r) => ({
      ricerca: chiave(r),
      click: numero(r?.clicks),
      impressioni: numero(r?.impressions),
      ctr: numero(r?.ctr),
      posizione: numero(r?.position),
    }))
    .filter((r) => r.ricerca);
}

export async function googlePagine(intervallo: IntervalloDate): Promise<RigaPagina[]> {
  const righe = await analisi("page", intervallo, 100);
  return righe
    .map((r) => ({
      pagina: chiave(r),
      click: numero(r?.clicks),
      impressioni: numero(r?.impressions),
      ctr: numero(r?.ctr),
      posizione: numero(r?.position),
    }))
    .filter((r) => r.pagina);
}

export async function googleSitemap(): Promise<SitemapGoogle[]> {
  const dati = (await chiamaGoogle(`/sites/${sito()}/sitemaps`)) as {
    sitemap?: Array<{
      path: string;
      lastDownloaded?: string;
      errors?: string;
      warnings?: string;
      contents?: Array<{ submitted?: string }>;
    }>;
  };
  return (Array.isArray(dati.sitemap) ? dati.sitemap : [])
    .filter((s) => s && typeof s.path === "string" && s.path)
    .map((s) => ({
      percorso: s.path,
      ultimaLettura: typeof s.lastDownloaded === "string" ? s.lastDownloaded : null,
      errori: numero(s.errors),
      avvisi: numero(s.warnings),
      urlDichiarati: s.contents?.[0]?.submitted ? numero(s.contents[0].submitted) : null,
    }));
}
