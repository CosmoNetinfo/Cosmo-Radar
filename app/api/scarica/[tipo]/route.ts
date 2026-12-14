import {
  csvAvvisi,
  csvConfronto,
  csvIndicizzazione,
  csvPagine,
  csvPanoramica,
  csvRicerche,
  jsonTutto,
} from "@/lib/csv";
import { leggiDati } from "@/lib/data";
import type { DatiRadar } from "@/lib/types";

// Scarica i dati per analizzarli fuori dall'app.
// I dati si rileggono lato server al momento del download (come le pagine),
// le chiavi non escono mai. La route è protetta dalla stessa password
// dell'app (middleware): senza password, niente download.
// Se un motore è in errore, il file contiene l'altro motore e una nota.

export const dynamic = "force-dynamic";

const FILE: Record<string, { nome: string; tipo: string; crea: (dati: DatiRadar) => string }> = {
  panoramica: { nome: "panoramica", tipo: "text/csv; charset=utf-8", crea: csvPanoramica },
  ricerche: { nome: "ricerche", tipo: "text/csv; charset=utf-8", crea: csvRicerche },
  pagine: { nome: "pagine", tipo: "text/csv; charset=utf-8", crea: csvPagine },
  indicizzazione: { nome: "indicizzazione", tipo: "text/csv; charset=utf-8", crea: csvIndicizzazione },
  avvisi: { nome: "avvisi", tipo: "text/csv; charset=utf-8", crea: csvAvvisi },
  confronto: { nome: "confronto", tipo: "text/csv; charset=utf-8", crea: csvConfronto },
  tutto: { nome: "tutto", tipo: "application/json; charset=utf-8", crea: jsonTutto },
};

function oggiItalia(): string {
  // Data di oggi in Italia, formato AAAA-MM-GG per il nome del file.
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome" }).format(new Date());
}

export async function GET(
  _richiesta: Request,
  { params }: { params: { tipo: string } }
): Promise<Response> {
  const file = FILE[params.tipo];
  if (!file) {
    return Response.json(
      {
        errore:
          "Tipo di download non riconosciuto. Tipi validi: panoramica, ricerche, pagine, indicizzazione, avvisi, confronto, tutto.",
      },
      { status: 404 }
    );
  }
  const dati = await leggiDati();
  const estensione = params.tipo === "tutto" ? "json" : "csv";
  const nomeFile = `cosmo-radar-${file.nome}-${oggiItalia()}.${estensione}`;
  return new Response(file.crea(dati), {
    headers: {
      "Content-Type": file.tipo,
      "Content-Disposition": `attachment; filename="${nomeFile}"`,
      "Cache-Control": "no-store",
    },
  });
}
