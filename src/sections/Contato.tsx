'use client';

import { FormEvent, useRef, useState } from 'react';
import { asset, linkWhatsApp, servicosFormulario, site } from '@/config/site';

type Estado = 'parado' | 'enviando' | 'ok' | 'erro';

/** Versão da política aceita: fica registrada junto com o consentimento (prova exigida pela LGPD). */
const VERSAO_POLITICA = '2026-12-05';

/** Limites de cada campo: o mesmo valor vale no navegador e na limpeza antes do envio. */
const LIMITES: Record<string, number> = {
  nome: 80,
  empresa: 100,
  whatsapp: 20,
  email: 120,
  segmento: 80,
  instagram_ou_site: 150,
  servico: 60,
  desafio: 1200,
  objetivo: 1200,
};

/** Remove caracteres de controle e marcação, corta espaços e respeita o limite do campo. */
function limpar(valor: string, limite: number) {
  return valor
    .normalize('NFC')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u200B-\u200F\u2028-\u202E\u2060-\u206F\uFEFF]/g, '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, limite);
}

const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const INTERVALO_MINIMO = 60_000; // um envio por minuto

export default function Contato() {
  const [estado, setEstado] = useState<Estado>('parado');
  const [mensagem, setMensagem] = useState('');
  const inicio = useRef(Date.now());
  const ultimoEnvio = useRef(0);
  const wpp = linkWhatsApp();

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (estado === 'enviando') return;
    const form = e.currentTarget;
    const bruto = Object.fromEntries(new FormData(form).entries()) as Record<string, string>;

    // Anti-spam: campo isca preenchido ou envio rápido demais = robô (resposta neutra, nada é enviado).
    if (bruto._honey || Date.now() - inicio.current < 3000) {
      setEstado('ok');
      return;
    }

    // Só os campos conhecidos seguem adiante, já limpos (minimização de dados).
    const dados: Record<string, string> = {};
    for (const [campo, limite] of Object.entries(LIMITES)) {
      const v = limpar(String(bruto[campo] ?? ''), limite);
      if (v) dados[campo] = v;
    }
    const digitos = (dados.whatsapp || '').replace(/\D/g, '');
    if (!dados.nome || dados.nome.length < 2) return falhar('Informe seu nome.');
    if (digitos.length < 10 || digitos.length > 13) return falhar('Confira o WhatsApp com DDD.');
    if (!dados.email || !EMAIL_OK.test(dados.email)) return falhar('Confira o e-mail informado.');
    if (bruto.aceite_lgpd !== 'sim') return falhar('Para enviar, aceite a política de privacidade.');
    if (Date.now() - ultimoEnvio.current < INTERVALO_MINIMO) return falhar('Recebemos sua mensagem há pouco. Aguarde um minuto para enviar de novo.');

    if (!site.web3formsChave && !site.emailFormulario) {
      return falhar('O formulário ainda está sendo configurado. Fale com a gente pelo WhatsApp.');
    }

    setEstado('enviando');
    try {
      const corpo = {
        ...dados,
        consentimento_lgpd: `Sim — política de privacidade versão ${VERSAO_POLITICA}, aceita em ${new Date().toISOString()}`,
        _subject: `Novo contato pelo site: ${dados.nome}`,
        _template: 'table',
        _captcha: 'false',
      };
      const url = site.web3formsChave
        ? 'https://api.web3forms.com/submit'
        : `https://formsubmit.co/ajax/${encodeURIComponent(site.emailFormulario)}`;
      const payload = site.web3formsChave ? { access_key: site.web3formsChave, botcheck: '', ...corpo } : corpo;
      const r = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        cache: 'no-store',
      });
      if (!r.ok) throw new Error(String(r.status));
      ultimoEnvio.current = Date.now();
      setEstado('ok');
      form.reset();
    } catch {
      falhar('Não foi possível enviar agora. Tente de novo ou fale pelo WhatsApp.');
    }
  }

  function falhar(texto: string) {
    setEstado('erro');
    setMensagem(texto);
  }

  return (
    <section id="contato" className="sec sec--contato" data-cena="contato" aria-labelledby="titulo-contato">
      <div className="container contato__grade">
        <div className="contato__texto">
          <div className="foto" aria-hidden="true">
            <img className="foto__obj foto__obj--megafone" src={asset('/images/elementos/megafone.webp')} alt="" loading="lazy" />
            <canvas className="foto__celular" />
            <img className="foto__obj foto__obj--coroa" src={asset('/images/elementos/coroa.webp')} alt="" loading="lazy" />
            <img className="foto__obj foto__obj--boca" src={asset('/images/elementos/boca-cursor.webp')} alt="" loading="lazy" />
          </div>
          <h2 id="titulo-contato" className="serif titulo">
            Vamos tirar sua próxima <em>grande ideia</em> do papel?
          </h2>
          <p className="corpo">
            Conte um pouco sobre seu negócio, seus desafios e o que deseja desenvolver. Vamos conversar sobre as
            possibilidades estratégicas para sua marca.
          </p>
          {wpp && (
            <a className="link-ouro" href={wpp} target="_blank" rel="noopener noreferrer">
              Prefere o WhatsApp? Fale direto →
            </a>
          )}
          {site.instagram && (
            <a className="link-ouro" href={site.instagram} target="_blank" rel="noopener noreferrer">
              Acompanhe no Instagram: @palomalacerda_m →
            </a>
          )}
        </div>

        <form className="form" onSubmit={enviar} aria-describedby="form-status form-aviso" autoComplete="on">
          <div className="form__campo">
            <label htmlFor="f-nome">Nome</label>
            <input id="f-nome" name="nome" type="text" autoComplete="name" required minLength={2} maxLength={LIMITES.nome} />
          </div>
          <div className="form__campo">
            <label htmlFor="f-empresa">Empresa</label>
            <input id="f-empresa" name="empresa" type="text" autoComplete="organization" maxLength={LIMITES.empresa} />
          </div>
          <div className="form__campo">
            <label htmlFor="f-wpp">WhatsApp</label>
            <input id="f-wpp" name="whatsapp" type="tel" autoComplete="tel" inputMode="tel" required maxLength={LIMITES.whatsapp} title="Número com DDD, ex.: (11) 99999-9999" />
          </div>
          <div className="form__campo">
            <label htmlFor="f-email">E-mail</label>
            <input id="f-email" name="email" type="email" autoComplete="email" required maxLength={LIMITES.email} />
          </div>
          <div className="form__campo">
            <label htmlFor="f-segmento">Segmento</label>
            <input id="f-segmento" name="segmento" type="text" maxLength={LIMITES.segmento} />
          </div>
          <div className="form__campo">
            <label htmlFor="f-site">Instagram ou site</label>
            <input id="f-site" name="instagram_ou_site" type="text" maxLength={LIMITES.instagram_ou_site} />
          </div>
          <div className="form__campo form__campo--inteiro">
            <label htmlFor="f-servico">Serviço de interesse</label>
            <select id="f-servico" name="servico" required defaultValue="">
              <option value="" disabled>Selecione</option>
              {servicosFormulario.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="form__campo form__campo--inteiro">
            <label htmlFor="f-desafio">Principal desafio</label>
            <textarea id="f-desafio" name="desafio" rows={3} maxLength={LIMITES.desafio} />
          </div>
          <div className="form__campo form__campo--inteiro">
            <label htmlFor="f-objetivo">Objetivo desejado</label>
            <textarea id="f-objetivo" name="objetivo" rows={3} maxLength={LIMITES.objetivo} />
          </div>
          <div className="form__isca" aria-hidden="true">
            <label htmlFor="f-honey">Não preencha</label>
            <input id="f-honey" name="_honey" type="text" tabIndex={-1} autoComplete="off" />
          </div>
          <label className="form__aceite form__campo--inteiro" htmlFor="f-aceite">
            <input id="f-aceite" name="aceite_lgpd" type="checkbox" value="sim" required />
            <span>
              Li e concordo com o uso dos meus dados apenas para retorno deste contato, conforme a{' '}
              <a href={asset('/privacidade/')} target="_blank" rel="noopener">política de privacidade</a>.
            </span>
          </label>
          <p id="form-aviso" className="form__aviso form__campo--inteiro">
            Seus dados vão direto para o e-mail da Paloma Lacerda, não são vendidos nem usados para publicidade, e você
            pode pedir a exclusão quando quiser. Não envie senhas, documentos ou dados de saúde por aqui.
          </p>
          <button type="submit" className="form__enviar" disabled={estado === 'enviando'}>
            {estado === 'enviando' ? 'Enviando…' : 'Quero conversar'}
          </button>
          <p id="form-status" className={`form__status form__status--${estado}`} role="status" aria-live="polite">
            {estado === 'ok' && 'Recebido! Em breve entraremos em contato.'}
            {estado === 'erro' && mensagem}
          </p>
        </form>
      </div>
    </section>
  );
}
