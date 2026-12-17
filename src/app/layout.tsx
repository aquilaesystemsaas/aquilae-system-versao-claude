import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import "./globals.css";
import { getSiteUrl } from "@/lib/site-url";
import { brand } from "@/config/brand";
import { CookieConsent } from "@/components/cookie-consent";

const display = Cormorant_Garamond({ subsets: ["latin"], weight: ["500", "600", "700"], style: ["normal", "italic"], variable: "--font-display" });
const sans = Jost({ subsets: ["latin"], weight: ["300", "400", "500", "600"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: { default: "Aquilae System — O site e o CRM do corretor de imóveis", template: "%s | Aquilae System" },
  description: "Crie seu site imobiliário profissional, cadastre imóveis e acompanhe seus clientes em um só lugar.",
  metadataBase: new URL(getSiteUrl()),
  icons: { icon: brand.icon, apple: "/brand/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "Aquilae", statusBarStyle: "black-translucent" },
  applicationName: "Aquilae System",
  openGraph: { siteName: brand.name, locale: "pt_BR", type: "website" },
};

export const viewport: Viewport = { themeColor: "#0A0A0B", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${sans.variable}`}>
      <body className="zone zone-dark">
        <a href="#conteudo" className="sr-only z-[70] rounded-full bg-gold px-5 py-3 font-semibold text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Pular para o conteúdo</a>
        {children}
        <CookieConsent />
      </body>
    </html>
  );
}
