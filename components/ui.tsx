import Link from "next/link";

const VOCI = [
  { href: "/", nome: "Panoramica" },
  { href: "/ricerche", nome: "Ricerche" },
  { href: "/pagine", nome: "Pagine" },
  { href: "/indicizzazione", nome: "Indicizzazione" },
  { href: "/avvisi", nome: "Avvisi" },
  { href: "/confronto", nome: "Confronto motori" },
  { href: "/idee", nome: "Idee e crescita" },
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

// Pulsante per scaricare i dati (CSV o JSON) e analizzarli fuori dall'app.
// Il file si genera lato server al momento del clic, con la stessa password.
export function PulsanteScarica({ tipo, children }: { tipo: string; children: React.ReactNode }) {
  return (
    <a
      href={`/api/scarica/${tipo}`}
      download
      className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
    >
      <span aria-hidden="true">⬇</span> {children}
    </a>
  );
}

export function RigaDownload({ children }: { children: React.ReactNode }) {
  return <div className="mb-5 flex flex-wrap items-center gap-2">{children}</div>;
}
