#!/usr/bin/env node
/**
 * Gera os cabeçalhos de segurança do site exportado (pasta out/).
 * Roda sozinho no fim de `npm run build`. Manualmente: node scripts/seguranca.mjs out
 *
 * Calcula o hash de cada script embutido nas páginas e monta uma Content
 * Security Policy que só deixa rodar o código do próprio site. Escreve os
 * mesmos cabeçalhos nos três formatos mais comuns de hospedagem:
 *   out/_headers     → Netlify e Cloudflare Pages
 *   out/vercel.json  → Vercel
 *   out/.htaccess    → Hostinger, Locaweb, KingHost e outras com Apache
 */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// Únicos serviços externos que o site usa (envio do formulário).
const FORMULARIO = ['https://api.web3forms.com', 'https://formsubmit.co'];

const raiz = process.argv[2] || 'out';
if (!existsSync(join(raiz, 'index.html'))) {
  console.error(`${raiz}/index.html não existe: rode o build antes.`);
  process.exit(1);
}

function* htmls(dir) {
  for (const nome of readdirSync(dir)) {
    const p = join(dir, nome);
    if (statSync(p).isDirectory()) yield* htmls(p);
    else if (nome.endsWith('.html')) yield p;
  }
}

const hashes = new Set();
const padrao = /<script([^>]*)>([\s\S]*?)<\/script>/gi;
for (const arq of htmls(raiz)) {
  for (const [, attrs, corpo] of readFileSync(arq, 'utf8').matchAll(padrao)) {
    if (!corpo || /src=/.test(attrs) || /application\/ld\+json/.test(attrs)) continue;
    hashes.add(`'sha256-${createHash('sha256').update(corpo, 'utf8').digest('base64')}'`);
  }
}

const csp = Object.entries({
  'default-src': ["'self'"],
  'script-src': ["'self'", ...[...hashes].sort()],
  'style-src': ["'self'", "'unsafe-inline'"],
  'img-src': ["'self'", 'data:', 'blob:'],
  'media-src': ["'self'", 'blob:'],
  'font-src': ["'self'"],
  'connect-src': ["'self'", ...FORMULARIO],
  'form-action': ["'self'", ...FORMULARIO],
  'worker-src': ["'self'", 'blob:'],
  'manifest-src': ["'self'"],
  'frame-src': ["'none'"],
  'object-src': ["'none'"],
  'base-uri': ["'self'"],
  'frame-ancestors': ["'none'"],
})
  .map(([k, v]) => `${k} ${v.join(' ')}`)
  .concat('upgrade-insecure-requests')
  .join('; ');

const cab = {
  'Content-Security-Policy': csp,
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'X-Permitted-Cross-Domain-Policies': 'none',
};
const cache = 'public, max-age=31536000, immutable';
const pastaEstatica = existsSync(join(raiz, 'nx')) ? 'nx' : '_next';

// Netlify / Cloudflare Pages
writeFileSync(
  join(raiz, '_headers'),
  ['/*', ...Object.entries(cab).map(([k, v]) => `  ${k}: ${v}`), '', `/${pastaEstatica}/static/*`, `  Cache-Control: ${cache}`, ''].join('\n'),
);

// Vercel
writeFileSync(
  join(raiz, 'vercel.json'),
  JSON.stringify(
    {
      trailingSlash: true,
      headers: [
        { source: '/(.*)', headers: Object.entries(cab).map(([key, value]) => ({ key, value })) },
        { source: `/${pastaEstatica}/static/(.*)`, headers: [{ key: 'Cache-Control', value: cache }] },
      ],
    },
    null,
    2,
  ) + '\n',
);

// Apache
writeFileSync(
  join(raiz, '.htaccess'),
  [
    '# Gerado por scripts/seguranca.mjs — não edite à mão.',
    'Options -Indexes',
    'ServerSignature Off',
    '',
    '# Sempre HTTPS',
    '<IfModule mod_rewrite.c>',
    '  RewriteEngine On',
    '  RewriteCond %{HTTPS} !=on',
    '  RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]',
    '</IfModule>',
    '',
    '<IfModule mod_headers.c>',
    ...Object.entries(cab).map(([k, v]) => `  Header always set ${k} "${v}"`),
    '  Header always unset X-Powered-By',
    '  <FilesMatch "\\.(js|css|woff2|webp)$">',
    `    Header set Cache-Control "${cache}"`,
    '  </FilesMatch>',
    '</IfModule>',
    '',
    '# Nunca servir arquivos ocultos, mapas de código ou backups',
    '<FilesMatch "(^\\.|\\.(map|bak|log|env|sql)$)">',
    '  Require all denied',
    '</FilesMatch>',
    '',
  ].join('\n'),
);

console.log(`segurança: ${hashes.size} scripts embutidos liberados por hash; cabeçalhos em _headers, vercel.json e .htaccess`);
