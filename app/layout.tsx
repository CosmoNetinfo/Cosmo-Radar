import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import "./globals.css";
import { BarraLaterale } from "@/components/barra";
import { RegistraServiceWorker } from "@/components/pwa";

export const metadata: Metadata = {
  title: "Cosmo Radar",
  description: "Google Search Console e Bing Webmaster Tools in un unico spazio, in italiano.",
  manifest: "/manifest.webmanifest",
  applicationName: "Cosmo Radar",
  appleWebApp: { capable: true, title: "Cosmo Radar", statusBarStyle: "black-translucent" },
  icons: {
    icon: [
      { url: "/icone/icona-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icone/icona-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icone/icona-192.png", sizes: "192x192", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0b1220",
};

export const dynamic = "force-dynamic";

export default function LayoutRadice({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it">
      <body>
        <div className="flex min-h-screen flex-col md:flex-row">
          <Suspense
            fallback={
              <aside className="w-full shrink-0 bg-cosmo-notte p-4 text-white md:min-h-screen md:w-64 md:p-5">
                <p className="text-xl font-bold md:text-2xl">Cosmo Radar</p>
              </aside>
            }
          >
            <BarraLaterale />
          </Suspense>
          <main className="mx-auto w-full min-w-0 max-w-6xl flex-1 p-4 pb-28 sm:p-5 md:p-8 md:pb-8">
            {children}
          </main>
        </div>
        <RegistraServiceWorker />
      </body>
    </html>
  );
}
