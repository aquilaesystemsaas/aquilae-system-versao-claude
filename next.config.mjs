const isDev = process.env.NODE_ENV !== "production";
const supabaseHost = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/^https?:\/\//, "").replace(/\/$/, "");

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://challenges.cloudflare.com${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: https://${supabaseHost || "*.supabase.co"}`,
  "font-src 'self' data:",
  `connect-src 'self' https://${supabaseHost || "*.supabase.co"} wss://${supabaseHost || "*.supabase.co"} https://viacep.com.br https://challenges.cloudflare.com${isDev ? " ws:" : ""}`,
  "frame-src https://www.youtube-nocookie.com https://www.openstreetmap.org https://challenges.cloudflare.com",
  "media-src 'self' blob: https://" + (supabaseHost || "*.supabase.co"),
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/cidade/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=31536000" }] },
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }, { key: "Service-Worker-Allowed", value: "/" }] },
    ];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" },
    ],
  },
  async redirects() {
    return [
      { source: "/entrar", destination: "/login", permanent: true },
      { source: "/criar-conta", destination: "/cadastro", permanent: true },
      { source: "/registrar", destination: "/cadastro", permanent: true },
      { source: "/painel", destination: "/app", permanent: true },
      { source: "/dashboard", destination: "/app", permanent: true },
      { source: "/precos", destination: "/planos", permanent: true },
      { source: "/funcionalidades", destination: "/#funcionalidades", permanent: true },
      { source: "/como-funciona", destination: "/#como-funciona", permanent: true },
    ];
  },
};
export default nextConfig;
