/**
 * Portfólio cinematográfico. Adicione novos trabalhos REAIS aqui:
 * - video: arquivo em /public/videos (sem som, usado na rolagem) — mp4 e webm com o mesmo nome
 * - videoComSom: versão para "assistir com som" (opcional)
 * - poster: imagem exibida antes do vídeo carregar
 */
export type Projeto = {
  titulo: string;
  categoria: string;
  descricao: string;
  video: string;
  videoComSom?: string;
  poster: string;
};

export const projetos: Projeto[] = [
  {
    titulo: 'Direção criativa em movimento',
    categoria: 'Paloma Lacerda · filme 3D',
    descricao: 'O universo da marca em cena: estátua, boca, coroa e megafone ganham volume, luz e movimento.',
    video: 'direcao-criativa-3d',
    videoComSom: 'direcao-criativa-3d-som',
    poster: '/videos/direcao-criativa-3d-poster.jpg',
  },
  {
    titulo: 'Identidade em colagem',
    categoria: 'Paloma Lacerda · abertura da marca',
    descricao: 'Recortes, pinceladas douradas e a assinatura Estratégia · Criatividade · Negócios se montando em sequência.',
    video: 'abertura-paloma',
    videoComSom: 'abertura-flow-som',
    poster: '/videos/abertura-poster-final.jpg',
  },
];
