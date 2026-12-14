import { datiEsempio } from "./demo";
import { googleConfigurato, googleGiorni, googlePagine, googleRicerche, googleSitemap } from "./google";
import { bingConfigurato, bingGiorni, bingPagine, bingRicerche, bingScansione } from "./bing";
import { supabaseConfigurato } from "./supabase";
import type { DatiRadar, StatoCollegamento } from "./types";

// Legge Google e Bing lato server. Se mancano le chiavi, restituisce dati di
// esempio con avviso giallo. Se una lettura fallisce, l'altra continua a
// funzionare e l'errore viene detto in italiano semplice, senza chiavi.

function messaggioErrore(motore: string, errore: unknown): string {
  const dettaglio = errore instanceof Error ? errore.message : "errore sconosciuto";
  return `${motore} non ha risposto (${dettaglio}). Controlla le variabili su Vercel e riprova più tardi.`;
}

export async function leggiDati(): Promise<DatiRadar> {
  const collegamenti: StatoCollegamento[] = [
    {
      nome: "Google Search Console",
      collegato: googleConfigurato(),
      dettaglio: googleConfigurato()
        ? `Proprietà: ${process.env.GSC_SITE}`
        : "Chiavi mancanti: imposta GSC_SERVICE_ACCOUNT_JSON e GSC_SITE",
      errore: null,
    },
    {
      nome: "Bing Webmaster Tools",
      collegato: bingConfigurato(),
      dettaglio: bingConfigurato()
        ? `Sito: ${process.env.BING_SITE_URL}`
        : "Chiave mancante: imposta BING_API_KEY e BING_SITE_URL",
      errore: null,
    },
    {
      nome: "Storico Supabase",
      collegato: supabaseConfigurato(),
      dettaglio: supabaseConfigurato()
        ? "Storico giornaliero attivo"
        : "Facoltativo: senza SUPABASE_URL e SUPABASE_SECRET_KEY non si salva lo storico",
      errore: null,
    },
  ];

  if (!googleConfigurato() && !bingConfigurato()) {
    const dati = datiEsempio([
      "Dati di esempio: nessuna chiave configurata. Imposta le variabili su Vercel per vedere i dati veri.",
    ]);
    dati.collegamenti = collegamenti;
    return dati;
  }

  const avvisi: string[] = [];
  const base = datiEsempio([]);
  const dati: DatiRadar = { ...base, esempio: false, avvisi, collegamenti };

  if (googleConfigurato()) {
    // Ogni lettura è indipendente: se una fallisce (per esempio 403 finché
    // il service account non è autorizzato), le altre e Bing restano visibili.
    const esiti = await Promise.allSettled([
      googleGiorni(),
      googleRicerche(28, 0),
      googlePagine(28, 0),
      googleRicerche(56, 29),
      googlePagine(56, 29),
      googleSitemap(),
    ]);
    const [giorni, ricerche, pagine, ricerchePrima, paginePrima, sitemap] = esiti;
    dati.googleGiorni = giorni.status === "fulfilled" ? giorni.value : [];
    dati.googleRicerche = ricerche.status === "fulfilled" ? ricerche.value : [];
    dati.googlePagine = pagine.status === "fulfilled" ? pagine.value : [];
    dati.googleRicerchePrima = ricerchePrima.status === "fulfilled" ? ricerchePrima.value : [];
    dati.googlePaginePrima = paginePrima.status === "fulfilled" ? paginePrima.value : [];
    dati.sitemap = sitemap.status === "fulfilled" ? sitemap.value : [];
    const fallita = esiti.find((e) => e.status === "rejected");
    if (fallita && fallita.status === "rejected") {
      collegamenti[0].errore = messaggioErrore("Google", fallita.reason);
      avvisi.push(collegamenti[0].errore);
    }
  } else {
    avvisi.push("Google non collegato: vedi solo Bing.");
    dati.googleGiorni = [];
    dati.googleRicerche = [];
    dati.googlePagine = [];
    dati.googleRicerchePrima = [];
    dati.googlePaginePrima = [];
    dati.sitemap = [];
  }

  if (bingConfigurato()) {
    const esiti = await Promise.allSettled([
      bingGiorni(),
      bingRicerche(),
      bingPagine(),
      bingScansione(),
    ]);
    const [giorni, ricerche, pagine, scansione] = esiti;
    dati.bingGiorni = giorni.status === "fulfilled" ? giorni.value : [];
    dati.bingRicerche = ricerche.status === "fulfilled" ? ricerche.value : [];
    dati.bingPagine = pagine.status === "fulfilled" ? pagine.value : [];
    dati.scansioneBing = scansione.status === "fulfilled" ? scansione.value : [];
    const fallita = esiti.find((e) => e.status === "rejected");
    if (fallita && fallita.status === "rejected") {
      collegamenti[1].errore = messaggioErrore("Bing", fallita.reason);
      avvisi.push(collegamenti[1].errore);
    }
  } else {
    avvisi.push("Bing non collegato: vedi solo Google.");
    dati.bingGiorni = [];
    dati.bingRicerche = [];
    dati.bingPagine = [];
    dati.scansioneBing = [];
  }

  return dati;
}

export function totali(giorni: { click: number; impressioni: number }[], quanti: number) {
  const fetta = giorni.slice(-quanti);
  const prima = giorni.slice(-quanti * 2, -quanti);
  const somma = (lista: typeof fetta) => ({
    click: lista.reduce((t, g) => t + g.click, 0),
    impressioni: lista.reduce((t, g) => t + g.impressioni, 0),
  });
  return { adesso: somma(fetta), prima: somma(prima) };
}

export function variazione(adesso: number, prima: number): string {
  if (!prima) return "nuovo";
  const perc = ((adesso - prima) / prima) * 100;
  const segno = perc >= 0 ? "+" : "";
  return `${segno}${perc.toFixed(0)}%`;
}
