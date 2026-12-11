/**
 * Dados editáveis da marca. Preencha os campos marcados com PREENCHER
 * antes de publicar. Nada aqui é inventado: o que falta fica vazio.
 */
export const site = {
  nome: 'Paloma Lacerda',
  assinatura: 'Estratégia • Criatividade • Negócios',
  frase: 'Ideias extraordinárias merecem estratégias à altura.',
  url: 'https://palomalacerda.com.br', // PREENCHER: domínio definitivo
  descricao:
    'Marketing estratégico com base em neuromarketing: conteúdo, landing pages, tráfego pago e marketing presencial para marcas que querem ser percebidas, lembradas e escolhidas.',

  /** WhatsApp só com dígitos, com DDI e DDD. Ex.: 5511999999999 */
  whatsapp: '5511952175883', // +55 (11) 95217-5883
  whatsappMensagem: 'Olá, Paloma! Vim pelo site e quero conversar sobre o meu negócio.',

  /** E-mail que recebe o formulário (via FormSubmit). */
  emailFormulario: 'palomalacerda566@gmail.com',
  /** Alternativa: chave do Web3Forms. Se preenchida, tem prioridade. */
  web3formsChave: '',

  instagram: 'https://www.instagram.com/palomalacerda_m/',

  /** Dados da política de privacidade (LGPD). */
  controlador: '', // PREENCHER: nome completo ou razão social
  documento: '', // PREENCHER: CNPJ (ou CPF, se atuar como pessoa física)
  cidade: '', // PREENCHER: cidade/UF do controlador
  /** Canal do encarregado (DPO). Pode ser a própria Paloma; precisa ser um e-mail que alguém lê. */
  encarregado: '', // PREENCHER: nome de quem responde pelos dados
  emailPrivacidade: 'palomalacerda566@gmail.com',
  /** Onde o site fica hospedado (ex.: Vercel, Netlify, Hostinger). Aparece na política. */
  hospedagem: '', // PREENCHER
  /** Quanto tempo os contatos sem contrato ficam guardados antes de serem apagados. */
  retencaoMeses: 12,
};

export const servicosFormulario = [
  'PL Content · Marketing de conteúdo',
  'PL Digital · Landing page',
  'PL Ads · Tráfego pago',
  'PL Experience · Marketing presencial e experiência do cliente',
  'Mais de um serviço',
  'Ainda não sei, preciso de orientação',
];

export function linkWhatsApp(mensagem = site.whatsappMensagem) {
  if (!site.whatsapp) return null;
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(mensagem)}`;
}

/** Prefixa caminhos de /public quando o site roda numa subpasta (GitHub Pages). */
export const asset = (p: string) => `${process.env.NEXT_PUBLIC_BASE_PATH || ''}${p}`;
