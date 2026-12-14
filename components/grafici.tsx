"use client";

import { useMemo, useState } from "react";
import type { VariazioneRiga } from "@/lib/avvisi";
import {
  aggregaSerie,
  dataIt,
  dataItLunga,
  filtraGiorni,
  intervalloIt,
  totaliPeriodo,
  type Periodo,
  type PuntoGrafico,
} from "@/lib/periodo";
import type { Giorno } from "@/lib/types";

// Grafici di Cosmo Radar, disegnati in SVG senza librerie pesanti.
// Regole: assi con numeri leggibili, date in italiano, legenda chiara,
// valori al passaggio del mouse (o al tocco), scala sensata anche quando
// un motore è assente o a zero: in quel caso si vede l'altro motore e
// una nota lo dice, niente linee schiacciate o illeggibili.
//
// Periodi: un giorno si confronta con il giorno prima, a barre; una
// settimana e i periodi corti vanno a barre giorno per giorno; un mese
// va a linee giorno per giorno; 3 mesi e le personalizzate lunghe vanno
// a linee con un punto per settimana (o per mese se molto lunghe).

const COLORE_GOOGLE = "#1d4ed8";
const COLORE_GOOGLE_PRIMA = "#93c5fd";
const COLORE_BING = "#059669";
const COLORE_BING_PRIMA = "#6ee7b7";

function formatta(n: number): string {
  return (Number.isFinite(n) ? n : 0).toLocaleString("it-IT");
}

