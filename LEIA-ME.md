# Paloma Lacerda — experiência cinematográfica

Landing page em forma de filme: um **palco fixo** atrás da página e uma única linha do tempo, presa à rolagem, que conduz as 8 cenas.

Tecnologia: Next.js 15 (exportação estática), TypeScript, GSAP + ScrollTrigger, Three.js (só o notebook, carregado sob demanda).

## Rodar e publicar

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # gera a pasta out/ (site estático)
```

- **Vercel / Netlify / domínio próprio:** publique a pasta `out/`.
- **GitHub Pages em subpasta** (ex.: `usuario.github.io/paloma`):
  `NEXT_PUBLIC_BASE_PATH=/paloma npm run build`
- **Hospedagem em pasta qualquer:** `NEXT_PUBLIC_BASE_PATH=. npm run build && python3 scripts/relativizar.py out`

## O que preencher antes de publicar

Arquivo `src/config/site.ts`:

| Campo | Para quê |
|---|---|
| `whatsapp` | número só com dígitos, com 55 + DDD (botão flutuante e link do contato) |
| `emailFormulario` | e-mail que recebe o formulário (FormSubmit). No 1º envio chega um e-mail de ativação: clique em "Activate". |
| `web3formsChave` | alternativa ao FormSubmit (opcional) |
| `instagram` | link do perfil |
| `controlador`, `emailPrivacidade` | dados da política de privacidade (LGPD) |
| `url` | domínio definitivo (SEO) |

## Onde fica cada coisa

```
src/
  experience/Experiencia.tsx   ← o palco e TODA a coreografia (cena por cena, comentada)
  experience/FrameSequence.ts  ← desenha os quadros do filme 3D conforme a rolagem
  experience/Laptop3D.ts       ← notebook 3D (abre, acende, mostra serviços, mergulho na tela)
  chapters/Capitulos.tsx       ← textos das cenas 1–5 e 8, lista de serviços e método
  chapters/Portfolio.tsx       ← portfólio cinematográfico (16:9, assistir com som)
  sections/Contato.tsx         ← formulário (anti-spam + aceite LGPD)
  config/midia.ts              ← quais quadros do filme cada cena usa
  config/projetos.ts           ← lista do portfólio (adicione trabalhos reais aqui)
public/
  quadros/filme/               ← 192 quadros do filme 3D (WebP)
  quadros/estatua/             ← 6 quadros da estátua sem fundo + óculos recortados
  videos/                      ← vídeos do portfólio (sem som e com som)
```

## Adicionar um projeto ao portfólio

1. Coloque `meu-projeto.mp4` (sem som), `meu-projeto.webm`, `meu-projeto-som.mp4` e `meu-projeto-poster.jpg` em `public/videos/`.
2. Acrescente um item em `src/config/projetos.ts`. A rolagem do portfólio se ajusta sozinha.

## Trocar trechos por renderizações melhores

O filme 3D atual está em 640×360. Exporte em **1080p** no Google Flow e regenere os quadros:

```bash
ffmpeg -i filme-1080p.mp4 -vf "scale=1600:-2" -c:v libwebp -quality 72 -start_number 0 public/quadros/filme/f%03d.webp
```

Se o número de quadros mudar, ajuste `total` e os intervalos em `src/config/midia.ts`.

Os originais enviados estão preservados, sem alteração, na pasta `originais/` do projeto (com SHA256SUMS).

## Segurança e proteção de dados (LGPD)

### O que já vem pronto
- **Sem rastreamento**: nenhum cookie, analytics, pixel, fonte do Google ou script de terceiros. Tudo é servido pelo próprio domínio.
- **Cabeçalhos de segurança** gerados a cada `npm run build` (`scripts/seguranca.mjs`), em três formatos: `out/_headers` (Netlify, Cloudflare Pages), `out/vercel.json` (Vercel) e `out/.htaccess` (Hostinger, Locaweb e outras com Apache).
  - Content-Security-Policy: só roda código do próprio site. Os scripts embutidos são liberados um a um, pelo hash.
  - HSTS (HTTPS obrigatório), X-Frame-Options/frame-ancestors (ninguém abre o site dentro de outro site), nosniff, Referrer-Policy, Permissions-Policy (câmera, microfone e localização bloqueados) e isolamento de origem.
- **Formulário**:
  - envia só os campos conhecidos, com limite de tamanho, sem marcação HTML e sem caracteres invisíveis;
  - valida nome, WhatsApp e e-mail;
  - tem isca contra robôs, tempo mínimo de preenchimento e no máximo um envio por minuto;
  - envia sem cookies e sem referência de página;
  - registra o consentimento com data, hora e versão da política, como prova do aceite exigida pela LGPD.
- **Política de privacidade** (`/privacidade/`) completa: controlador, encarregado, finalidade, base legal, operadores, transferência internacional, retenção, segurança, direitos do titular (art. 18), prazo de resposta, ANPD e versão.
- **Dependências** sem vulnerabilidades conhecidas (`npm audit` = 0). O `postcss` está fixado numa versão corrigida em `overrides`.

### O que você precisa fazer
1. Preencha em `src/config/site.ts`: `controlador`, `documento` (CNPJ/CPF), `cidade`, `encarregado`, `emailPrivacidade`, `hospedagem` e o e-mail ou a chave do formulário. Enquanto faltar algo, a política mostra **[preencher]**.
2. Prefira o **Web3Forms** (`web3formsChave`): a chave fica no site, mas o seu e-mail não aparece no código. No FormSubmit, o e-mail de destino fica visível no código da página.
3. Ative a **verificação em duas etapas** no e-mail que recebe os contatos e na conta da hospedagem e do domínio.
4. Apague os contatos sem contratação depois de `retencaoMeses` (padrão: 12 meses), como diz a política.
5. Depois de publicar, confira a nota em https://securityheaders.com e https://observatory.mozilla.org. O esperado é **A/A+**.
6. Se mudar a política, atualize `ATUALIZADA` em `app/privacidade/page.tsx` e `VERSAO_POLITICA` em `src/sections/Contato.tsx` com a mesma data.
