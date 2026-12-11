import { asset } from '@/config/site';

export const servicos: { numero: string; nome: string; sub: string; itens: string[]; nota?: string }[] = [
  {
    numero: '01',
    nome: 'PL Content',
    sub: 'Marketing de conteúdo',
    itens: [
      'Pesquisa e planejamento de conteúdo',
      'Criação de roteiros',
      'Definição de formatos e estilos',
      'Gravação presencial',
      'Edição de vídeos',
      'Copywriting e legendas',
    ],
  },
  {
    numero: '02',
    nome: 'PL Digital',
    sub: 'Landing pages',
    itens: [
      'Criação de landing pages para serviços e campanhas',
      'Copywriting estratégico',
      'Integração com WhatsApp',
      'Integração com Google Maps',
    ],
  },
  {
    numero: '03',
    nome: 'PL Ads',
    sub: 'Tráfego pago',
    itens: ['Gestão de Meta Ads (Facebook e Instagram)', 'Gestão de Google Ads'],
  },
  {
    numero: '04',
    nome: 'PL Experience',
    sub: 'Marketing presencial e experiência do cliente',
    itens: [
      'Planejamento de campanhas comerciais e sazonais',
      'Estratégias de atração e fidelização',
      'Experiência e apresentação do ambiente',
      'Estratégias para o ponto de venda',
      'Treinamento de recepção e atendimento',
      'Estratégias de abordagem, vendas e conversão',
      'Acompanhamento das campanhas',
    ],
  },
];

const conceitos = ['Atenção', 'Percepção', 'Emoção', 'Memória', 'Motivação', 'Decisão'];
const etapas = [
  ['Diagnóstico', 'Conhecer o negócio, o mercado, o público e os objetivos.'],
  ['Inteligência estratégica', 'Analisar comportamento, posicionamento, oportunidades e jornada do consumidor.'],
  ['Planejamento', 'Definir caminhos, prioridades, canais e ações.'],
  ['Criação', 'Transformar estratégia em ideias, conceitos, campanhas e conteúdos.'],
  ['Execução', 'Transformar o planejamento em ações, conteúdos, campanhas e experiências.'],
  ['Análise e otimização', 'Acompanhar as ações, analisar os indicadores e aperfeiçoar continuamente.'],
];
const pontos = ['Ambiente comercial', 'Atendimento', 'Campanhas presenciais', 'Experiência de marca', 'Produção de conteúdo para marcas', 'Ações promocionais'];

const estatuaQuadros = [0, 1, 2, 3, 4, 5];

/* ---------- 01 · Abertura ---------- */
export function CapEntrada() {
  return (
    <section id="inicio" className="sec sec--entrada" aria-labelledby="titulo-principal">
      <div className="entrada__midia">
        <video
          className="entrada__video"
          data-el="video-abertura"
          muted
          playsInline
          preload="auto"
          poster={asset('/images/og-identidade.jpg')}
          aria-hidden="true"
        >
          <source src={asset('/videos/abertura-paloma.webm')} type="video/webm" />
          <source src={asset('/videos/abertura-paloma.mp4')} type="video/mp4" />
        </video>
        {/* a identidade oficial inteira: aparece quando o vídeo termina (ou se o celular não tocar o vídeo) */}
        <img
          className="entrada__imagem"
          src={asset('/images/og-identidade.jpg')}
          alt="Paloma Lacerda — Estratégia, Criatividade e Negócios"
          fetchPriority="high"
        />
      </div>
      <div className="entrada__texto">
        <h1 id="titulo-principal" className="entrada__frase serif revela">
          <span className="sr-only">Paloma Lacerda — </span>
          Ideias extraordinárias merecem estratégias <em>à altura.</em>
        </h1>
        <a href="#universo" className="rolar revela" style={{ ['--atraso' as string]: '0.3s' }}>
          Conheça
          <svg width="14" height="22" viewBox="0 0 14 22" aria-hidden="true"><path d="M7 1v18M1 13l6 7 6-7" /></svg>
        </a>
      </div>
    </section>
  );
}