// Numero corto per l'asse: 850, 1,5 mila, 30 mila.
function compatto(n: number): string {
  if (n >= 10000) return `${Math.round(n / 1000)} mila`;
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(".", ",").replace(",0", "")} mila`;
  return String(Math.round(n));
}

// Massimo "bello" per la scala: 10, 20, 25, 50, 100, 200, 250, 500...
function massimoScala(valore: number): number {
  if (!Number.isFinite(valore) || valore <= 0) return 10;
  const potenza = Math.pow(10, Math.floor(Math.log10(valore)));
  for (const passo of [1, 2, 2.5, 5, 10]) {
    if (valore <= passo * potenza) return passo * potenza;
  }
  return 10 * potenza;
}

function LegendaMotori({
  googleAssente,
  bingAssente,
  extra,
}: {
  googleAssente: boolean;
  bingAssente: boolean;
  extra?: string;
}) {
  return (
    <div className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm">
      <span className="inline-flex items-center gap-2">
        <span className="inline-block h-2.5 w-6 rounded-full" style={{ background: COLORE_GOOGLE }} />
        <strong>Google</strong>
        {googleAssente ? <span className="text-slate-500">(nessun dato nel periodo)</span> : null}
      </span>
      <span className="inline-flex items-center gap-2">
        <span className="inline-block h-2.5 w-6 rounded-full" style={{ background: COLORE_BING }} />
        <strong>Bing</strong>
        {bingAssente ? <span className="text-slate-500">(nessun dato nel periodo)</span> : null}
      </span>
      {extra ? <span className="text-slate-500">{extra}</span> : null}
    </div>
  );
}

function NoteGrafico({
  googleAssente,
  bingAssente,
  googleZero,
  bingZero,
  testoBase,
}: {
  googleAssente: boolean;
  bingAssente: boolean;
  googleZero: boolean;
  bingZero: boolean;
  testoBase: string;
}) {
  return (
    <p className="mt-3 text-sm leading-relaxed text-slate-500">
      {testoBase}
      {googleAssente
        ? " Google è assente in questo periodo (vedi avviso qui sopra): il grafico mostra solo Bing, con la sua scala."
        : ""}
      {bingAssente
        ? " Bing è assente in questo periodo (vedi avviso qui sopra): il grafico mostra solo Google, con la sua scala."
        : ""}
      {googleZero ? " Google risulta a zero in tutti i giorni del periodo." : ""}
      {bingZero ? " Bing risulta a zero in tutti i giorni del periodo." : ""}
    </p>
  );
}

// --- Un giorno: confronto con il giorno prima, a barre ---

function GraficoUnGiorno({
  google,
  bing,
  periodo,
}: {
  google: Giorno[];
  bing: Giorno[];
  periodo: Periodo;
}) {
  const datiMotore = (giorni: Giorno[]) => {
    const totali = totaliPeriodo(giorni, periodo);
    const giorno = filtraGiorni(giorni, totali.intervallo)[0] || null;
    const prima = filtraGiorni(giorni, totali.intervalloPrima)[0] || null;
    return { totali, giorno, prima };
  };
  const g = datiMotore(google);
  const b = datiMotore(bing);
  const googleAssente = !g.giorno;
  const bingAssente = !b.giorno;

  if (googleAssente && bingAssente) {
    return (
      <p className="rounded-2xl bg-slate-50 p-4 text-slate-600">
        Nessun dato per l&apos;ultimo giorno disponibile: guarda l&apos;avviso qui sopra e le
        Impostazioni. Google aggiorna con 2-3 giorni di ritardo, quindi il giorno di oggi non è
        ancora nei dati.
      </p>
    );
  }

  const pannelli = [
    {
      titolo: "Click",
      valori: [
        { etichetta: "Google, ultimo giorno", valore: g.giorno?.click ?? null, colore: COLORE_GOOGLE },
        { etichetta: "Google, giorno prima", valore: g.prima?.click ?? null, colore: COLORE_GOOGLE_PRIMA },
        { etichetta: "Bing, ultimo giorno", valore: b.giorno?.click ?? null, colore: COLORE_BING },
        { etichetta: "Bing, giorno prima", valore: b.prima?.click ?? null, colore: COLORE_BING_PRIMA },
      ],
    },
    {
      titolo: "Impressioni",
      valori: [
        { etichetta: "Google, ultimo giorno", valore: g.giorno?.impressioni ?? null, colore: COLORE_GOOGLE },
        { etichetta: "Google, giorno prima", valore: g.prima?.impressioni ?? null, colore: COLORE_GOOGLE_PRIMA },
        { etichetta: "Bing, ultimo giorno", valore: b.giorno?.impressioni ?? null, colore: COLORE_BING },
        { etichetta: "Bing, giorno prima", valore: b.prima?.impressioni ?? null, colore: COLORE_BING_PRIMA },
      ],
    },
  ];

  return (
    <div>
      <LegendaMotori
        googleAssente={googleAssente}
        bingAssente={bingAssente}
        extra={
          `Google: ${g.giorno ? dataItLunga(g.giorno.data) : "nessun dato"}` +
          (g.prima ? `, prima ${dataIt(g.prima.data)}` : ", giorno prima non disponibile") +
          ` · Bing: ${b.giorno ? dataItLunga(b.giorno.data) : "nessun dato"}` +
          (b.prima ? `, prima ${dataIt(b.prima.data)}` : ", giorno prima non disponibile")
        }
      />
      <div className="grid gap-5 md:grid-cols-2">
        {pannelli.map((pannello) => {
          const massimo = massimoScala(Math.max(0, ...pannello.valori.map((v) => v.valore || 0)));
          return (
            <div key={pannello.titolo} className="rounded-2xl bg-slate-50/70 p-4 ring-1 ring-slate-100">
              <h3 className="mb-3 font-semibold text-slate-800">{pannello.titolo}</h3>
              <div className="flex h-44 items-end gap-3" role="img" aria-label={`${pannello.titolo}: confronto tra ultimo giorno disponibile e giorno prima`}>
                {pannello.valori.map((v) => (
                  <div key={v.etichetta} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                    <span className="text-sm font-bold tabular-nums text-slate-800">
                      {v.valore === null ? "—" : formatta(v.valore)}
                    </span>
                    <div
                      className="w-full max-w-16 rounded-t-xl transition-all"
                      style={{
                        height: `${v.valore === null ? 0 : Math.max(2, (v.valore / massimo) * 72)}%`,
                        background: v.valore === null ? "transparent" : v.colore,
                        border: v.valore === null ? "1px dashed #cbd5e1" : undefined,
                        minHeight: v.valore === null ? "12%" : undefined,
                      }}
                      title={`${v.etichetta}: ${v.valore === null ? "nessun dato" : formatta(v.valore)}`}
                    />
                    <span className="text-center text-[11px] leading-tight text-slate-500">
                      {v.etichetta.replace(", ", "\n")}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <NoteGrafico
        googleAssente={googleAssente}
        bingAssente={bingAssente}
        googleZero={Boolean(g.giorno && !g.giorno.click && !g.giorno.impressioni)}
        bingZero={Boolean(b.giorno && !b.giorno.click && !b.giorno.impressioni)}
        testoBase="Barre piene: ultimo giorno disponibile. Barre chiare: il giorno prima, per capire subito se è stata una giornata buona o fiacca. I giorni di Google e Bing possono non coincidere, perché ogni motore aggiorna con i suoi tempi."
      />
    </div>
  );
}

// --- Periodi da una settimana in su: barre (corti) o linee (lunghi) ---

// Spezza la linea dove manca il dato, così i buchi si vedono come buchi.
function segmenti(valori: Array<number | null>): Array<Array<{ i: number; v: number }>> {
  const risultato: Array<Array<{ i: number; v: number }>> = [];
  let corrente: Array<{ i: number; v: number }> = [];
  valori.forEach((v, i) => {
    if (v === null) {
      if (corrente.length) risultato.push(corrente);
      corrente = [];
    } else {
      corrente.push({ i, v });
    }
  });
  if (corrente.length) risultato.push(corrente);
  return risultato;
}

export function GraficoAndamento({
  google,
  bing,
  periodo,
}: {
  google: Giorno[];
  bing: Giorno[];
  periodo: Periodo;
}) {
  const { punti, intervallo, perPunto } = useMemo(
    () => aggregaSerie(google, bing, periodo),
    [google, bing, periodo]
  );
  const [attivo, setAttivo] = useState<number | null>(null);

  if (periodo.giorni === 1) {
    return <GraficoUnGiorno google={google} bing={bing} periodo={periodo} />;
  }

  const googleNelPeriodo = punti.some((p) => p.googleClick !== null);
  const bingNelPeriodo = punti.some((p) => p.bingClick !== null);
  if (!googleNelPeriodo && !bingNelPeriodo) {
    return (
      <p className="rounded-2xl bg-slate-50 p-4 text-slate-600">
        Nessun dato da disegnare nel periodo scelto ({intervalloIt(intervallo.inizio, intervallo.fine)}):
        guarda l&apos;avviso qui sopra e le Impostazioni. Se hai scelto date recenti, ricorda che
        Google aggiorna con 2-3 giorni di ritardo.
      </p>
    );
  }

  // Barre per i periodi corti (settimana), linee per mese e 3 mesi.
  const aBarre = punti.length <= 10;
  const larghezza = 760;
  const sinistra = 62;
  const destra = 18;
  const larghezzaGrafico = larghezza - sinistra - destra;
  const pannelli = [
    {
      titolo: perPunto === 1 ? "Click al giorno" : perPunto === 7 ? "Click a settimana" : "Click per periodo",
      alto: 30,
      altezza: 168,
      google: punti.map((p) => p.googleClick),
      bing: punti.map((p) => p.bingClick),
    },
    {
      titolo:
        perPunto === 1
          ? "Impressioni al giorno"
          : perPunto === 7
            ? "Impressioni a settimana"
            : "Impressioni per periodo",
      alto: 252,
      altezza: 138,
      google: punti.map((p) => p.googleImpressioni),
      bing: punti.map((p) => p.bingImpressioni),
    },
  ];
  const altezzaTotale = 252 + 138 + 36;

  const passoX = larghezzaGrafico / Math.max(1, punti.length);
  const xCentro = (i: number) =>
    aBarre ? sinistra + passoX * (i + 0.5) : punti.length === 1 ? sinistra + larghezzaGrafico / 2 : sinistra + (i / (punti.length - 1)) * larghezzaGrafico;

  const googleAssente = !googleNelPeriodo;
  const bingAssente = !bingNelPeriodo;
  const googleZero =
    googleNelPeriodo && punti.every((p) => !p.googleClick && !p.googleImpressioni);
  const bingZero = bingNelPeriodo && punti.every((p) => !p.bingClick && !p.bingImpressioni);

  function alPassaggio(evento: React.MouseEvent<SVGSVGElement> | React.TouchEvent<SVGSVGElement>) {
    const rettangolo = evento.currentTarget.getBoundingClientRect();
    const clientX = "touches" in evento ? evento.touches[0]?.clientX : evento.clientX;
    if (clientX === undefined || rettangolo.width === 0) return;
    const xSvg = ((clientX - rettangolo.left) / rettangolo.width) * larghezza;
    const indice = aBarre
      ? Math.floor((xSvg - sinistra) / passoX)
      : Math.round(((xSvg - sinistra) / larghezzaGrafico) * (punti.length - 1));
    setAttivo(Math.max(0, Math.min(punti.length - 1, indice)));
  }

  const passoEtichette = Math.max(1, Math.ceil(punti.length / 7));
  const puntoAttivo: PuntoGrafico | null = attivo !== null ? punti[attivo] : null;
  const percentualeAttivo = attivo !== null ? (xCentro(attivo) / larghezza) * 100 : 0;
  const larghezzaBarra = Math.min(26, (passoX / 2) * 0.78);

  return (
    <div>
      <LegendaMotori
        googleAssente={googleAssente}
        bingAssente={bingAssente}
        extra={`${intervalloIt(intervallo.inizio, intervallo.fine)} · passa il mouse o tocca il grafico per i valori`}
      />

      <div className="relative overflow-x-auto">
        <div className="relative min-w-[560px]">
          <svg
            viewBox={`0 0 ${larghezza} ${altezzaTotale}`}
            className="w-full touch-pan-y"
            role="img"
            aria-label={`Grafico di click e impressioni su Google e Bing, ${periodo.etichetta.toLowerCase()}`}
            onMouseMove={alPassaggio}
            onMouseLeave={() => setAttivo(null)}
            onTouchStart={alPassaggio}
            onTouchMove={alPassaggio}
          >
            {pannelli.map((pannello) => {
              const massimo = massimoScala(
                Math.max(0, ...pannello.google.map((v) => v || 0), ...pannello.bing.map((v) => v || 0))
              );
              const y = (v: number) =>
                pannello.alto + pannello.altezza - (v / massimo) * pannello.altezza;
              const fondo = pannello.alto + pannello.altezza;
              const serie = [
                { valori: pannello.google, colore: COLORE_GOOGLE, scostamento: -larghezzaBarra / 2 - 1 },
                { valori: pannello.bing, colore: COLORE_BING, scostamento: larghezzaBarra / 2 + 1 },
              ];
              return (
                <g key={pannello.titolo}>
                  <text x={sinistra} y={pannello.alto - 10} fontSize="13" fontWeight="600" fill="#334155">
                    {pannello.titolo}
                  </text>
                  {[0, 1, 2, 3, 4].map((passo) => {
                    const valore = (massimo / 4) * passo;
                    const yy = y(valore);
                    return (
                      <g key={passo}>
                        <line
                          x1={sinistra}
                          x2={larghezza - destra}
                          y1={yy}
                          y2={yy}
                          stroke={passo === 0 ? "#cbd5e1" : "#e5e9f2"}
                          strokeWidth="1"
                        />
                        <text x={sinistra - 8} y={yy + 4} fontSize="11" fill="#64748b" textAnchor="end">
                          {compatto(valore)}
                        </text>
                      </g>
                    );
                  })}

                  {aBarre
                    ? serie.map(({ valori, colore, scostamento }) =>
                        valori.map((v, i) =>
                          v === null ? null : (
                            <g key={`${colore}-${i}`}>
                              <rect
                                x={xCentro(i) + scostamento - larghezzaBarra / 2}
                                y={y(v)}
                                width={larghezzaBarra}
                                height={Math.max(1.5, fondo - y(v))}
                                rx="3"
                                fill={colore}
                                opacity={attivo === null || attivo === i ? 1 : 0.45}
                              />
                              {punti.length <= 8 ? (
                                <text
                                  x={xCentro(i) + scostamento}
                                  y={y(v) - 4}
                                  fontSize="10.5"
                                  fontWeight="600"
                                  fill="#475569"
                                  textAnchor="middle"
                                >
                                  {compatto(v)}
                                </text>
                              ) : null}
                            </g>
                          )
                        )
                      )
                    : serie.map(({ valori, colore }) =>
                        segmenti(valori).map((segmento, indiceSegmento) => {
                          const puntiLinea = segmento
                            .map((p) => `${xCentro(p.i).toFixed(1)},${y(p.v).toFixed(1)}`)
                            .join(" ");
                          const area =
                            segmento.length > 1
                              ? `M ${xCentro(segmento[0].i).toFixed(1)},${fondo} ` +
                                segmento
                                  .map((p) => `L ${xCentro(p.i).toFixed(1)},${y(p.v).toFixed(1)}`)
                                  .join(" ") +
                                ` L ${xCentro(segmento[segmento.length - 1].i).toFixed(1)},${fondo} Z`
                              : "";
                          return (
                            <g key={`${colore}-${indiceSegmento}`}>
                              {area ? <path d={area} fill={colore} opacity="0.08" /> : null}
                              {segmento.length > 1 ? (
                                <polyline
                                  fill="none"
                                  stroke={colore}
                                  strokeWidth="2.5"
                                  strokeLinejoin="round"
                                  strokeLinecap="round"
                                  points={puntiLinea}
                                />
                              ) : (
                                <circle cx={xCentro(segmento[0].i)} cy={y(segmento[0].v)} r="3.5" fill={colore} />
                              )}
                              {perPunto > 1
                                ? segmento.map((p) => (
                                    <circle
                                      key={p.i}
                                      cx={xCentro(p.i)}
                                      cy={y(p.v)}
                                      r="3"
                                      fill={colore}
                                      stroke="#fff"
                                      strokeWidth="1.5"
                                    />
                                  ))
                                : null}
                            </g>
                          );
                        })
                      )}

                  {attivo !== null && !aBarre
                    ? serie.map(({ valori, colore }) =>
                        valori[attivo] !== null ? (
                          <circle
                            key={`punto-${colore}`}
                            cx={xCentro(attivo)}
                            cy={y(valori[attivo] as number)}
                            r="4.5"
                            fill={colore}
                            stroke="#fff"
                            strokeWidth="2"
                          />
                        ) : null
                      )
                    : null}
                </g>
              );
            })}

            {attivo !== null ? (
              <line
                x1={xCentro(attivo)}
                x2={xCentro(attivo)}
                y1={pannelli[0].alto}
                y2={pannelli[1].alto + pannelli[1].altezza}
                stroke="#94a3b8"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
            ) : null}

            {punti.map((p, i) =>
              i % passoEtichette === 0 || i === punti.length - 1 ? (
                <text
                  key={`${p.inizio}-${i}`}
                  x={xCentro(i)}
                  y={altezzaTotale - 8}
                  fontSize="11"
                  fill="#64748b"
                  textAnchor={i === 0 && !aBarre ? "start" : i === punti.length - 1 && !aBarre ? "end" : "middle"}
                >
                  {p.etichetta}
                </text>
              ) : null
            )}
          </svg>

          {puntoAttivo ? (
            <div
              className="pointer-events-none absolute top-0 z-10 w-60 rounded-2xl border border-slate-200 bg-white/95 p-3 text-sm shadow-lg backdrop-blur"
              style={{
                left: `${percentualeAttivo}%`,
                transform:
                  percentualeAttivo < 20
                    ? "translateX(0)"
                    : percentualeAttivo > 80
                      ? "translateX(-100%)"
                      : "translateX(-50%)",
              }}
            >
              <p className="mb-1 font-semibold capitalize">{puntoAttivo.dettaglio}</p>
              <p>
                <span className="font-semibold" style={{ color: COLORE_GOOGLE }}>
                  Google:
                </span>{" "}
                {puntoAttivo.googleClick === null
                  ? "nessun dato"
                  : `${formatta(puntoAttivo.googleClick)} click · ${formatta(puntoAttivo.googleImpressioni || 0)} impressioni`}
              </p>
              <p>
                <span className="font-semibold" style={{ color: COLORE_BING }}>
                  Bing:
                </span>{" "}
                {puntoAttivo.bingClick === null
                  ? "nessun dato"
                  : `${formatta(puntoAttivo.bingClick)} click · ${formatta(puntoAttivo.bingImpressioni || 0)} impressioni`}
              </p>
            </div>
          ) : null}
        </div>
      </div>

      <NoteGrafico
        googleAssente={googleAssente}
        bingAssente={bingAssente}
        googleZero={googleZero}
        bingZero={bingZero}
        testoBase={
          perPunto === 1
            ? "Click e impressioni hanno scale separate, perché le impressioni sono molte di più dei click. Le due serie non si sommano: Google e Bing contano in modo diverso. I giorni senza dato restano vuoti, non zeri inventati."
            : `Ogni punto è una ${perPunto === 7 ? "settimana" : "fetta di circa un mese"}: click e impressioni hanno scale separate. Le due serie non si sommano: Google e Bing contano in modo diverso.`
        }
      />
    </div>
  );
}

// Barra della quota di click tra i due motori (pagina Confronto motori).
export function GraficoQuota({
  googleClick,
  bingClick,
  googleAssente,
  bingAssente,
}: {
  googleClick: number;
  bingClick: number;
  googleAssente: boolean;
  bingAssente: boolean;
}) {
  const totale = googleClick + bingClick;
  if (totale <= 0) {
    return <p className="text-slate-500">Nessun click da confrontare in questo periodo.</p>;
  }
  const quotaGoogle = (googleClick / totale) * 100;
  const quotaBing = 100 - quotaGoogle;
  const perc = (n: number) => `${n.toFixed(1).replace(".", ",")}%`;
  return (
    <div>
      <div
        className="flex h-11 w-full overflow-hidden rounded-2xl text-sm font-semibold text-white shadow-inner"
        role="img"
        aria-label={`Quota di click: Google ${perc(quotaGoogle)}, Bing ${perc(quotaBing)}`}
      >
        {quotaGoogle > 0 ? (
          <div
            className="flex items-center justify-center px-2"
            style={{ width: `${quotaGoogle}%`, background: `linear-gradient(90deg, ${COLORE_GOOGLE}, #2563eb)` }}
          >
            {quotaGoogle >= 14 ? `Google ${perc(quotaGoogle)}` : ""}
          </div>
        ) : null}
        {quotaBing > 0 ? (
          <div
            className="flex items-center justify-center px-2"
            style={{ width: `${quotaBing}%`, background: `linear-gradient(90deg, ${COLORE_BING}, #10b981)` }}
          >
            {quotaBing >= 14 ? `Bing ${perc(quotaBing)}` : ""}
          </div>
        ) : null}
      </div>
      <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
        <p>
          <span className="font-semibold" style={{ color: COLORE_GOOGLE }}>
            Google:
          </span>{" "}
          {formatta(googleClick)} click ({perc(quotaGoogle)})
          {googleAssente ? " — nessun dato Google in questo periodo" : ""}
        </p>
        <p>
          <span className="font-semibold" style={{ color: COLORE_BING }}>
            Bing:
          </span>{" "}
          {formatta(bingClick)} click ({perc(quotaBing)})
          {bingAssente ? " — nessun dato Bing in questo periodo" : ""}
        </p>
      </div>
      {googleAssente || bingAssente ? (
        <p className="mt-2 text-sm text-slate-500">
          Attenzione: un motore è assente, quindi la quota è calcolata solo sui click letti e non
          è un confronto vero tra Google e Bing.
        </p>
      ) : null}
    </div>
  );
}

