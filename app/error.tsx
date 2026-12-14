"use client";

// Rete di sicurezza: se qualcosa va storto, l'utente vede un messaggio in
// italiano con un pulsante per riprovare, mai la pagina di errore inglese.
export default function Errore({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm">
      <h1 className="mb-2 text-2xl font-bold">Qualcosa è andato storto</h1>
      <p className="mb-4 text-slate-600">
        Cosmo Radar non è riuscito a leggere i dati in questo momento. Può essere un motore che
        non risponde o un collegamento da controllare nelle Impostazioni. I tuoi dati e le tue
        chiavi non sono stati toccati.
      </p>
      {error.digest ? (
        <p className="mb-4 text-sm text-slate-500">Codice errore: {error.digest}</p>
      ) : null}
      <button
        onClick={() => reset()}
        className="rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white hover:bg-blue-800"
      >
        Riprova
      </button>
    </div>
  );
}
