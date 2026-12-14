// Storico giornaliero su Supabase tramite API REST, solo lato server.
// Facoltativo: senza SUPABASE_URL e SUPABASE_SECRET_KEY l'app funziona lo stesso,
// semplicemente non salva lo storico.

export function supabaseConfigurato(): boolean {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SECRET_KEY);
}

export async function salvaRighe(tabella: string, righe: Record<string, unknown>[]): Promise<void> {
  if (!supabaseConfigurato() || righe.length === 0) return;
  const risposta = await fetch(`${process.env.SUPABASE_URL}/rest/v1/${tabella}`, {
    method: "POST",
    headers: {
      apikey: process.env.SUPABASE_SECRET_KEY || "",
      Authorization: `Bearer ${process.env.SUPABASE_SECRET_KEY || ""}`,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates",
    },
    body: JSON.stringify(righe),
    cache: "no-store",
  });
  if (!risposta.ok) throw new Error(`Supabase ha risposto ${risposta.status} salvando in ${tabella}`);
}
