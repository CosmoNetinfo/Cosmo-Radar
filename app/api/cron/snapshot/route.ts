import { NextRequest, NextResponse } from "next/server";
import { googleConfigurato, googleGiorni } from "@/lib/google";
import { bingConfigurato, bingGiorni } from "@/lib/bing";
import { salvaRighe, supabaseConfigurato } from "@/lib/supabase";

// Lettura programmata giornaliera (cron Vercel in vercel.json, ore 5:00 UTC).
// Protetta da CRON_SECRET: Vercel lo invia nell'intestazione Authorization.
// Salva lo storico su Supabase se configurato; senza Supabase non salva nulla
// e risponde comunque in modo chiaro. Non restituisce mai chiavi.

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const segreto = process.env.CRON_SECRET;
  if (segreto) {
    const intestazione = request.headers.get("authorization") || "";
    if (intestazione !== `Bearer ${segreto}`) {
      return NextResponse.json({ errore: "Non autorizzato" }, { status: 401 });
    }
  }

  const esiti: Record<string, string> = {};

  if (!supabaseConfigurato()) {
    return NextResponse.json({
      ok: true,
      messaggio: "Supabase non configurato: nessuno storico salvato, l'app funziona lo stesso.",
    });
  }

  if (googleConfigurato()) {
    try {
      const giorni = await googleGiorni();
      await salvaRighe(
        "google_giorni",
        giorni.map((g) => ({
          data: g.data,
          click: g.click,
          impressioni: g.impressioni,
          ctr: g.ctr ?? null,
          posizione: g.posizione ?? null,
        }))
      );
      esiti.google = `salvati ${giorni.length} giorni`;
    } catch (errore) {
      esiti.google = errore instanceof Error ? errore.message : "errore sconosciuto";
    }
  } else {
    esiti.google = "non collegato";
  }

  if (bingConfigurato()) {
    try {
      const giorni = await bingGiorni();
      await salvaRighe(
        "bing_giorni",
        giorni.map((g) => ({ data: g.data, click: g.click, impressioni: g.impressioni }))
      );
      esiti.bing = `salvati ${giorni.length} giorni`;
    } catch (errore) {
      esiti.bing = errore instanceof Error ? errore.message : "errore sconosciuto";
    }
  } else {
    esiti.bing = "non collegato";
  }

  return NextResponse.json({ ok: true, esiti });
}
