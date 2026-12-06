import { asset } from '@/config/site';
import { filme } from '@/config/midia';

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

const quadro = (i: number) => asset(`${filme.pasta}/${filme.prefixo}${String(i).padStart(filme.digitos, '0')}.${filme.extensao}`);

/* ---------- 01 · Entrada ---------- */
export function CapEntrada() {
  return (
    <section id="inicio" className="cap cap--entrada" data-cap="entrada" aria-labelledby="titulo-principal">
      <div className="cap__fixo">
        <img className="estatico" src={quadro(79)} alt="" aria-hidden="true" />
        <div className="entrada__veu" data-el="c1-veu" aria-hidden="true" />
        <div className="entrada__marca" data-el="c1-marca">
          <p className="kick kick--ouro">Estratégia · Criatividade · Negócios</p>
          <p className="entrada__nome marca" aria-hidden="true">
            Paloma <span>Lacerda</span>
          </p>
        </div>
        <h1 id="titulo-principal" className="entrada__frase serif" data-el="c1-frase">
          <span className="sr-only">Paloma Lacerda — </span>
          Ideias extraordinárias merecem estratégias <em>à altura.</em>
        </h1>
        <a href="#universo" className="rolar" data-el="c1-rolar">
          Role para entrar
          <svg width="14" height="22" viewBox="0 0 14 22" aria-hidden="true"><path d="M7 1v18M1 13l6 7 6-7" /></svg>
        </a>
      </div>
    </section>
  );
}

/* ---------- 02 · A estátua ganha vida ---------- */
export function CapEstatua() {
  return (
    <section id="universo" className="cap cap--estatua" data-cap="estatua" aria-labelledby="titulo-universo">
      <div className="cap__fixo">
        <img className="estatico estatico--estatua" src={asset('/quadros/estatua/e04.webp')} alt="" aria-hidden="true" />
        <div className="bloco bloco--esq" data-el="c2-texto">
          <p className="kick">O universo Paloma Lacerda</p>
          <h2 id="titulo-universo" className="serif titulo">
            Não basta <em>aparecer.</em>
          </h2>
          <p className="corpo corpo--g">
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
    <section id="comportamento" className="cap cap--comportamento" data-cap="comportamento" aria-labelledby="titulo-comportamento">
      <div className="cap__fixo">
        <img className="estatico" src={quadro(72)} alt="" aria-hidden="true" />
        <div className="bloco bloco--topo" data-el="c3-texto">
          <p className="kick kick--ouro">Neuromarketing · base estratégica</p>
          <h2 id="titulo-comportamento" className="serif titulo titulo--claro">
            Antes da compra, existe um <em>comportamento.</em>
          </h2>
          <p className="corpo corpo--claro">
            O neuromarketing é conhecimento aplicado: entender como as pessoas percebem, sentem, lembram e decidem
            orienta estratégias de marketing mais conscientes e relevantes.
          </p>
        </div>
        <div className="mapa-rede">
          <svg className="rede" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true">
            <path data-el="c3-linha" d="M500 300 L500 40 M500 300 L860 170 M500 300 L860 430 M500 300 L500 560 M500 300 L140 430 M500 300 L140 170 M500 40 L860 170 L860 430 L500 560 L140 430 L140 170 Z" />
          </svg>
          <ol className="conceitos">
            {conceitos.map((c, i) => (
              <li key={c} className={`conceito conceito--${i + 1}`} data-el="c3-conceito">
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

/* ---------- 04 · O notebook ganha vida (serviços) ---------- */
export function CapNotebook() {
  return (
    <section id="solucoes" className="cap cap--notebook" data-cap="notebook" aria-labelledby="titulo-solucoes">
      <div className="cap__fixo">
        <div className="bloco bloco--abertura" data-el="c4-abertura">
          <p className="kick">Soluções</p>
          <h2 id="titulo-solucoes" className="serif titulo">
            Estratégia para pensar. <em>Criatividade</em> para fazer acontecer.
          </h2>
          <p className="corpo">As soluções podem ser contratadas individualmente ou combinadas.</p>
        </div>
        <ol className="servicos">
          {servicos.map((s) => (
            <li key={s.nome} className="servico" data-el="c4-servico">
              <span className="servico__num serif">{s.numero}</span>
              <h3 className="servico__nome marca">{s.nome}</h3>
              <p className="servico__sub serif">{s.sub}</p>
              <ul className="servico__itens">
                {s.itens.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
              {s.nota && <p className="servico__nota">{s.nota}</p>}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- 05 · O universo da estratégia ---------- */
export function CapEstrategia() {
  return (
    <section id="metodo" className="cap cap--estrategia" data-cap="estrategia" aria-labelledby="titulo-metodo">
      <div className="cap__fixo">
        <img className="estatico" src={quadro(130)} alt="" aria-hidden="true" />
        <div className="bloco bloco--esq bloco--metodo" data-el="c5-titulo">
          <p className="kick">O método</p>
          <h2 id="titulo-metodo" className="serif titulo">
            Criatividade que <em>provoca.</em> Estratégia que <em>direciona.</em>
          </h2>
        </div>
        <div className="construcao" data-el="c5-construcao">
          <svg className="construcao__fio" viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true">
            <path data-el="c5-fio" d="M20 380 C 160 380, 170 310, 190 300 S 330 240, 360 230 S 500 170, 530 160 S 670 110, 700 100 S 840 50, 870 40 S 960 20, 990 15" />
          </svg>
          <ol className="etapas">
            {etapas.map(([t, d], i) => (
              <li key={t} className={`etapa etapa--${i + 1}`} data-el="c5-etapa">
                <span className="etapa__num serif">0{i + 1}</span>
                <h3 className="etapa__titulo marca">{t}</h3>
                <p className="etapa__texto">{d}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="alem" data-el="c5-alem">
          <h3 className="serif titulo titulo--m">
            O marketing não acontece apenas nas <em>telas.</em>
          </h3>
          <ul className="alem__pontos">
            {pontos.map((p) => (
              <li key={p} data-el="c5-ponto">{p}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ---------- 08 · Encerramento ---------- */
export function CapFinal() {
  return (
    <section id="final" className="cap cap--final" data-cap="final" aria-label="Encerramento">
      <div className="cap__fixo">
        <img className="estatico" src={quadro(186)} alt="" aria-hidden="true" />
        <div className="final__centro" data-el="c8-centro">
          <p className="final__nome marca">
            Paloma <span>Lacerda</span>
          </p>
          <p className="kick kick--ouro">Estratégia · Criatividade · Negócios</p>
        </div>
        <p className="final__frase serif" data-el="c8-frase">
          Ideias extraordinárias merecem estratégias <em>à altura.</em>
        </p>
      </div>
    </section>
  );
}
