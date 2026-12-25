import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { getSiteUrl } from "@/lib/site-url";
import { brand } from "@/config/brand";
import { CookieConsent } from "@/components/cookie-consent";
import { ThemeColor } from "@/components/theme-color";
import { Wake } from "@/components/ui/wake";

/** Manrope é a única fonte da Aquilae (títulos e textos). Fica dentro do projeto: não depende do Google Fonts. */
const manrope = localFont({ src: "../fonts/manrope-latin-wght-normal.woff2", weight: "200 800", variable: "--font-sans", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Aquilae System — O site e o CRM do corretor de imóveis", template: "%s | Aquilae System" },
  description: "Crie seu site imobiliário profissional, cadastre imóveis e acompanhe seus clientes em um só lugar.",
  metadataBase: new URL(getSiteUrl()),
  icons: { icon: brand.icon, apple: "/brand/app-apple-180.png" },
  appleWebApp: { capable: true, title: "Aquilae", statusBarStyle: "default" },
  applicationName: "Aquilae System",
  openGraph: { siteName: brand.name, locale: "pt_BR", type: "website" },
};

export const viewport: Viewport = { themeColor: [{ media: "(prefers-color-scheme: light)", color: "#F3F6FA" }, { media: "(prefers-color-scheme: dark)", color: "#0B1017" }], width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={manrope.variable} suppressHydrationWarning>
      <head>
        {/* aplica o tema salvo antes de desenhar a página, para não piscar */}
        <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t;if(localStorage.getItem("fundo")==="parado")document.documentElement.dataset.fundo="parado"}catch(e){}` }} />
      </head>
      <body className="zone zone-auto">
        <a href="#conteudo" className="sr-only z-[70] rounded-full bg-gold px-5 py-3 font-semibold text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Pular para o conteúdo</a>
        {children}
        <CookieConsent />
        <ThemeColor />
        <Wake />
      </body>
    </html>
  );
}
