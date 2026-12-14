import { datiEsempio } from "./demo";
import { googleConfigurato, googleGiorni, googlePagine, googleRicerche, googleSitemap } from "./google";
import { bingConfigurato, bingGiorni, bingPagine, bingRicerche, bingScansione } from "./bing";
import {
  aggiungiGiorni,
  dataIt,
  intervalloMotore,
  intervalloPrima,
  oggiItalia,
  periodoPredefinito,
  periodoValido,
  type Periodo,
} from "./periodo";
import { supabaseConfigurato } from "./supabase";
import type { DatiRadar, StatoCollegamento } from "./types";

// Legge Google e Bing lato server per il periodo scelto. Se mancano le
// chiavi, restituisce dati di esempio con avviso giallo. Se una lettura
// fallisce, l'altra continua a funzionare e l'errore viene detto in
// italiano semplice, senza chiavi.
//
// Periodi: i periodi pronti finiscono all'ultimo giorno disponibile di
// ciascun motore (Google aggiorna con 2-3 giorni di ritardo, quindi
// "un giorno" è l'ultimo giorno con dati, non oggi). Ricerche e pagine
// Google si leggono per l'intervallo esatto; Bing ricerche e pagine sono
// righe settimanali e si tengono le settimane che toccano il periodo,
// dichiarando la copertura vera nelle note.

function messaggioErrore(motore: string, errore: unknown): string {
  const dettaglio = errore instanceof Error ? errore.message : "errore sconosciuto";
  return `${motore} non ha risposto (${dettaglio}). Controlla le variabili su Vercel e riprova più tardi.`;
}

