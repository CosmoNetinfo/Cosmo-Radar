"use client";

import { useMemo, useState } from "react";
import type { VariazioneRiga } from "@/lib/avvisi";
import type { Giorno } from "@/lib/types";

// Grafici di Cosmo Radar, disegnati in SVG senza librerie pesanti.
// Regole: assi con numeri leggibili, date in italiano, legenda chiara,
// valori al passaggio del mouse (o al tocco), scala sensata anche quando
// un motore è assente o a zero: in quel caso si vede l'altro motore e
// una nota lo dice, niente linee schiacciate o illeggibili.

const COLORE_GOOGLE = "#1d4ed8";
const COLORE_BING = "#059669";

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

function dataBreve(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "short", timeZone: "UTC" }).format(d);
}

function dataLunga(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("it-IT", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(d);
}

type Punto = {
  data: string;
  googleClick: number | null;
  googleImpressioni: number | null;
  bingClick: number | null;
  bingImpressioni: number | null;
};

function unisci(google: Giorno[], bing: Giorno[]): Punto[] {
  const mappa = new Map<string, Punto>();
  const base = (data: string): Punto => ({
    data,
    googleClick: null,
    googleImpressioni: null,
    bingClick: null,
    bingImpressioni: null,
  });
  for (const g of google) {
    if (!g.data) continue;
    const p = mappa.get(g.data) || base(g.data);
    p.googleClick = g.click || 0;
    p.googleImpressioni = g.impressioni || 0;
    mappa.set(g.data, p);
  }
  for (const b of bing) {
    if (!b.data) continue;
    const p = mappa.get(b.data) || base(b.data);
    p.bingClick = b.click || 0;
    p.bingImpressioni = b.impressioni || 0;
    mappa.set(b.data, p);
  }
  return [...mappa.values()].sort((a, b) => a.data.localeCompare(b.data));
}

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

export function GraficoAndamento({ google, bing }: { google: Giorno[]; bing: Giorno[] }) {
  const punti = useMemo(() => unisci(google, bing), [google, bing]);
  const [attivo, setAttivo] = useState<number | null>(null);

  if (punti.length === 0) {
    return (
      <p className="text-slate-500">
        Nessun dato giornaliero da disegnare: guarda l&apos;avviso qui sopra e le Impostazioni.
      </p>
    );
  }

  const larghezza = 760;
  const sinistra = 62;
  const destra = 18;
  const larghezzaGrafico = larghezza - sinistra - destra;
  const pannelli = [
    {
      titolo: "Click al giorno",
      alto: 30,
      altezza: 168,
      google: punti.map((p) => p.googleClick),
      bing: punti.map((p) => p.bingClick),
    },
    {
      titolo: "Impressioni al giorno",
      alto: 252,
      altezza: 138,
      google: punti.map((p) => p.googleImpressioni),
      bing: punti.map((p) => p.bingImpressioni),
    },
  ];
  const altezzaTotale = 252 + 138 + 34;

  const x = (i: number) =>
    punti.length === 1
      ? sinistra + larghezzaGrafico / 2
      : sinistra + (i / (punti.length - 1)) * larghezzaGrafico;

  const googleAssente = google.length === 0;
  const bingAssente = bing.length === 0;
  const googleZero = !googleAssente && google.every((g) => !g.click && !g.impressioni);
  const bingZero = !bingAssente && bing.every((g) => !g.click && !g.impressioni);

  function alPassaggio(evento: React.MouseEvent<SVGSVGElement> | React.TouchEvent<SVGSVGElement>) {
    const rettangolo = evento.currentTarget.getBoundingClientRect();
    const clientX = "touches" in evento ? evento.touches[0]?.clientX : evento.clientX;
    if (clientX === undefined || rettangolo.width === 0) return;
    const xSvg = ((clientX - rettangolo.left) / rettangolo.width) * larghezza;
    const indice = Math.round(((xSvg - sinistra) / larghezzaGrafico) * (punti.length - 1));
    setAttivo(Math.max(0, Math.min(punti.length - 1, indice)));
  }

  const passoEtichette = Math.max(1, Math.ceil(punti.length / 6));
  const puntoAttivo = attivo !== null ? punti[attivo] : null;
  const percentualeAttivo = attivo !== null ? (x(attivo) / larghezza) * 100 : 0;

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
        <span className="inline-flex items-center gap-2">
          <span className="inline-block h-1 w-6 rounded" style={{ background: COLORE_GOOGLE }} />
          <strong>Google</strong>
          {googleAssente ? <span className="text-slate-500">(nessun dato)</span> : null}
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="inline-block h-1 w-6 rounded" style={{ background: COLORE_BING }} />
          <strong>Bing</strong>
          {bingAssente ? <span className="text-slate-500">(nessun dato)</span> : null}
        </span>
        <span className="text-slate-500">
          dal {dataBreve(punti[0].data)} al {dataBreve(punti[punti.length - 1].data)} · passa il
          mouse o tocca il grafico per i valori del giorno
        </span>
      </div>

      <div className="relative overflow-x-auto">
        <div className="relative min-w-[560px]">
          <svg
            viewBox={`0 0 ${larghezza} ${altezzaTotale}`}
            className="w-full touch-pan-y"
            role="img"
            aria-label="Grafico giornaliero di click e impressioni su Google e Bing"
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
              const serie = [
                { valori: pannello.google, colore: COLORE_GOOGLE },
                { valori: pannello.bing, colore: COLORE_BING },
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
                        <text
                          x={sinistra - 8}
                          y={yy + 4}
                          fontSize="11"
                          fill="#64748b"
                          textAnchor="end"
                        >
                          {compatto(valore)}
                        </text>
                      </g>
                    );
                  })}
                  {serie.map(({ valori, colore }) =>
                    segmenti(valori).map((segmento, indiceSegmento) => {
                      const puntiLinea = segmento
                        .map((p) => `${x(p.i).toFixed(1)},${y(p.v).toFixed(1)}`)
                        .join(" ");
                      const fondo = pannello.alto + pannello.altezza;
                      const area =
                        segmento.length > 1
                          ? `M ${x(segmento[0].i).toFixed(1)},${fondo} ` +
                            segmento.map((p) => `L ${x(p.i).toFixed(1)},${y(p.v).toFixed(1)}`).join(" ") +
                            ` L ${x(segmento[segmento.length - 1].i).toFixed(1)},${fondo} Z`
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
                            <circle cx={x(segmento[0].i)} cy={y(segmento[0].v)} r="3.5" fill={colore} />
                          )}
                        </g>
                      );
                    })
                  )}
                  {attivo !== null
                    ? serie.map(({ valori, colore }) =>
                        valori[attivo] !== null ? (
                          <circle
                            key={`punto-${colore}`}
                            cx={x(attivo)}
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
                x1={x(attivo)}
                x2={x(attivo)}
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
                  key={p.data}
                  x={x(i)}
                  y={altezzaTotale - 8}
                  fontSize="11"
                  fill="#64748b"
                  textAnchor={i === 0 ? "start" : i === punti.length - 1 ? "end" : "middle"}
                >
                  {dataBreve(p.data)}
                </text>
              ) : null
            )}
          </svg>

          {puntoAttivo ? (
            <div
              className="pointer-events-none absolute top-0 z-10 w-56 rounded-xl border border-slate-200 bg-white p-3 text-sm shadow-lg"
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
              <p className="mb-1 font-semibold capitalize">{dataLunga(puntoAttivo.data)}</p>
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

      <p className="mt-2 text-sm text-slate-500">
        Click e impressioni hanno scale separate, perché le impressioni sono molte di più dei
        click. Le due linee non si sommano: Google e Bing contano in modo diverso.
        {googleAssente
          ? " Google è assente in questo periodo (vedi avviso qui sopra): il grafico mostra solo Bing, con la sua scala."
          : ""}
        {bingAssente
          ? " Bing è assente in questo periodo (vedi avviso qui sopra): il grafico mostra solo Google, con la sua scala."
          : ""}
        {googleZero ? " Google risulta a zero in tutti i giorni mostrati." : ""}
        {bingZero ? " Bing risulta a zero in tutti i giorni mostrati." : ""}
      </p>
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
        className="flex h-10 w-full overflow-hidden rounded-xl text-sm font-semibold text-white"
        role="img"
        aria-label={`Quota di click: Google ${perc(quotaGoogle)}, Bing ${perc(quotaBing)}`}
      >
        {quotaGoogle > 0 ? (
          <div
            className="flex items-center justify-center px-2"
            style={{ width: `${quotaGoogle}%`, background: COLORE_GOOGLE }}
          >
            {quotaGoogle >= 14 ? `Google ${perc(quotaGoogle)}` : ""}
          </div>
        ) : null}
        {quotaBing > 0 ? (
          <div
            className="flex items-center justify-center px-2"
            style={{ width: `${quotaBing}%`, background: COLORE_BING }}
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
export function GraficoVariazioni({ righe }: { righe: VariazioneRiga[] }) {
  const scelte = [...righe]
    .sort((a, b) => Math.abs(b.variazionePerc) - Math.abs(a.variazionePerc))
    .slice(0, 8)
    .sort((a, b) => a.variazionePerc - b.variazionePerc);
  if (scelte.length === 0) {
    return <p className="text-slate-500">Niente di importante da segnalare.</p>;
  }
  const scala = Math.min(100, Math.max(25, ...scelte.map((r) => Math.abs(r.variazionePerc))));
  const perc = (n: number) =>
    `${n >= 0 ? "+" : ""}${n.toFixed(0)}%`;
  return (
    <div>
      <div className="space-y-2">
        {scelte.map((r) => {
          const larghezza = Math.min(50, (Math.abs(r.variazionePerc) / scala) * 50);
          const calo = r.variazionePerc < 0;
          return (
            <div key={r.nome} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_auto] items-center gap-3 text-sm">
              <span className="truncate" title={r.nome}>
                {r.nome.replace(/^https?:\/\/[^/]+/, "") || r.nome}
              </span>
              <span className="relative block h-5 rounded bg-slate-100" aria-hidden="true">
                <span className="absolute left-1/2 top-0 h-full w-px bg-slate-300" />
                <span
                  className="absolute top-1 h-3 rounded"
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
        Variazione dei click: ultimi 28 giorni contro i 28 giorni prima. Barre tagliate al 100%
        per restare leggibili; il numero accanto è quello vero.
      </p>
    </div>
  );
}
