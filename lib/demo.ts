import { intervalloMotore, periodoPredefinito, type Periodo } from "./periodo";
import type { DatiRadar, Giorno } from "./types";

// Dati di esempio, usati quando mancano le chiavi o una lettura fallisce.
// Sono numeri finti e in schermata compare sempre l'avviso giallo
// "Dati di esempio": non vanno mai presentati come dati veri.

function giorniEsempio(baseClick: number, baseImpressioni: number, conCtr: boolean): Giorno[] {
  const giorni: Giorno[] = [];
  const oggi = new Date();
  // 200 giorni: bastano per 3 mesi più il periodo precedente di confronto
  for (let i = 199; i >= 0; i--) {
    const d = new Date(oggi);
    d.setDate(oggi.getDate() - i);
    const onda = 1 + Math.sin(i / 5) * 0.25;
    const click = Math.round(baseClick * onda);
    const impressioni = Math.round(baseImpressioni * onda);
    giorni.push({
      data: d.toISOString().slice(0, 10),
      click,
      impressioni,
      ...(conCtr
        ? { ctr: impressioni ? click / impressioni : 0, posizione: 12 + Math.sin(i / 7) * 2 }
        : {}),
    });
  }
  return giorni;
}

export function datiEsempio(avvisi: string[], periodo: Periodo = periodoPredefinito()): DatiRadar {
  const oggi = new Date().toISOString().slice(0, 10);
  const intervallo = intervalloMotore(periodo, oggi);
  return {
    esempio: true,
    avvisi,
    periodo,
    intervalloGoogle: intervallo,
    intervalloBing: intervallo,
    bingCopertura: null,
    notePeriodo: [
      "Dati di esempio: il grafico e i totali cambiano con il periodo scelto, le tabelle ricerche e pagine di esempio restano le stesse.",
    ],
    googleGiorni: giorniEsempio(120, 9000, true),
    bingGiorni: giorniEsempio(18, 1400, false),
    googleRicerche: [
      { ricerca: "esempio ricerca uno", click: 210, impressioni: 5200, ctr: 0.04, posizione: 6.2 },
      { ricerca: "esempio ricerca due", click: 150, impressioni: 6100, ctr: 0.025, posizione: 8.9 },
      { ricerca: "esempio ricerca tre", click: 90, impressioni: 900, ctr: 0.1, posizione: 3.1 },
      { ricerca: "esempio linux gratis guida", click: 45, impressioni: 4200, ctr: 0.011, posizione: 12.4 },
      { ricerca: "esempio windows errore aggiornamento", click: 30, impressioni: 2600, ctr: 0.012, posizione: 9.6 },
      { ricerca: "esempio come usare intelligenza artificiale gratis", click: 12, impressioni: 3100, ctr: 0.004, posizione: 15.8 },
      { ricerca: "esempio minecraft lento come risolvere", click: 20, impressioni: 800, ctr: 0.025, posizione: 7.2 },
    ],
    bingRicerche: [
      { ricerca: "esempio ricerca uno", click: 40, impressioni: 900, posizioneClick: 4.5, posizioneImpressioni: 6.0, settimana: "settimana di esempio" },
      { ricerca: "esempio ricerca bing", click: 25, impressioni: 700, posizioneClick: 5.1, posizioneImpressioni: 7.3, settimana: "settimana di esempio" },
      { ricerca: "esempio linux gratis guida", click: 18, impressioni: 900, posizioneClick: 6.1, posizioneImpressioni: 8.0, settimana: "settimana di esempio" },
      { ricerca: "esempio software gratis windows", click: 35, impressioni: 1500, posizioneClick: 4.0, posizioneImpressioni: 5.5, settimana: "settimana di esempio" },
    ],
    googlePagine: [
      { pagina: "https://www.cosmonet.info/esempio-articolo-uno/", click: 320, impressioni: 8000, ctr: 0.04, posizione: 7.4 },
      { pagina: "https://www.cosmonet.info/esempio-articolo-due/", click: 180, impressioni: 9500, ctr: 0.019, posizione: 11.2 },
      { pagina: "https://www.cosmonet.info/esempio-articolo-tre/", click: 60, impressioni: 800, ctr: 0.075, posizione: 4.0 },
    ],
    bingPagine: [
      { pagina: "https://www.cosmonet.info/esempio-articolo-uno/", click: 55, impressioni: 1100, posizioneClick: 4.2, posizioneImpressioni: 5.8, settimana: "settimana di esempio" },
      { pagina: "https://www.cosmonet.info/esempio-articolo-bing/", click: 30, impressioni: 650, posizioneClick: 6.0, posizioneImpressioni: 8.1, settimana: "settimana di esempio" },
    ],
    googlePaginePrima: [
      { pagina: "https://www.cosmonet.info/esempio-articolo-uno/", click: 260, impressioni: 7600, ctr: 0.034, posizione: 8.0 },
      { pagina: "https://www.cosmonet.info/esempio-articolo-due/", click: 300, impressioni: 9800, ctr: 0.031, posizione: 9.5 },
      { pagina: "https://www.cosmonet.info/esempio-articolo-tre/", click: 40, impressioni: 700, ctr: 0.057, posizione: 5.2 },
    ],
    googleRicerchePrima: [
      { ricerca: "esempio ricerca uno", click: 180, impressioni: 5000, ctr: 0.036, posizione: 6.8 },
      { ricerca: "esempio ricerca due", click: 240, impressioni: 6400, ctr: 0.038, posizione: 7.9 },
      { ricerca: "esempio ricerca tre", click: 70, impressioni: 850, ctr: 0.082, posizione: 3.6 },
      { ricerca: "esempio linux gratis guida", click: 25, impressioni: 3000, ctr: 0.008, posizione: 14.0 },
      { ricerca: "esempio windows errore aggiornamento", click: 65, impressioni: 2800, ctr: 0.023, posizione: 8.1 },
      { ricerca: "esempio ricerca sparita", click: 55, impressioni: 1200, ctr: 0.046, posizione: 6.0 },
    ],
    sitemap: [
      { percorso: "https://www.cosmonet.info/sitemap_index.xml (esempio)", ultimaLettura: null, errori: 0, avvisi: 0, urlDichiarati: null },
    ],
    scansioneBing: [
      { data: new Date().toISOString().slice(0, 10), pagineScansionate: 100, pagineIndice: 90, errori: 2, risposte2xx: 95, risposte3xx: 3, risposte4xx: 2, risposte5xx: 0, blocchiRobots: 1 },
    ],
    collegamenti: [],
  };
}