/* ---------- 02 · A estátua tira os óculos ---------- */
export function CapEstatua() {
  return (
    <section id="universo" className="sec sec--estatua" data-cena="estatua" aria-labelledby="titulo-universo">
      <div className="container sec__grade">
        <div className="estatua" aria-hidden="true">
          {estatuaQuadros.map((n) => (
            <img
              key={n}
              className="estatua__quadro"
              data-quadro={n}
              src={asset(`/quadros/estatua/e0${n}.webp`)}
              alt=""
              loading="lazy"
              decoding="async"
            />
          ))}
        </div>
        <div className="sec__texto">
          <p className="kick revela">O universo Paloma Lacerda</p>
          <h2 id="titulo-universo" className="serif titulo revela" style={{ ['--atraso' as string]: '0.1s' }}>
            Não basta <em>aparecer.</em>
          </h2>
          <p className="corpo corpo--g revela" style={{ ['--atraso' as string]: '0.2s' }}>
            É preciso construir uma marca que seja percebida, lembrada e escolhida.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ---------- 03 · Comportamento ---------- */
export function CapComportamento() {
  return (
    <section id="comportamento" className="sec sec--comportamento" data-cena="rede" aria-labelledby="titulo-comportamento">
      <div className="container sec__grade sec__grade--rede">
        <div className="sec__texto">
          <p className="kick kick--ouro revela">Neuromarketing · base estratégica</p>
          <h2 id="titulo-comportamento" className="serif titulo titulo--claro revela" style={{ ['--atraso' as string]: '0.1s' }}>
            Antes da compra, existe um <em>comportamento.</em>
          </h2>
          <p className="corpo corpo--claro revela" style={{ ['--atraso' as string]: '0.2s' }}>
            O neuromarketing é conhecimento aplicado: entender como as pessoas percebem, sentem, lembram e decidem
            orienta estratégias de marketing mais conscientes e relevantes.
          </p>
        </div>
        <div className="mapa-rede">
          <svg className="rede" viewBox="0 0 1000 1000" aria-hidden="true">
            <path pathLength={1} d="M500 500 L500 90 M500 500 L855 295 M500 500 L855 705 M500 500 L500 910 M500 500 L145 705 M500 500 L145 295 M500 90 L855 295 L855 705 L500 910 L145 705 L145 295 Z" />
          </svg>
          <ol className="conceitos">
            {conceitos.map((c, i) => (
              <li key={c} className={`conceito conceito--${i + 1}`}>
                <span className="conceito__ponto" aria-hidden="true" />
                <span className="conceito__num">0{i + 1}</span>
                <span className="serif conceito__palavra">{c}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* ---------- 04 · Soluções (o notebook abre e passa pelos serviços) ---------- */
export function CapNotebook() {
  return (
    <section id="solucoes" className="sec sec--solucoes" data-cena="notebook" aria-labelledby="titulo-solucoes">
      <div className="container">
        <div className="sec__grade sec__grade--solucoes">
          <div className="sec__texto">
            <p className="kick revela">Soluções</p>
            <h2 id="titulo-solucoes" className="serif titulo revela" style={{ ['--atraso' as string]: '0.1s' }}>
              Estratégia para pensar. <em>Criatividade</em> para fazer acontecer.
            </h2>
            <p className="corpo revela" style={{ ['--atraso' as string]: '0.2s' }}>
              As soluções podem ser contratadas individualmente ou combinadas.
            </p>
          </div>
          <div className="notebook" aria-hidden="true">
            <canvas className="notebook__canvas" />
          </div>
        </div>
        <ol className="servicos">
          {servicos.map((s, i) => (
            <li key={s.nome} className="servico revela" data-servico={i} style={{ ['--atraso' as string]: `${i * 0.08}s` }}>
              <span className="servico__num serif">{s.numero}</span>
              <h3 className="servico__nome marca">{s.nome}</h3>
              <p className="servico__sub serif">{s.sub}</p>
              <ul className="servico__itens">
                {s.itens.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
        <p className="servicos-dica" aria-hidden="true">Deslize para ver os 4 serviços →</p>
      </div>
    </section>
  );
}

/* ---------- 05 · O método ---------- */
export function CapEstrategia() {
  return (
    <>
      <section id="metodo" className="sec sec--metodo" aria-labelledby="titulo-metodo">
        <div className="container">
          <div className="sec__texto sec__texto--largo">
            <p className="kick revela">O método</p>
            <h2 id="titulo-metodo" className="serif titulo revela" style={{ ['--atraso' as string]: '0.1s' }}>
              Criatividade que <em>provoca.</em> Estratégia que <em>direciona.</em>
            </h2>
          </div>
          <ol className="etapas">
            {etapas.map(([t, d], i) => (
              <li key={t} className="etapa revela" style={{ ['--atraso' as string]: `${i * 0.08}s` }}>
                <span className="etapa__num serif">0{i + 1}</span>
                <h3 className="etapa__titulo marca">{t}</h3>
                <p className="etapa__texto">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="sec sec--alem" aria-labelledby="titulo-alem">
        <div className="container alem">
          <h2 id="titulo-alem" className="serif titulo titulo--claro titulo--m revela">
            O marketing não acontece apenas nas <em>telas.</em>
          </h2>
          <ul className="alem__pontos">
            {pontos.map((p, i) => (
              <li key={p} className="revela" style={{ ['--atraso' as string]: `${0.1 + i * 0.06}s` }}>
                {p}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

/* ---------- 08 · Encerramento ---------- */
export function CapFinal() {
  return (
    <section id="final" className="sec sec--final" data-cena="final" aria-label="Encerramento">
      <div className="container final">
        <div className="final__tela">
          <img className="final__poster" src={asset('/quadros/filme/f186.webp')} alt="" aria-hidden="true" loading="lazy" />
          <canvas className="final__canvas" aria-hidden="true" />
          <div className="final__centro revela">
            <p className="final__nome marca">
              Paloma <span>Lacerda</span>
            </p>
            <p className="kick kick--ouro">Estratégia · Criatividade · Negócios</p>
          </div>
        </div>
        <p className="final__frase serif revela" style={{ ['--atraso' as string]: '0.2s' }}>
          Ideias extraordinárias merecem estratégias <em>à altura.</em>
        </p>
      </div>
    </section>
  );
}
