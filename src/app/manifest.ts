import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/app",
    name: "Aquilae System",
    short_name: "Aquilae",
    description: "Seu site, seus imóveis e seus clientes em um só lugar.",
    lang: "pt-BR",
    start_url: "/app?origem=app",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0B1017",
    theme_color: "#0B1017",
    categories: ["business", "productivity"],
    icons: [
      { src: "/brand/app-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/brand/app-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/brand/app-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Novo imóvel", short_name: "Novo imóvel", url: "/app/imoveis/novo", icons: [{ src: "/brand/app-192.png", sizes: "192x192" }] },
      { name: "Leads", short_name: "Leads", url: "/app/leads", icons: [{ src: "/brand/app-192.png", sizes: "192x192" }] },
    ],
  };
}
