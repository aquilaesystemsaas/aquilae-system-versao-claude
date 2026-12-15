import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Hanken_Grotesk } from "next/font/google";
import "./globals.css";
import { getSiteUrl } from "@/lib/site-url";
import { brand } from "@/config/brand";

const display = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-display" });
const sans = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: { default: "Aquilae System — O site e o CRM do corretor de imóveis", template: "%s | Aquilae System" },
  description: "Crie seu site imobiliário profissional, cadastre imóveis e acompanhe seus clientes em um só lugar.",
  metadataBase: new URL(getSiteUrl()),
  icons: { icon: brand.icon, apple: brand.icon },
  openGraph: { siteName: brand.name, locale: "pt_BR", type: "website" },
};

export const viewport: Viewport = { themeColor: "#0C0D0E" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
