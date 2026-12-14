import type { DatiRadar, RigaPagina, RigaRicerca } from "./types";

// Calo e crescita: periodo scelto contro il periodo precedente della
// stessa lunghezza (solo Google, Bing non dà il periodo precedente per
// pagine e ricerche). La soglia di 10 click è tarata su 28 giorni e si
// adatta alla lunghezza del periodo: minimo 3 click per periodi corti.
// Usato da Avvisi, Idee e crescita e download CSV, così i numeri tornano.

export function sogliaMovimenti(giorniPeriodo: number): number {
  return Math.max(3, Math.round((10 * giorniPeriodo) / 28));
}

export type VariazioneRiga = {
  nome: string;
  adesso: number;
  prima: number;
  differenza: number;
  variazionePerc: number; // per esempio -25 vuol dire -25%
};

function confronta<T extends { click: number }>(
  adesso: T[],
  prima: T[],
  nome: (r: T) => string,
  soglia: number
): VariazioneRiga[] {
  const mappaPrima = new Map(prima.map((r) => [nome(r), r.click]));
  const mappaAdesso = new Map(adesso.map((r) => [nome(r), r.click]));
  // Unione dei nomi: anche una pagina o ricerca sparita dalle principali
  // (prima c'era, adesso zero) è un calo da segnalare.
  const nomi = new Set([...mappaAdesso.keys(), ...mappaPrima.keys()]);
  return [...nomi]
    .map((n) => {
      const clickAdesso = mappaAdesso.get(n) || 0;
      const clickPrima = mappaPrima.get(n) || 0;
      return {
        nome: n,
        adesso: clickAdesso,
        prima: clickPrima,
        differenza: clickAdesso - clickPrima,
        variazionePerc: clickPrima ? ((clickAdesso - clickPrima) / clickPrima) * 100 : 0,
      };
    })
    .filter((v) => v.prima > 0 && Math.abs(v.differenza) >= soglia)
    .sort((a, b) => a.variazionePerc - b.variazionePerc);
}

export function avvisiPagine(dati: DatiRadar): VariazioneRiga[] {
  return confronta<RigaPagina>(
    dati.googlePagine,
    dati.googlePaginePrima,
    (p) => p.pagina,
    sogliaMovimenti(dati.periodo.giorni)
  );
}

export function avvisiRicerche(dati: DatiRadar): VariazioneRiga[] {
  return confronta<RigaRicerca>(
    dati.googleRicerche,
    dati.googleRicerchePrima,
    (r) => r.ricerca,
    sogliaMovimenti(dati.periodo.giorni)
  );
}
