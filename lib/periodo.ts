// Scelta del periodo di Cosmo Radar: un giorno, una settimana, un mese,
// 3 mesi o personalizzata con data inizio e fine.
//
// Regole oneste sui dati:
// - Google Search Console aggiorna con 2-3 giorni di ritardo: "un giorno"
//   vuol dire l'ultimo giorno disponibile con dati, non oggi. I periodi
//   pronti (7, 28, 90 giorni) finiscono all'ultimo giorno disponibile di
//   ciascun motore, come fa l'interfaccia di Search Console.
// - Bing: i totali giornalieri sono per giorno, ma ricerche e pagine
//   arrivano in righe settimanali. Per ricerche e pagine si prendono le
//   settimane che toccano il periodo scelto e si dichiara la copertura
//   vera, senza fingere un dettaglio giornaliero che Bing non dà.
// - Personalizzata: date sbagliate danno un messaggio in italiano e
//   intanto si mostrano gli ultimi 28 giorni, detto chiaro in pagina.

export type CodicePeriodo = "giorno" | "settimana" | "mese" | "3mesi" | "personalizzata";

export type Periodo = {
  codice: CodicePeriodo;
  // Etichetta completa per le pagine: "Ultimi 7 giorni"
  etichetta: string;
  // Etichetta breve per pulsanti e nomi file: "7 giorni" / "7-giorni"
  etichettaBreve: string;
  suffissoFile: string;
  // Lunghezza in giorni del periodo (per la personalizzata è calcolata)
  giorni: number;
  // Solo personalizzata valida: inizio e fine scelti, formato AAAA-MM-GG
  inizio: string | null;
  fine: string | null;
  // Date inserite nel modulo personalizzata, anche se sbagliate
  daInserita: string;
  aInserita: string;
  // Messaggi in italiano da mostrare: date sbagliate, fine nel futuro, ecc.
  problemi: string[];
};

export const PERIODI_PRONTI: Array<{
  codice: CodicePeriodo;
  etichetta: string;
  etichettaBreve: string;
  giorni: number;
}> = [
  { codice: "giorno", etichetta: "Ultimo giorno disponibile", etichettaBreve: "1 giorno", giorni: 1 },
  { codice: "settimana", etichetta: "Ultimi 7 giorni", etichettaBreve: "7 giorni", giorni: 7 },
  { codice: "mese", etichetta: "Ultimi 28 giorni (un mese)", etichettaBreve: "28 giorni", giorni: 28 },
  { codice: "3mesi", etichetta: "Ultimi 90 giorni (3 mesi)", etichettaBreve: "90 giorni", giorni: 90 },
];

const GIORNI_MASSIMI_PERSONALIZZATA = 365;

export function periodoPredefinito(): Periodo {
  return {
    codice: "mese",
    etichetta: "Ultimi 28 giorni (un mese)",
    etichettaBreve: "28 giorni",
    suffissoFile: "28-giorni",
    giorni: 28,
    inizio: null,
    fine: null,
    daInserita: "",
    aInserita: "",
    problemi: [],
  };
}

// --- Date, formato AAAA-MM-GG, senza sorprese di fuso orario ---

export function oggiItalia(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome" }).format(new Date());
}

function inData(iso: string): Date {
  return new Date(`${iso}T12:00:00Z`);
}

export function aggiungiGiorni(iso: string, giorni: number): string {
  const d = inData(iso);
  d.setUTCDate(d.getUTCDate() + giorni);
  return d.toISOString().slice(0, 10);
}

export function differenzaGiorni(da: string, a: string): number {
  return Math.round((inData(a).getTime() - inData(da).getTime()) / 86_400_000);
}

export function dataValida(iso: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const d = inData(iso);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === iso;
}

