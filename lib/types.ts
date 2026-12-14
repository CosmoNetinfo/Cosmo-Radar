// Tipi condivisi di Cosmo Radar. Tutti i nomi sono in italiano semplice.

import type { Intervallo, Periodo } from "./periodo";

export type Giorno = {
  data: string; // AAAA-MM-GG
  click: number;
  impressioni: number;
  ctr?: number; // solo Google: click diviso impressioni
  posizione?: number; // solo Google: posizione media
};

export type RigaRicerca = {
  ricerca: string;
  click: number;
  impressioni: number;
  ctr?: number;
  posizione?: number;
  posizioneClick?: number; // Bing
  posizioneImpressioni?: number; // Bing
  settimana?: string; // Bing: settimana di riferimento
};

export type RigaPagina = {
  pagina: string;
  click: number;
  impressioni: number;
  ctr?: number;
  posizione?: number;
  posizioneClick?: number;
  posizioneImpressioni?: number;
  settimana?: string;
};

export type SitemapGoogle = {
  percorso: string;
  ultimaLettura: string | null;
  errori: number;
  avvisi: number;
  urlDichiarati: number | null;
};

export type ScansioneBing = {
  data: string;
  pagineScansionate: number;
  pagineIndice: number;
  errori: number;
  risposte2xx: number;
  risposte3xx: number;
  risposte4xx: number;
  risposte5xx: number;
  blocchiRobots: number;
};

export type StatoCollegamento = {
  nome: string;
  collegato: boolean;
  dettaglio: string;
  errore: string | null;
};

export type DatiRadar = {
  esempio: boolean; // true = dati di esempio, nessuna chiave configurata o lettura fallita
  avvisi: string[];
  // Periodo scelto (un giorno, 7, 28, 90 giorni o personalizzata) e
  // intervalli effettivi letti per ciascun motore.
  periodo: Periodo;
  intervalloGoogle: Intervallo | null;
  intervalloBing: Intervallo | null;
  // Copertura vera delle ricerche/pagine Bing (righe settimanali)
  bingCopertura: { da: string; a: string } | null;
  // Note oneste sul periodo: ritardo Google, copertura Bing, dati mancanti
  notePeriodo: string[];
  googleGiorni: Giorno[];
  bingGiorni: Giorno[];
  googleRicerche: RigaRicerca[];
  bingRicerche: RigaRicerca[];
  googlePagine: RigaPagina[];
  bingPagine: RigaPagina[];
  // Periodo precedente (28 giorni prima) per gli avvisi calo/crescita
  googlePaginePrima: RigaPagina[];
  googleRicerchePrima: RigaRicerca[];
  sitemap: SitemapGoogle[];
  scansioneBing: ScansioneBing[];
  collegamenti: StatoCollegamento[];
};
