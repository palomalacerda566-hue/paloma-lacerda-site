import type { Metadata } from 'next';
import { asset, site } from '@/config/site';

export const metadata: Metadata = {
  title: 'Política de privacidade — Paloma Lacerda',
  description: 'Como os dados enviados pelo site são tratados e protegidos, conforme a LGPD (Lei nº 13.709/2018).',
  robots: { index: false },
};

/** Data desta versão: a mesma registrada no consentimento do formulário. */
const ATUALIZADA = '5 de dezembro de 2026';

const faltando = <mark>[preencher]</mark>;
const ou = (v: string) => v || faltando;

export default function Privacidade() {
  const operador = site.web3formsChave ? 'Web3Forms' : 'FormSubmit';
  const email = site.emailPrivacidade ? <a href={`mailto:${site.emailPrivacidade}`}>{site.emailPrivacidade}</a> : faltando;

  return (
    <main id="conteudo" className="privacidade">
      <div className="container privacidade__texto">
        <a href={asset('/')} className="privacidade__voltar">← Voltar ao site</a>
        <h1 className="tit tit--l">Política de privacidade</h1>
        <p className="privacidade__data">Versão de {ATUALIZADA}</p>

        <p>
          Esta política explica, de forma direta, quais dados pessoais este site coleta, para quê, com quem eles são
          compartilhados, por quanto tempo ficam guardados e como você exerce seus direitos, conforme a Lei Geral de
          Proteção de Dados Pessoais (LGPD, Lei nº 13.709/2018).
        </p>

        <h2 className="tit">1. Quem é responsável pelos seus dados</h2>
        <p>
          Controladora: {ou(site.controlador)}, {ou(site.documento)}, com sede em {ou(site.cidade)}, que atua sob a marca
          Paloma Lacerda.
        </p>
        <p>
          Encarregado(a) pelo tratamento de dados (DPO): {ou(site.encarregado)}, pelo e-mail {email}. É por esse canal que
          você fala com a gente sobre qualquer assunto ligado aos seus dados.
        </p>

        <h2 className="tit">2. Quais dados coletamos</h2>
        <p>Somente o que você digita no formulário de contato:</p>
        <ul>
          <li>obrigatórios: nome, WhatsApp e e-mail;</li>
          <li>opcionais: empresa, segmento, Instagram ou site, serviço de interesse, principal desafio e objetivo desejado;</li>
          <li>o registro do seu aceite: data, hora e versão desta política.</li>
        </ul>
        <p>
          Não pedimos CPF, documentos, dados bancários, senhas nem dados sensíveis (saúde, religião, origem racial,
          opinião política etc.). Pedimos que você não os escreva nos campos de texto livre.
        </p>
        <p>
          O site não tem login, não usa cookies, não guarda nada no seu navegador e não tem ferramentas de rastreamento,
          pixel de anúncios ou analytics. As fontes e imagens são servidas pelo próprio site, sem chamadas a serviços de
          terceiros.
        </p>

        <h2 className="tit">3. Para que usamos e com qual base legal</h2>
        <p>
          Usamos os dados exclusivamente para responder ao seu contato, entender a sua necessidade e enviar uma proposta.
          A base legal é o seu consentimento (art. 7º, I), dado ao marcar a caixa de aceite, e, se você pedir uma
          proposta, os procedimentos preliminares a um contrato (art. 7º, V). Não usamos seus dados para publicidade,
          listas de e-mail ou decisões automatizadas, e não os vendemos.
        </p>

        <h2 className="tit">4. Com quem compartilhamos</h2>
        <p>Apenas com prestadores que fazem o site e o formulário funcionarem (operadores), dentro do necessário:</p>
        <ul>
          <li>{operador}: serviço que entrega a mensagem do formulário por e-mail;</li>
          <li>o provedor de e-mail que recebe a mensagem;</li>
          <li>a hospedagem do site ({ou(site.hospedagem)}), que registra dados técnicos de acesso, como endereço IP, por segurança;</li>
          <li>o WhatsApp (Meta), somente se você escolher falar por lá; nesse caso vale também a política do WhatsApp.</li>
        </ul>
        <p>
          Alguns desses serviços guardam dados em servidores fora do Brasil. Essa transferência internacional acontece só
          para prestar o serviço que você pediu, com fornecedores que adotam medidas de segurança reconhecidas (art. 33 da
          LGPD). Também podemos fornecer dados quando uma lei ou ordem judicial exigir.
        </p>

        <h2 className="tit">5. Por quanto tempo guardamos</h2>
        <p>
          Se não houver contratação, apagamos os dados do seu contato em até {site.retencaoMeses} meses depois da última
          conversa, ou antes, se você pedir. Se houver contrato, mantemos o necessário pelo tempo exigido em lei (por
          exemplo, obrigações fiscais).
        </p>

        <h2 className="tit">6. Como protegemos</h2>
        <ul>
          <li>todo o tráfego do site é criptografado (HTTPS);</li>
          <li>o formulário só envia os campos listados acima, com limite de tamanho, filtro contra robôs e sem cookies;</li>
          <li>o site usa cabeçalhos de segurança que bloqueiam scripts de terceiros e a abertura dentro de outros sites;</li>
          <li>o acesso às mensagens recebidas fica restrito a quem atende os contatos, com senha forte e verificação em duas etapas.</li>
        </ul>
        <p>
          Se acontecer um incidente que possa trazer risco ou dano relevante a você, avisaremos você e a Autoridade
          Nacional de Proteção de Dados (ANPD), como determina a lei.
        </p>

        <h2 className="tit">7. Seus direitos</h2>
        <p>Pelo e-mail {email}, você pode, a qualquer momento e sem custo:</p>
        <ul>
          <li>confirmar se tratamos seus dados e ter acesso a eles;</li>
          <li>corrigir dados incompletos, inexatos ou desatualizados;</li>
          <li>pedir anonimização, bloqueio ou exclusão;</li>
          <li>pedir a portabilidade para outro fornecedor;</li>
          <li>saber com quem compartilhamos;</li>
          <li>revogar o consentimento, o que não afeta o que foi feito antes da revogação.</li>
        </ul>
        <p>
          Respondemos em até 15 dias. Se não ficar satisfeito, você pode reclamar à ANPD em{' '}
          <a href="https://www.gov.br/anpd" target="_blank" rel="noopener noreferrer">gov.br/anpd</a>.
        </p>

        <h2 className="tit">8. Crianças e adolescentes</h2>
        <p>Este site é voltado a empresas e profissionais. Não coletamos, de propósito, dados de menores de 18 anos.</p>

        <h2 className="tit">9. Mudanças nesta política</h2>
        <p>
          Quando esta política mudar, a nova versão e a data ficam publicadas nesta página. O aceite registrado em cada
          contato indica qual versão estava valendo.
        </p>
      </div>
    </main>
  );
}