// "14 dic 2026"
export function dataIt(iso: string | null | undefined): string {
  if (!iso || !dataValida(iso)) return iso || "-";
  return new Intl.DateTimeFormat("it-IT", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(inData(iso));
}

// "lunedì 14 dicembre 2026"
export function dataItLunga(iso: string | null | undefined): string {
  if (!iso || !dataValida(iso)) return iso || "-";
  return new Intl.DateTimeFormat("it-IT", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(inData(iso));
}

// "dal 5 dic 2026 al 11 dic 2026", oppure il singolo giorno
export function intervalloIt(inizio: string | null, fine: string | null): string {
  if (!inizio || !fine) return "";
  if (inizio === fine) return dataItLunga(inizio);
  return `dal ${dataIt(inizio)} al ${dataIt(fine)}`;
}

// --- Lettura del periodo dall'indirizzo (?periodo=...&da=...&a=...) ---

type Parametri = Record<string, string | string[] | undefined> | URLSearchParams;

function leggiParametro(parametri: Parametri, nome: string): string {
  if (parametri instanceof URLSearchParams) return parametri.get(nome) || "";
  const valore = parametri[nome];
  return Array.isArray(valore) ? valore[0] || "" : valore || "";
}

export function leggiPeriodo(parametri: Parametri): Periodo {
  const codice = leggiParametro(parametri, "periodo");
  const pronto = PERIODI_PRONTI.find((p) => p.codice === codice);
  if (pronto) {
    return {
      codice: pronto.codice,
      etichetta: pronto.etichetta,
      etichettaBreve: pronto.etichettaBreve,
      suffissoFile: pronto.etichettaBreve.replace(" ", "-"),
      giorni: pronto.giorni,
      inizio: null,
      fine: null,
      daInserita: "",
      aInserita: "",
      problemi: [],
    };
  }
  if (codice !== "personalizzata") return periodoPredefinito();

  const da = leggiParametro(parametri, "da").trim();
  const a = leggiParametro(parametri, "a").trim();
  const problemi: string[] = [];
  const ripiego = (messaggio: string): Periodo => ({
    ...periodoPredefinito(),
    codice: "personalizzata",
    daInserita: da,
    aInserita: a,
    problemi: [messaggio],
  });

  if (!da || !a) {
    return ripiego(
      "Periodo personalizzato incompleto: scegli sia la data di inizio sia la data di fine. Intanto mostro gli ultimi 28 giorni."
    );
  }
  if (!dataValida(da) || !dataValida(a)) {
    return ripiego(
      "Una delle date inserite non è valida: controlla giorno, mese e anno. Intanto mostro gli ultimi 28 giorni."
    );
  }
  if (da > a) {
    return ripiego(
      `La data di inizio (${dataIt(da)}) è dopo la data di fine (${dataIt(a)}): scambiale o correggile. Intanto mostro gli ultimi 28 giorni.`
    );
  }
  const oggi = oggiItalia();
  let fine = a;
  if (fine > oggi) {
    fine = oggi;
    problemi.push(
      `La data di fine era nel futuro (${dataIt(a)}): l'ho portata a oggi, ${dataIt(oggi)}. Ricorda che Google aggiorna i dati con 2-3 giorni di ritardo.`
    );
  }
  if (da > fine) {
    return ripiego(
      "La data di inizio è nel futuro: i motori non hanno ancora dati per quei giorni. Intanto mostro gli ultimi 28 giorni."
    );
  }
  const giorni = differenzaGiorni(da, fine) + 1;
  if (giorni > GIORNI_MASSIMI_PERSONALIZZATA) {
    return ripiego(
      `Il periodo scelto è di ${giorni} giorni: il massimo è un anno (${GIORNI_MASSIMI_PERSONALIZZATA} giorni), perché Google conserva circa 16 mesi di dati. Intanto mostro gli ultimi 28 giorni.`
    );
  }
  return {
    codice: "personalizzata",
    etichetta: `Periodo personalizzato, ${giorni} ${giorni === 1 ? "giorno" : "giorni"}`,
    etichettaBreve: `${giorni} ${giorni === 1 ? "giorno" : "giorni"}`,
    suffissoFile: `${da}_${fine}`,
    giorni,
    inizio: da,
    fine,
    daInserita: da,
    aInserita: a,
    problemi,
  };
}

// Query string da propagare a link e download, così il periodo resta scelto
// cambiando pagina. Vuota per il periodo predefinito (28 giorni).
export function parametriPeriodo(periodo: Periodo): string {
  if (periodo.codice === "mese" && periodo.problemi.length === 0) return "";
  const params = new URLSearchParams({ periodo: periodo.codice });
  if (periodo.codice === "personalizzata") {
    if (periodo.daInserita) params.set("da", periodo.daInserita);
    if (periodo.aInserita) params.set("a", periodo.aInserita);
  }
  return `?${params.toString()}`;
}

export function periodoValido(periodo: Periodo): boolean {
  return periodo.codice !== "personalizzata" || (periodo.inizio !== null && periodo.fine !== null);
}

// --- Intervalli effettivi per un motore ---

export type Intervallo = { inizio: string; fine: string };

// Intervallo del periodo per un motore, ancorato al suo ultimo giorno con
// dati. Per la personalizzata valida valgono le date scelte.
export function intervalloMotore(periodo: Periodo, ultimoGiorno: string | null): Intervallo {
  if (periodoValido(periodo) && periodo.inizio && periodo.fine) {
    return { inizio: periodo.inizio, fine: periodo.fine };
  }
  const fine = ultimoGiorno && dataValida(ultimoGiorno) ? ultimoGiorno : oggiItalia();
  return { inizio: aggiungiGiorni(fine, -(periodo.giorni - 1)), fine };
}

// Periodo precedente della stessa lunghezza, per i confronti.
export function intervalloPrima(intervallo: Intervallo, giorni: number): Intervallo {
  const fine = aggiungiGiorni(intervallo.inizio, -1);
  return { inizio: aggiungiGiorni(fine, -(giorni - 1)), fine };
}

export function descrizioneConfronto(periodo: Periodo): string {
  if (periodo.giorni === 1) return "contro il giorno prima";
  return `contro i ${periodo.giorni} giorni prima`;
}

// --- Serie giornaliera filtrata e totali ---

export type GiornoSerie = { data: string; click: number; impressioni: number };

export function filtraGiorni<T extends GiornoSerie>(giorni: T[], intervallo: Intervallo): T[] {
  return giorni
    .filter((g) => g.data >= intervallo.inizio && g.data <= intervallo.fine)
    .sort((a, b) => a.data.localeCompare(b.data));
}

export function sommaGiorni(giorni: GiornoSerie[]): { click: number; impressioni: number } {
  return {
    click: giorni.reduce((t, g) => t + (g.click || 0), 0),
    impressioni: giorni.reduce((t, g) => t + (g.impressioni || 0), 0),
  };
}

export type TotaliPeriodo = {
  adesso: { click: number; impressioni: number };
  prima: { click: number; impressioni: number };
  intervallo: Intervallo;
  intervalloPrima: Intervallo;
  giorniAdesso: number; // giorni con dato dentro il periodo
  giorniPrima: number;
  ultimoGiorno: string | null; // ultimo giorno con dato nella serie letta
};

export function totaliPeriodo(giorni: GiornoSerie[], periodo: Periodo): TotaliPeriodo {
  const ordinati = [...giorni].filter((g) => g.data).sort((a, b) => a.data.localeCompare(b.data));
  const ultimoGiorno = ordinati.length ? ordinati[ordinati.length - 1].data : null;
  const intervallo = intervalloMotore(periodo, ultimoGiorno);
  const prima = intervalloPrima(intervallo, periodo.giorni);
  const adessoGiorni = filtraGiorni(ordinati, intervallo);
  const primaGiorni = filtraGiorni(ordinati, prima);
  return {
    adesso: sommaGiorni(adessoGiorni),
    prima: sommaGiorni(primaGiorni),
    intervallo,
    intervalloPrima: prima,
    giorniAdesso: adessoGiorni.length,
    giorniPrima: primaGiorni.length,
    ultimoGiorno,
  };
}

// --- Aggregazione per il grafico ---
// Un giorno: confronto con il giorno prima (gestito a parte nel grafico).
// Fino a un mese: un punto per giorno. 3 mesi: un punto per settimana.
// Personalizzata lunga: settimane, poi mesi se il periodo è molto lungo.

export type PuntoGrafico = {
  etichetta: string; // asse: "14 dic" oppure "settimana del 7 dic"
  dettaglio: string; // tooltip: intervallo completo
  inizio: string;
  fine: string;
  googleClick: number | null;
  googleImpressioni: number | null;
  bingClick: number | null;
  bingImpressioni: number | null;
};

export function giorniPerPunto(periodo: Periodo): number {
  if (periodo.giorni <= 31) return 1;
  if (periodo.giorni <= 210) return 7;
  return 30;
}

export function aggregaSerie(
  google: GiornoSerie[],
  bing: GiornoSerie[],
  periodo: Periodo
): { punti: PuntoGrafico[]; intervallo: Intervallo; perPunto: number } {
  // L'intervallo del grafico è quello del motore con il dato più recente,
  // così Google e Bing stanno sulla stessa scala di date.
  const ultimo = (giorni: GiornoSerie[]) =>
    giorni.length ? [...giorni].sort((a, b) => a.data.localeCompare(b.data))[giorni.length - 1].data : null;
  const ultimoGoogle = ultimo(google);
  const ultimoBing = ultimo(bing);
  const ultimoGenerale =
    ultimoGoogle && ultimoBing
      ? ultimoGoogle > ultimoBing
        ? ultimoGoogle
        : ultimoBing
      : ultimoGoogle || ultimoBing;
  const intervallo = intervalloMotore(periodo, ultimoGenerale);
  const perPunto = giorniPerPunto(periodo);

  const punti: PuntoGrafico[] = [];
  for (let inizio = intervallo.inizio; inizio <= intervallo.fine; inizio = aggiungiGiorni(inizio, perPunto)) {
    const finePunto = aggiungiGiorni(inizio, perPunto - 1);
    const fine = finePunto > intervallo.fine ? intervallo.fine : finePunto;
    const fetta = { inizio, fine };
    const g = filtraGiorni(google, fetta);
    const b = filtraGiorni(bing, fetta);
    const sommaG = sommaGiorni(g);
    const sommaB = sommaGiorni(b);
    punti.push({
      etichetta:
        perPunto === 1
          ? dataIt(inizio).replace(/ \d{4}$/, "")
          : perPunto === 7
            ? `sett. ${dataIt(inizio).replace(/ \d{4}$/, "")}`
            : dataIt(inizio).replace(/ \d{4}$/, ""),
      dettaglio:
        perPunto === 1
          ? dataItLunga(inizio)
          : perPunto === 7
            ? `Settimana ${intervalloIt(inizio, fine)}`
            : `Periodo ${intervalloIt(inizio, fine)}`,
      inizio,
      fine,
      googleClick: g.length ? sommaG.click : null,
      googleImpressioni: g.length ? sommaG.impressioni : null,
      bingClick: b.length ? sommaB.click : null,
      bingImpressioni: b.length ? sommaB.impressioni : null,
    });
  }
  return { punti, intervallo, perPunto };
}
