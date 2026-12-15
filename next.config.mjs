/** @type {import('next').NextConfig} */
const nextConfig = {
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
