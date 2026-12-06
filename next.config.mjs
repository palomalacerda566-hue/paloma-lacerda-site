/** @type {import('next').NextConfig} */
// NEXT_PUBLIC_BASE_PATH:
//   ''            → site na raiz do domínio (Vercel, Netlify, domínio próprio)
//   '/repositorio'→ GitHub Pages em subpasta
//   '.'           → caminhos relativos (prévia hospedada; rode depois scripts/relativizar.py)
const base = process.env.NEXT_PUBLIC_BASE_PATH || '';
const relativo = base === '.';
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath: relativo ? '' : base,
  images: { unoptimized: true },
  reactStrictMode: true,
};
export default nextConfig;
