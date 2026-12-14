import type { Metadata } from "next";
import "./globals.css";
import { BarraLaterale } from "@/components/ui";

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
          <BarraLaterale />
          <main className="mx-auto w-full max-w-6xl p-5 md:p-8">{children}</main>
        </div>
      </body>
    </html>
  );
}
