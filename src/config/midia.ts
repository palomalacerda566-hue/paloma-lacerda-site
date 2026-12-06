/**
 * Mapa de mídia do filme. Para trocar um trecho por uma renderização nova
 * (ex.: exportação 1080p do Google Flow), basta gerar os quadros na mesma pasta
 * e ajustar "total" e os intervalos abaixo. O código não precisa mudar.
 */
export const filme = {
  pasta: '/quadros/filme',
  prefixo: 'f',
  digitos: 3,
  extensao: 'webp',
  total: 192,
  /** Intervalos [primeiro, último] de quadros usados por cena. */
  cenas: {
    entrada: [0, 79], // pincelada, objetos, coroa e rede surgindo
    rede: [44, 80], // rede dourada (comportamento)
    mundo: [104, 143], // cenário creme de vitrines (estratégia / além das telas)
    final: [144, 191], // composição final com moldura (encerramento)
  } as Record<string, [number, number]>,
};

/** Abertura: a identidade (nome em destaque) se montando — vídeo do Google Flow. */
export const abertura = {
  pasta: '/quadros/abertura',
  prefixo: 'a',
  digitos: 3,
  extensao: 'webp',
  total: 80,
  cenas: { montagem: [0, 79] } as Record<string, [number, number]>,
};

export const estatua = {
  pasta: '/quadros/estatua',
  /** e00 óculos no rosto · e01–e03 tirando · e04 piscando · e05 olhando */
  quadros: ['e00', 'e01', 'e02', 'e03', 'e04', 'e05'],
  oculos: 'oculos',
};
