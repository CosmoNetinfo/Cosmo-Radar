import Link from "next/link";

// Pezzi di interfaccia condivisi: intestazioni, schede, numeri grandi,
// avvisi e pulsanti di download. Colori Cosmonet: blu Cosmo, cielo,
// notte. Tutto in italiano semplice, leggibile da telefono e computer.

export function IntestazionePagina({
  titolo,
  children,
}: {
  titolo: string;
  children: React.ReactNode;
}) {
  return (
    <header className="mb-5">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{titolo}</h1>
      <p className="mt-2 max-w-3xl leading-relaxed text-slate-600">{children}</p>
    </header>
  );
}

export function AvvisoEsempio({ messaggi }: { messaggi: string[] }) {
  if (messaggi.length === 0) return null;
  return (
    <div className="mb-5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm leading-relaxed text-amber-900 shadow-sm">
      {messaggi.map((m) => (
        <p key={m}>⚠️ {m}</p>
      ))}
    </div>
  );
}

// Note oneste sul periodo scelto: ritardo Google, copertura settimanale
// Bing, date personalizzate corrette. Azzurro, non allarme.
export function NotePeriodo({ note }: { note: string[] }) {
  if (note.length === 0) return null;
  return (
    <div className="mb-5 rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sm leading-relaxed text-sky-950">
      {note.map((n) => (
        <p key={n}>ℹ️ {n}</p>
      ))}
    </div>
  );
}

const ACCENTI = {
  cosmo: "bg-gradient-to-r from-cosmo-blu to-cosmo-cielo",
  google: "bg-[#1d4ed8]",
  bing: "bg-[#059669]",
  neutro: "bg-slate-300",
} as const;

export function Scheda({
  titolo,
  accento = "cosmo",
  children,
}: {
  titolo: string;
  accento?: keyof typeof ACCENTI;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_2px_14px_rgba(11,18,32,0.06)]">
      <div className={`h-1.5 ${ACCENTI[accento]}`} aria-hidden="true" />
      <div className="p-4 sm:p-5">
        <h2 className="mb-3 text-lg font-semibold text-slate-900">{titolo}</h2>
        {children}
      </div>
    </section>
  );
}

export function Numero({
  etichetta,
  valore,
  sotto,
  tono,
}: {
  etichetta: string;
  valore: string;
  sotto?: string;
  tono?: "positivo" | "negativo" | "neutro";
}) {
  const classiTono =
    tono === "positivo"
      ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
      : tono === "negativo"
        ? "bg-red-50 text-red-700 ring-red-200"
        : "bg-slate-100 text-slate-600 ring-slate-200";
  return (
    <div className="rounded-2xl bg-slate-50/80 p-3 ring-1 ring-slate-100">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{etichetta}</p>
      <p className="mt-1 break-words text-2xl font-bold tabular-nums text-slate-900 sm:text-3xl">{valore}</p>
      {sotto ? (
        <p className="mt-1.5">
          <span
            className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ${classiTono}`}
          >
            {sotto}
          </span>
        </p>
      ) : null}
    </div>
  );
}

// Tono della variazione per la pastiglia colorata sotto i numeri grandi.
export function tonoVariazione(adesso: number, prima: number): "positivo" | "negativo" | "neutro" {
  if (!prima || adesso === prima) return "neutro";
  return adesso > prima ? "positivo" : "negativo";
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
// Il file si genera lato server al momento del clic, con la stessa password
// e con il periodo scelto in pagina (parametri: "?periodo=settimana" ecc.).
export function PulsanteScarica({
  tipo,
  parametri = "",
  children,
}: {
  tipo: string;
  parametri?: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={`/api/scarica/${tipo}${parametri}`}
      download
      className="inline-flex min-h-11 items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-semibold text-cosmo-blu shadow-sm transition hover:border-blue-300 hover:bg-blue-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmo-cielo"
    >
      <span aria-hidden="true">⬇</span> {children}
    </a>
  );
}

export function RigaDownload({ children }: { children: React.ReactNode }) {
  return <div className="mb-5 flex flex-wrap items-center gap-2">{children}</div>;
}

// Tabelle leggibili anche da telefono: scorrono in orizzontale invece di
// schiacciare le colonne o far traboccare la pagina.
export function ContenitoreTabella({ children }: { children: React.ReactNode }) {
  return (
    <div className="max-w-full overflow-x-auto overscroll-x-contain rounded-xl ring-1 ring-slate-100">
      {children}
    </div>
  );
}

export function LinkPagina({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link href={href} className="font-semibold text-cosmo-blu underline-offset-2 hover:underline">
      {children}
    </Link>
  );
}
