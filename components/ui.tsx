import Link from "next/link";
import type { Giorno } from "@/lib/types";

const VOCI = [
  { href: "/", nome: "Panoramica" },
  { href: "/ricerche", nome: "Ricerche" },
  { href: "/pagine", nome: "Pagine" },
  { href: "/indicizzazione", nome: "Indicizzazione" },
  { href: "/avvisi", nome: "Avvisi" },
  { href: "/confronto", nome: "Confronto motori" },
  { href: "/impostazioni", nome: "Impostazioni" },
];

export function BarraLaterale() {
  return (
    <aside className="w-full shrink-0 bg-cosmo-notte text-white md:min-h-screen md:w-60">
      <div className="p-5">
        <p className="text-2xl font-bold">🛸 Cosmo Radar</p>
        <p className="mt-1 text-sm text-slate-300">
          Google e Bing in un unico spazio, in italiano.
        </p>
      </div>
      <nav className="flex flex-wrap gap-1 px-3 pb-5 md:flex-col">
        {VOCI.map((v) => (
          <Link
            key={v.href}
            href={v.href}
            className="rounded-lg px-3 py-2 text-sm hover:bg-white/10"
          >
            {v.nome}
          </Link>
        ))}
      </nav>
    </aside>
  );
}

export function AvvisoEsempio({ messaggi }: { messaggi: string[] }) {
  if (messaggi.length === 0) return null;
  return (
    <div className="mb-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
      {messaggi.map((m) => (
        <p key={m}>⚠️ {m}</p>
      ))}
    </div>
  );
}

export function Scheda({ titolo, children }: { titolo: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm">
      <h2 className="mb-3 text-lg font-semibold">{titolo}</h2>
      {children}
    </section>
  );
}

export function Numero({ etichetta, valore, sotto }: { etichetta: string; valore: string; sotto?: string }) {
  return (
    <div>
      <p className="text-sm text-slate-500">{etichetta}</p>
      <p className="text-3xl font-bold">{valore}</p>
      {sotto ? <p className="text-sm text-slate-500">{sotto}</p> : null}
    </div>
  );
}

export function formatta(n: number | null | undefined): string {
  const v = typeof n === "number" && Number.isFinite(n) ? n : 0;
  return v.toLocaleString("it-IT");
}

// Decimale sicuro per CTR e posizioni: valori mancanti o strani danno "-".
export function decimale(n: number | null | undefined, suffisso = ""): string {
  if (typeof n !== "number" || !Number.isFinite(n)) return "-";
  return `${n.toFixed(1).replace(".", ",")}${suffisso}`;
}

// Grafico giornaliero semplice in SVG: due linee, Google e Bing.
export function GraficoGiornaliero({ google, bing }: { google: Giorno[]; bing: Giorno[] }) {
  const larghezza = 720;
  const altezza = 220;
  const massimo = Math.max(1, ...google.map((g) => g.click || 0), ...bing.map((g) => g.click || 0));
  const linea = (giorni: Giorno[]) => {
    if (giorni.length < 2) return "";
    return giorni
      .map((g, i) => {
        const x = (i / (giorni.length - 1)) * (larghezza - 20) + 10;
        const y = altezza - 20 - ((g.click || 0) / massimo) * (altezza - 40);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
  };
  return (
    <div>
      <svg viewBox={`0 0 ${larghezza} ${altezza}`} className="w-full" role="img" aria-label="Grafico click giornalieri Google e Bing">
        <polyline fill="none" stroke="#1d4ed8" strokeWidth="2.5" points={linea(google)} />
        <polyline fill="none" stroke="#059669" strokeWidth="2.5" points={linea(bing)} />
      </svg>
      <p className="text-sm text-slate-500">
        <span className="font-semibold text-blue-700">— Google</span>{" "}
        <span className="font-semibold text-emerald-600">— Bing</span> · click al giorno.
        Le due linee non si sommano: Google e Bing contano in modo diverso.
      </p>
    </div>
  );
}
