import type { DatiRadar, RigaPagina, RigaRicerca } from "./types";

// Calo e crescita: ultimi 28 giorni contro i 28 giorni prima (solo Google,
// Bing non dà il periodo precedente per pagine e ricerche).
// Usato sia dalla pagina Avvisi sia dal download CSV, così i numeri tornano.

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
  nome: (r: T) => string
): VariazioneRiga[] {
  const mappaPrima = new Map(prima.map((r) => [nome(r), r.click]));
  return adesso
    .map((r) => {
      const clickPrima = mappaPrima.get(nome(r)) || 0;
      return {
        nome: nome(r),
        adesso: r.click,
        prima: clickPrima,
        differenza: r.click - clickPrima,
        variazionePerc: clickPrima ? ((r.click - clickPrima) / clickPrima) * 100 : 0,
      };
    })
    .filter((v) => v.prima > 0 && Math.abs(v.differenza) >= 10)
    .sort((a, b) => a.variazionePerc - b.variazionePerc);
}

export function avvisiPagine(dati: DatiRadar): VariazioneRiga[] {
  return confronta<RigaPagina>(dati.googlePagine, dati.googlePaginePrima, (p) => p.pagina);
}

export function avvisiRicerche(dati: DatiRadar): VariazioneRiga[] {
  return confronta<RigaRicerca>(dati.googleRicerche, dati.googleRicerchePrima, (r) => r.ricerca);
}
