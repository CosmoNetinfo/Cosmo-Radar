import { NextRequest, NextResponse } from "next/server";

// Protezione con password (HTTP Basic), come Cosmo Control.
// Conta solo la password APP_PASSWORD; il nome utente puo' essere qualsiasi.
// Il cron ha la sua protezione separata con CRON_SECRET, quindi passa.
export function middleware(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/api/cron/")) {
    return NextResponse.next();
  }
  const password = process.env.APP_PASSWORD;
  if (!password) {
    // Senza password configurata l'app si apre: va bene solo per prove locali.
    // In produzione imposta sempre APP_PASSWORD su Vercel.
    return NextResponse.next();
  }
  const header = request.headers.get("authorization") || "";
  const [scheme, encoded] = header.split(" ");
  if (scheme === "Basic" && encoded) {
    const decoded = atob(encoded);
    const given = decoded.slice(decoded.indexOf(":") + 1);
    if (given === password) return NextResponse.next();
  }
  return new NextResponse("Password richiesta", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Cosmo Radar"' },
  });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|sw.js|icone/).*)"],
};