export async function leggiDati(periodo: Periodo = periodoPredefinito()): Promise<DatiRadar> {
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
    const dati = datiEsempio(
      ["Dati di esempio: nessuna chiave configurata. Imposta le variabili su Vercel per vedere i dati veri."],
      periodo
    );
    dati.collegamenti = collegamenti;
    return dati;
  }

  const avvisi: string[] = [];
  const notePeriodo: string[] = [];
  const base = datiEsempio([], periodo);
  const dati: DatiRadar = {
    ...base,
    esempio: false,
    avvisi,
    collegamenti,
    periodo,
    intervalloGoogle: null,
    intervalloBing: null,
    bingCopertura: null,
    notePeriodo,
  };
  const oggi = oggiItalia();

  if (googleConfigurato()) {
    // Finestra della serie giornaliera: periodo più periodo precedente di
    // confronto. Per i periodi pronti si leggono 220 giorni, così anche
    // 3 mesi contro 3 mesi prima hanno i dati nonostante il ritardo.
    const finestraGiorni =
      periodoValido(periodo) && periodo.inizio && periodo.fine
        ? { inizio: aggiungiGiorni(periodo.inizio, -periodo.giorni), fine: periodo.fine }
        : { inizio: aggiungiGiorni(oggi, -220), fine: oggi };
    const [giorniEsito, sitemapEsito] = await Promise.allSettled([
      googleGiorni(finestraGiorni),
      googleSitemap(),
    ]);
    dati.googleGiorni = giorniEsito.status === "fulfilled" ? giorniEsito.value : [];
    dati.sitemap = sitemapEsito.status === "fulfilled" ? sitemapEsito.value : [];

    const ultimoGoogle = dati.googleGiorni.length
      ? dati.googleGiorni[dati.googleGiorni.length - 1].data
      : null;
    const intervallo = intervalloMotore(periodo, ultimoGoogle);
    const prima = intervalloPrima(intervallo, periodo.giorni);
    dati.intervalloGoogle = intervallo;
    if (ultimoGoogle && periodoValido(periodo) && periodo.fine && periodo.fine > ultimoGoogle) {
      notePeriodo.push(
        `Google ha dati fino al ${dataIt(ultimoGoogle)} (aggiorna con 2-3 giorni di ritardo): il periodo scelto finisce il ${dataIt(periodo.fine)}, quindi gli ultimi giorni possono mancare o essere incompleti.`
      );
    }
    if (periodoValido(periodo) && periodo.inizio && periodo.inizio < aggiungiGiorni(oggi, -480)) {
      notePeriodo.push(
        "Google conserva circa 16 mesi di dati: per le date più vecchie potrebbe non esserci nulla da mostrare."
      );
    }

    // Ogni lettura è indipendente: se una fallisce (per esempio 403 finché
    // il service account non è autorizzato), le altre e Bing restano visibili.
    const esiti = await Promise.allSettled([
      googleRicerche(intervallo),
      googlePagine(intervallo),
      googleRicerche(prima),
      googlePagine(prima),
    ]);
    const [ricerche, pagine, ricerchePrima, paginePrima] = esiti;
    dati.googleRicerche = ricerche.status === "fulfilled" ? ricerche.value : [];
    dati.googlePagine = pagine.status === "fulfilled" ? pagine.value : [];
    dati.googleRicerchePrima = ricerchePrima.status === "fulfilled" ? ricerchePrima.value : [];
    dati.googlePaginePrima = paginePrima.status === "fulfilled" ? paginePrima.value : [];
    const fallita = [giorniEsito, sitemapEsito, ...esiti].find((e) => e.status === "rejected");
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
    const giorniEsito = await Promise.allSettled([bingGiorni()]);
    dati.bingGiorni = giorniEsito[0].status === "fulfilled" ? giorniEsito[0].value : [];
    const ultimoBing = dati.bingGiorni.length
      ? dati.bingGiorni[dati.bingGiorni.length - 1].data
      : null;
    const intervallo = intervalloMotore(periodo, ultimoBing);
    dati.intervalloBing = intervallo;
    if (ultimoBing && periodoValido(periodo) && periodo.fine && periodo.fine > ultimoBing) {
      notePeriodo.push(
        `Bing ha totali giornalieri fino al ${dataIt(ultimoBing)}: il periodo scelto finisce il ${dataIt(periodo.fine)}, quindi gli ultimi giorni possono mancare.`
      );
    }
    const esiti = await Promise.allSettled([
      bingRicerche(intervallo),
      bingPagine(intervallo),
      bingScansione(),
    ]);
    const [ricerche, pagine, scansione] = esiti;
    dati.bingRicerche = ricerche.status === "fulfilled" ? ricerche.value.righe : [];
    dati.bingPagine = pagine.status === "fulfilled" ? pagine.value.righe : [];
    dati.scansioneBing = scansione.status === "fulfilled" ? scansione.value : [];
    const coperturaRicerche = ricerche.status === "fulfilled" ? ricerche.value.copertura : null;
    const coperturaPagine = pagine.status === "fulfilled" ? pagine.value.copertura : null;
    const coperture = [coperturaRicerche, coperturaPagine].filter(
      (c): c is { da: string; a: string } => c !== null
    );
    if (coperture.length) {
      dati.bingCopertura = {
        da: coperture.map((c) => c.da).sort()[0],
        a: coperture.map((c) => c.a).sort()[coperture.length - 1],
      };
      notePeriodo.push(
        `Bing dà ricerche e pagine a settimane, non giorno per giorno: per il periodo scelto (${dataIt(intervallo.inizio)} – ${dataIt(intervallo.fine)}) le tabelle Bing coprono le settimane dal ${dataIt(dati.bingCopertura.da)} al ${dataIt(dati.bingCopertura.a)}. I totali giornalieri Bing in Panoramica sono invece per giorno.`
      );
    } else if (
      dati.bingRicerche.length === 0 &&
      dati.bingPagine.length === 0 &&
      ![...giorniEsito, ...esiti].some((e) => e.status === "rejected")
    ) {
      notePeriodo.push(
        "Bing non ha ricerche e pagine per le settimane del periodo scelto: le tabelle Bing restano vuote per questo, non per forza perché non ci sono visite."
      );
    }
    const fallita = [...giorniEsito, ...esiti].find((e) => e.status === "rejected");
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

// Totale semplice sugli ultimi N giorni della serie: resta per i punti
// che non dipendono dal periodo scelto. Le pagine usano totaliPeriodo
// di lib/periodo.ts, ancorato alle date vere.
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
