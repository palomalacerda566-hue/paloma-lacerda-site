import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { asset, site } from '@/config/site';
import '@/styles/globals.css';

// Fontes servidas pelo próprio site (sem chamadas ao Google): mais rápido e sem cookies de terceiros.
const archivo = localFont({
  src: [{ path: '../src/fonts/archivo-latin-standard-italic.woff2', weight: '100 900', style: 'italic' }],
  variable: '--f-titulo',
  display: 'swap',
  declarations: [{ prop: 'font-stretch', value: '62% 125%' }],
});
const cormorant = localFont({
  src: [
    { path: '../src/fonts/cormorant-garamond-latin-500-italic.woff2', weight: '500', style: 'italic' },
    { path: '../src/fonts/cormorant-garamond-latin-600-italic.woff2', weight: '600', style: 'italic' },
  ],
  variable: '--f-editorial',
  display: 'swap',
});
const manrope = localFont({
  src: [{ path: '../src/fonts/manrope-latin-wght-normal.woff2', weight: '200 800', style: 'normal' }],
  variable: '--f-texto',
  display: 'swap',
});

const titulo = 'Paloma Lacerda — Estratégia, Criatividade e Negócios';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: titulo,
  description: site.descricao,
  keywords: ['marketing', 'estratégia de marketing', 'neuromarketing', 'tráfego pago', 'conteúdo estratégico', 'landing page', 'treinamento comercial', 'campanhas presenciais'],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    title: titulo,
    description: site.descricao,
    siteName: site.nome,
    images: [{ url: asset('/images/og-identidade.jpg'), width: 1600, height: 903, alt: 'Identidade visual Paloma Lacerda' }],
  },
  twitter: { card: 'summary_large_image', title: titulo, description: site.descricao, images: [asset('/images/og-identidade.jpg')] },
  robots: { index: true, follow: true },
  referrer: 'strict-origin-when-cross-origin',
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = { themeColor: '#0A2842', width: 'device-width', initialScale: 1 };

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  name: site.nome,
  description: site.descricao,
  url: site.url,
  slogan: site.frase,
  areaServed: 'BR',
  ...(site.whatsapp ? { telephone: '+55 11 95217-5883' } : {}),
  ...(site.instagram ? { sameAs: [site.instagram] } : {}),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${archivo.variable} ${cormorant.variable} ${manrope.variable}`}>
      <head>
        <link rel="preload" as="image" href={asset('/videos/abertura-poster-inicio.jpg')} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body>
        <a href="#conteudo" className="pular">Pular para o conteúdo</a>
        {children}
      </body>
    </html>
  );
}