// Barre calo/crescita (pagina Avvisi): rosso a sinistra, verde a destra.
export function GraficoVariazioni({
  righe,
  etichettaPeriodo = "periodo scelto",
}: {
  righe: VariazioneRiga[];
  etichettaPeriodo?: string;
}) {
  const scelte = [...righe]
    .sort((a, b) => Math.abs(b.variazionePerc) - Math.abs(a.variazionePerc))
    .slice(0, 8)
    .sort((a, b) => a.variazionePerc - b.variazionePerc);
  if (scelte.length === 0) {
    return <p className="text-slate-500">Niente di importante da segnalare.</p>;
  }
  const scala = Math.min(100, Math.max(25, ...scelte.map((r) => Math.abs(r.variazionePerc))));
  const perc = (n: number) => `${n >= 0 ? "+" : ""}${n.toFixed(0)}%`;
  return (
    <div>
      <div className="space-y-2">
        {scelte.map((r) => {
          const larghezza = Math.min(50, (Math.abs(r.variazionePerc) / scala) * 50);
          const calo = r.variazionePerc < 0;
          return (
            <div
              key={r.nome}
              className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_auto] items-center gap-3 text-sm"
            >
              <span className="truncate" title={r.nome}>
                {r.nome.replace(/^https?:\/\/[^/]+/, "") || r.nome}
              </span>
              <span className="relative block h-5 rounded-full bg-slate-100" aria-hidden="true">
                <span className="absolute left-1/2 top-0 h-full w-px bg-slate-300" />
                <span
                  className="absolute top-1 h-3 rounded-full"
                  style={{
                    background: calo ? "#dc2626" : "#059669",
                    width: `${larghezza}%`,
                    ...(calo ? { right: "50%" } : { left: "50%" }),
                  }}
                />
              </span>
              <span className={`font-semibold ${calo ? "text-red-600" : "text-emerald-600"}`}>
                {perc(r.variazionePerc)}
                <span className="ml-2 font-normal text-slate-500">
                  {formatta(r.prima)} → {formatta(r.adesso)} click
                </span>
              </span>
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-sm text-slate-500">
        Variazione dei click: {etichettaPeriodo} contro il periodo precedente della stessa
        lunghezza. Barre tagliate al 100% per restare leggibili; il numero accanto è quello vero.
      </p>
    </div>
  );
}
