import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import { BarraLaterale } from "@/components/barra";

export const metadata: Metadata = {
  title: "Cosmo Radar",
  description: "Google Search Console e Bing Webmaster Tools in un unico spazio, in italiano.",
};

export const dynamic = "force-dynamic";

export default function LayoutRadice({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it">
      <body>
        <div className="flex flex-col md:flex-row">
          <Suspense
            fallback={
              <aside className="w-full shrink-0 bg-cosmo-notte p-5 text-white md:min-h-screen md:w-64">
                <p className="text-2xl font-bold">Cosmo Radar</p>
              </aside>
            }
          >
            <BarraLaterale />
          </Suspense>
          <main className="mx-auto w-full max-w-6xl p-4 sm:p-5 md:p-8">{children}</main>
        </div>
      </body>
    </html>
  );
}
