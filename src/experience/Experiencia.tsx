'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { asset } from '@/config/site';
import { abertura, estatua, filme } from '@/config/midia';
import { servicos } from '@/chapters/Capitulos';
import { projetos } from '@/config/projetos';
import { FrameSequence } from './FrameSequence';
import type { Laptop3D, TelaConteudo } from './Laptop3D';
import type { Celular3D } from './Celular3D';

const CORES = {
  marinho: '#0A2842',
  noite: '#08192d',
  offwhite: '#FDF6EE',
  rosa: '#F6E4DF',
  creme: '#F3E7DC',
  vinho: '#3a0306',
};

/**
 * O PALCO: uma camada fixa atrás de toda a página. Os mesmos objetos
 * (filme 3D, estátua, óculos, notebook, megafone, coroa, boca) atravessam
 * as cenas. Uma única linha do tempo, presa à rolagem, conduz tudo —
 * por isso não há animações que reiniciam a cada seção.
 */
export default function Experiencia() {
  const palco = useRef<HTMLDivElement>(null);
  const filmeCanvas = useRef<HTMLCanvasElement>(null);
  const aberturaCanvas = useRef<HTMLCanvasElement>(null);
  const laptopCanvas = useRef<HTMLCanvasElement>(null);
  const celularCanvas = useRef<HTMLCanvasElement>(null);
  const estatuaA = useRef<HTMLImageElement>(null);
  const estatuaB = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.documentElement.classList.add('movimento-reduzido');
      return;
    }
    document.documentElement.classList.add('com-palco');
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    // Rolagem com inércia: o filme anda macio, sem saltos da roda do mouse
    const lenis = new Lenis({ lerp: 0.12, wheelMultiplier: 1.15, smoothWheel: true, anchors: true, syncTouch: false });
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const seq = new FrameSequence(filmeCanvas.current!);
    const seqA = new FrameSequence(aberturaCanvas.current!, abertura);
    if (window.matchMedia('(max-width: 899px)').matches) {
      seqA.encaixe = 'conter';
      seqA.recorteX = [0, 1]; // no celular, mostra a imagem inteira, sem cortar as laterais
    }
    seqA.carregar(abertura.cenas.montagem);

    // pré-carrega os quadros da estátua
    const fontesEstatua = estatua.quadros.map((q) => asset(`${estatua.pasta}/${q}.webp`));
    fontesEstatua.forEach((src) => {
      const i = new Image();
      i.src = src;
    });

    let laptop: Laptop3D | null = null;
    // aparelhos sem WebGL: a história segue sem o notebook 3D, com os textos centralizados
    const temWebgl = (() => {
      try {
        const c = document.createElement('canvas');
        return !!(c.getContext('webgl2') || c.getContext('webgl'));
      } catch {
        return false;
      }
    })();
    if (!temWebgl) document.documentElement.classList.add('sem-3d');
    let carregandoLaptop = false;
    const leve = window.matchMedia('(max-width: 899px)').matches || (navigator.hardwareConcurrency || 8) <= 4;
    let celular: Celular3D | null = null;
    let carregandoCelular = false;
    const garantirCelular = () => {
      if (celular || carregandoCelular || !temWebgl) return;
      carregandoCelular = true;
      import('./Celular3D').then(({ Celular3D }) => {
        try {
          celular = new Celular3D(celularCanvas.current!, leve, asset('/images/og-identidade.jpg'));
        } catch {
          return;
        }
        aplicar();
      });
    };

    const garantirLaptop = () => {
      if (laptop || carregandoLaptop || !temWebgl) return;
      carregandoLaptop = true;
      import('./Laptop3D').then(({ Laptop3D }) => {
        try {
          laptop = new Laptop3D(laptopCanvas.current!, leve);
        } catch {
          document.documentElement.classList.add('sem-3d');
          return;
        }
        laptop.setImagemCinema(asset(projetos[0]?.poster ?? '/quadros/filme/f176.webp'));
        aplicar();
      });
    };

    // estado numérico conduzido pela linha do tempo
    const st = {
      quadroA: 0,
      quadro: 0,
      filmeOpac: 1,
      estatua: 0,
      lap: { abertura: 0, brilho: 0, giro: -0.9, inclinacao: 0.35, y: -3, escala: 1, mergulho: 0, x: 0 },
      lapOpac: 0,
      tela: 0, // 0 marca · 1..6 serviço · 7 cinema
      projeto: 0,
      cel: { giro: Math.PI + 0.7, inclinacao: 0.12, rolagem: -0.08, flash: 0, tela: 0 },
      celOpac: 0,
    };

    let ultimoEstatua = -1;
    const videos = gsap.utils.toArray<HTMLVideoElement>('[data-el="c6-video"]');
    const marcadores = gsap.utils.toArray<HTMLElement>('[data-el="c6-marcador"]');
    let projetoAtivo = -1;

    function aplicar() {
      seqA.desenhar(st.quadroA);
      seq.desenhar(st.quadro);
      // estátua: dois quadros vizinhos em fusão (movimento contínuo, sem "trancos")
      const max = fontesEstatua.length - 1;
      const v = Math.max(0, Math.min(max, st.estatua));
      const e = Math.floor(v);
      if (e !== ultimoEstatua && estatuaA.current && estatuaB.current) {
        estatuaA.current.src = fontesEstatua[e];
        estatuaB.current.src = fontesEstatua[Math.min(max, e + 1)];
        ultimoEstatua = e;
      }
      if (estatuaB.current) estatuaB.current.style.opacity = String(v - e);
      if (celular) {
        Object.assign(celular.estado, st.cel);
        celular.setVisivel(st.celOpac > 0.01);
        if (st.celOpac > 0.01) celular.render();
      }
      if (laptop) {
        Object.assign(laptop.estado, st.lap);
        const t = Math.round(st.tela);
        let c: TelaConteudo = { tipo: 'marca' };
        if (t === 7) c = { tipo: 'cinema' };
        else if (t >= 1 && t <= servicos.length) c = { tipo: 'servico', numero: servicos[t - 1].numero, nome: servicos[t - 1].nome.toUpperCase(), sub: servicos[t - 1].sub };
        laptop.setConteudo(c);
        laptop.setVisivel(st.lapOpac > 0.01);
        if (st.lapOpac > 0.01) laptop.render();
      } else if (st.lapOpac > 0 || ScrollTrigger.maxScroll(window) * 0.25 < window.scrollY) {
        garantirLaptop();
      }
      // vídeo do portfólio: só o projeto em foco toca
      const p = st.projeto < 0 ? -1 : Math.round(st.projeto);
      if (p !== projetoAtivo) {
        videos.forEach((v, i) => {
          if (i === p) {
            if (v.preload === 'none') {
              v.preload = 'auto';
              v.load();
            }
            v.play().catch(() => {});
          } else v.pause();
        });
        marcadores.forEach((m, i) => m.classList.toggle('is-ativo', i === p));
        projetoAtivo = p;
      }
    }

    // títulos entram palavra por palavra (cada palavra sobe de dentro de uma máscara)
    const dividir = (el: Element) => {
      if ((el as HTMLElement).dataset.dividido) return;
      (el as HTMLElement).dataset.dividido = '1';
      const andar = (n: Node) => {
        [...n.childNodes].forEach((c) => {
          if (c.nodeType === 3) {
            const partes = (c.textContent || '').split(/(\s+)/);
            const frag = document.createDocumentFragment();
            partes.forEach((p) => {
              if (!p) return;
              if (/^\s+$/.test(p)) frag.appendChild(document.createTextNode(p));
              else {
                const w = document.createElement('span');
                w.className = 'palavra';
                const i = document.createElement('span');
                i.textContent = p;
                w.appendChild(i);
                frag.appendChild(w);
              }
            });
            c.replaceWith(frag);
          } else if (c.nodeType === 1 && !(c as Element).classList.contains('sr-only') && (c as Element).tagName !== 'BR') andar(c);
        });
      };
      andar(el);
    };
    document.querySelectorAll('.titulo, .entrada__frase, .final__frase, .servico__nome, .etapa__titulo').forEach(dividir);

    // movimento extra: os objetos e textos inclinam levemente conforme a velocidade da rolagem
    const inclinar = gsap.quickTo(['.palco__obj', '.cap__fixo .bloco', '.servicos', '.alem'], 'skewY', { duration: 0.5, ease: 'power3' });
    const velocidade = ScrollTrigger.create({
      onUpdate: (self) => inclinar(gsap.utils.clamp(-4, 4, self.getVelocity() / -500)),
    });

    // parallax com o mouse (computador)
    const palcoEl = palco.current!;
    const mover = (ev: PointerEvent) => {
      palcoEl.style.setProperty('--mx', String(ev.clientX / window.innerWidth - 0.5));
      palcoEl.style.setProperty('--my', String(ev.clientY / window.innerHeight - 0.5));
    };
    if (window.matchMedia('(pointer: fine)').matches) window.addEventListener('pointermove', mover);

    const mm = gsap.matchMedia();
    mm.add({ desk: '(min-width: 900px)', mob: '(max-width: 899px)' }, (ctx) => {
      const { mob } = ctx.conditions as { desk: boolean; mob: boolean };
      const vh = window.innerHeight;
      const cap = (id: string) => document.querySelector<HTMLElement>(`[data-cap="${id}"]`)!;
      /** posição na linha do tempo (= pixels de rolagem) para uma fração da cena */
      const em = (id: string, f: number) => {
        const c = cap(id);
        const vao = Math.max(1, c.offsetHeight - vh);
        return c.offsetTop + f * vao;
      };
      const dur = (id: string, a: number, b: number) => em(id, b) - em(id, a);
      const q = (sel: string) => gsap.utils.toArray<HTMLElement>(`[data-el="${sel}"]`);
      const total = ScrollTrigger.maxScroll(window);

      const root = document.documentElement;
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { start: 0, end: () => ScrollTrigger.maxScroll(window), scrub: mob ? 0.35 : 0.45, invalidateOnRefresh: true },
        onUpdate: aplicar,
      });
      tl.set({}, {}, total); // duração = altura rolável

      const cor = (id: string, a: number, b: number, fundo: string, tinta: string) =>
        tl.to(root, { '--palco': fundo, '--tinta': tinta, duration: dur(id, a, b) }, em(id, a));

      // Posições-base (centro da tela)
      const E = mob ? { x: '22vw', y: '-22vh', h: '26vh' } : { x: '20vw', y: '0vh', h: '60vh' };
      gsap.set('.palco__estatua', { height: E.h, x: E.x, y: '70vh', autoAlpha: 0, xPercent: -50, yPercent: -50 });
      // óculos: largura proporcional à estátua; partem da mão (quadro e03)
      const oW = mob ? '13.4vh' : '31vh';
      const oX0 = mob ? '21vw' : '18.5vw';
      const oY0 = mob ? '-18vh' : '9.5vh';
      gsap.set('.palco__oculos', { width: oW, x: oX0, y: oY0, xPercent: -50, yPercent: -50, autoAlpha: 0, rotation: 0 });
      gsap.set('.palco__megafone', { xPercent: -50, yPercent: -50, x: '-70vw', y: mob ? '-30vh' : '-26vh', rotation: -20, autoAlpha: 0 });
      gsap.set('.palco__coroa', { xPercent: -50, yPercent: -50, x: 0, y: '-80vh', autoAlpha: 0 });
      gsap.set('.palco__boca', { xPercent: -50, yPercent: -50, x: '70vw', y: mob ? '-26vh' : '-22vh', rotation: 18, autoAlpha: 0 });
      gsap.set('.palco__asterisco', { xPercent: -50, yPercent: -50, x: mob ? '30vw' : '-8vw', y: mob ? '-34vh' : '-30vh', autoAlpha: 0, scale: 0.6 });
      gsap.set('.palco__laptop', { autoAlpha: 0 });
      gsap.set('.palco__celular', { xPercent: -50, yPercent: -50, x: 0, y: '75vh', autoAlpha: 0 });
      gsap.set('.flash', { autoAlpha: 0 });

      /* ===== 01 · ENTRADA ===== */
      root.style.setProperty('--palco', CORES.marinho);
      root.style.setProperty('--tinta', CORES.offwhite);
      tl.set('.palco__filme', { autoAlpha: 0 }, 0);
      tl.fromTo(st, { quadroA: abertura.cenas.montagem[0] }, { quadroA: abertura.cenas.montagem[1], duration: dur('entrada', 0, 0.55) }, em('entrada', 0));
      tl.to('[data-el="c1-rolar"]', { autoAlpha: 0, y: 20, duration: dur('entrada', 0, 0.08) }, em('entrada', 0));
      tl.set('[data-el="c1-marca"]', { autoAlpha: 0 }, 0);
      tl.fromTo('[data-el="c1-frase"]', { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: dur('entrada', mob ? 0 : 0.5, mob ? 0.1 : 0.66), ease: 'power2.out' }, em('entrada', mob ? 0 : 0.5));
      tl.fromTo('[data-el="c1-veu"]', { autoAlpha: 0 }, { autoAlpha: 1, duration: dur('entrada', 0.45, 0.6) }, em('entrada', 0.45));
      tl.to('[data-el="c1-veu"]', { autoAlpha: 0, duration: dur('entrada', 0.8, 0.9) }, em('entrada', 0.8));
      tl.to(['[data-el="c1-marca"]', '[data-el="c1-frase"]'], { autoAlpha: 0, y: -40, duration: dur('entrada', 0.78, 0.88) }, em('entrada', 0.78));
      tl.to('.palco__abertura', { autoAlpha: 0, duration: dur('entrada', 0.8, 0.88) }, em('entrada', 0.8));
      cor('entrada', 0.79, 0.8, CORES.offwhite, CORES.marinho);

      /* ===== 02 · A ESTÁTUA GANHA VIDA ===== */
      tl.to('.palco__estatua', { y: E.y, autoAlpha: 1, duration: em('estatua', 0.08) - em('entrada', 0.95), ease: 'power2.out' }, em('entrada', 0.95));
      tl.to('.palco__megafone', { x: mob ? '-30vw' : '-34vw', rotation: -8, autoAlpha: 1, duration: em('estatua', 0.08) - em('entrada', 0.9), ease: 'power2.out' }, em('entrada', 0.9));
      tl.to('.palco__asterisco', { autoAlpha: 1, scale: 1, rotation: 90, duration: dur('estatua', 0, 0.15) }, em('estatua', 0));
      tl.fromTo('[data-el="c2-texto"]', { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: em('estatua', 0.04) - em('entrada', 0.88), ease: 'power2.out' }, em('entrada', 0.88));
      cor('estatua', 0.1, 0.5, CORES.rosa, CORES.marinho);
      // 1. move a cabeça
      tl.to('.palco__estatua', { rotation: -3.5, duration: dur('estatua', 0.16, 0.24), ease: 'sine.inOut' }, em('estatua', 0.16));
      // 2. tira os óculos (quadros 0→3)
      tl.fromTo(st, { estatua: 0 }, { estatua: 3, duration: dur('estatua', 0.24, 0.44), ease: 'none' }, em('estatua', 0.24));
      tl.to('.palco__estatua', { rotation: 0, duration: dur('estatua', 0.3, 0.44), ease: 'sine.inOut' }, em('estatua', 0.3));
      // 3–5. pisca, olha para o visitante e deixa os óculos escaparem
      tl.to(st, { estatua: 4, duration: dur('estatua', 0.44, 0.47) }, em('estatua', 0.44));
      tl.set('.palco__oculos', { autoAlpha: 1 }, em('estatua', 0.45));
      tl.to(st, { estatua: 5, duration: dur('estatua', 0.56, 0.58) }, em('estatua', 0.56));
      tl.to('.palco__oculos', { y: mob ? '16vh' : '30vh', x: mob ? '4vw' : '6vw', rotation: -28, duration: dur('estatua', 0.46, 0.85), ease: 'power1.in' }, em('estatua', 0.46));
      // a câmera acompanha a queda: estátua e megafone sobem para fora
      tl.to('.palco__estatua', { y: '-95vh', duration: dur('estatua', 0.72, 1), ease: 'power1.in' }, em('estatua', 0.72));
      tl.to(['.palco__megafone', '.palco__asterisco'], { y: '-90vh', autoAlpha: 0, duration: dur('estatua', 0.7, 0.95), ease: 'power1.in' }, em('estatua', 0.7));
      tl.to('[data-el="c2-texto"]', { autoAlpha: 0, y: -60, duration: dur('estatua', 0.86, 0.91) }, em('estatua', 0.86));
      tl.to('.palco__oculos', { y: mob ? '24vh' : '6vh', x: mob ? '0vw' : '20vw', rotation: -40, duration: dur('estatua', 0.85, 1), ease: 'sine.out' }, em('estatua', 0.85));
      cor('estatua', 0.91, 0.915, CORES.noite, CORES.offwhite);

      /* ===== 03 · COMPORTAMENTO (a queda atravessa a rede) ===== */
      tl.to('.palco__brilhos', { autoAlpha: 1, duration: dur('comportamento', 0, 0.12) }, em('comportamento', 0));
      tl.to('.palco__oculos', { rotation: 200, rotationX: 25, scale: 0.9, duration: dur('comportamento', 0, 0.9), ease: 'none' }, em('comportamento', 0));
      // no celular a rede ocupa a tela toda: os óculos saem de cena e voltam para cair no notebook
      if (mob) {
        tl.to('.palco__oculos', { autoAlpha: 0, duration: dur('comportamento', 0, 0.05) }, em('comportamento', 0));
        tl.to('.palco__oculos', { autoAlpha: 1, duration: dur('comportamento', 0.9, 0.95) }, em('comportamento', 0.9));
      }
      tl.fromTo('[data-el="c3-texto"]', { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: em('comportamento', 0.04) - em('estatua', 0.915), ease: 'power2.out' }, em('estatua', 0.915));
      const linha = document.querySelector<SVGPathElement>('[data-el="c3-linha"]');
      if (linha) {
        const L = linha.getTotalLength();
        tl.fromTo(linha, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: dur('comportamento', 0.15, 0.75) }, em('comportamento', 0.15));
      }
      q('c3-conceito').forEach((el, i) => {
        tl.fromTo(el, { autoAlpha: 0, y: 30, scale: 0.9 }, { autoAlpha: 1, y: 0, scale: 1, duration: dur('comportamento', 0, 0.08), ease: 'back.out(1.6)' }, em('comportamento', 0.18 + i * 0.09));
      });
      // o mundo "sobe" enquanto os óculos caem
      tl.to('.mapa-rede', { y: mob ? '-6vh' : '-10vh', duration: dur('comportamento', 0.1, 1) }, em('comportamento', 0.1));
      tl.to(['[data-el="c3-texto"]', '.mapa-rede'], { autoAlpha: 0, duration: dur('comportamento', 0.93, 1) }, em('comportamento', 0.93));
      tl.to('.palco__brilhos', { autoAlpha: 0, duration: dur('comportamento', 0.88, 1) }, em('comportamento', 0.88));
      cor('comportamento', 0.975, 0.98, CORES.creme, CORES.marinho);
      // óculos seguem caindo rumo ao notebook
      tl.to('.palco__oculos', { y: mob ? '30vh' : '26vh', x: mob ? '0vw' : '24vw', rotation: 352, rotationX: 0, scale: 0.55, duration: dur('comportamento', 0.9, 1), ease: 'power1.in' }, em('comportamento', 0.9));

      /* ===== 04 · O NOTEBOOK GANHA VIDA ===== */
      tl.call(garantirLaptop, [], em('comportamento', 0.4));
      const lx = mob ? 0 : 1.45;
      tl.to(st, { lapOpac: 1, duration: dur('notebook', 0, 0.06) }, em('notebook', 0));
      tl.to('.palco__laptop', { autoAlpha: 1, duration: dur('notebook', 0, 0.06) }, em('notebook', 0));
      tl.fromTo(st.lap, { y: -3, giro: -0.9, x: lx }, { y: mob ? -0.7 : -0.45, giro: -0.4, x: lx, duration: dur('notebook', 0, 0.14), ease: 'power2.out', immediateRender: false }, em('notebook', 0));
      // os óculos pousam na tampa e se dissolvem quando ela abre
      tl.to('.palco__oculos', { y: mob ? '26vh' : '12vh', duration: dur('notebook', 0.04, 0.1), ease: 'bounce.out' }, em('notebook', 0.04));
      tl.to('.palco__oculos', { autoAlpha: 0, scale: 0.4, y: mob ? '22vh' : '6vh', duration: dur('notebook', 0.1, 0.14) }, em('notebook', 0.1));
      tl.to(st.lap, { abertura: 1, giro: -0.22, duration: dur('notebook', 0.15, 0.27), ease: 'power2.inOut' }, em('notebook', 0.15));
      tl.to(st.lap, { brilho: 1, duration: dur('notebook', 0.22, 0.3) }, em('notebook', 0.22));
      tl.fromTo('[data-el="c4-abertura"]', { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: dur('notebook', 0, 0.05) }, em('notebook', 0.01));
      tl.to('[data-el="c4-abertura"]', { autoAlpha: 0, y: -40, duration: dur('notebook', 0.27, 0.31) }, em('notebook', 0.27));
      const passo = 0.66 / servicos.length;
      q('c4-servico').forEach((el, i) => {
        const a = 0.33 + i * passo;
        tl.set(st, { tela: i + 1 }, em('notebook', a));
        tl.fromTo(el, { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: dur('notebook', a, a + passo * 0.3), ease: 'power2.out' }, em('notebook', a));
        if (i < servicos.length - 1) tl.to(el, { autoAlpha: 0, y: -50, duration: dur('notebook', a + passo * 0.78, a + passo * 0.95) }, em('notebook', a + passo * 0.78));
      });
      tl.to(st.lap, { giro: 0.28, duration: dur('notebook', 0.33, 1), ease: 'sine.inOut' }, em('notebook', 0.33));

      /* ===== 05 · O UNIVERSO DA ESTRATÉGIA ===== */
      tl.to(q('c4-servico').slice(-1), { autoAlpha: 0, y: -50, duration: dur('notebook', 0.93, 0.98) }, em('notebook', 0.93));
      tl.to('.palco__laptop', { autoAlpha: 0, duration: dur('notebook', 0.93, 0.98) }, em('notebook', 0.93));
      tl.to(st.lap, { escala: 0.42, x: mob ? 0 : 2.9, y: mob ? -1.6 : -1.45, giro: 0.5, duration: dur('estrategia', 0, 0.14), ease: 'power2.inOut' }, em('estrategia', 0));
            tl.to('.palco__brilhos', { autoAlpha: 0.7, duration: dur('estrategia', 0.04, 0.16) }, em('estrategia', 0.04));
      tl.fromTo('[data-el="c5-titulo"]', { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: dur('estrategia', 0, 0.06) }, em('estrategia', 0));
      const fio = document.querySelector<SVGPathElement>('[data-el="c5-fio"]');
      if (fio) {
        const L = fio.getTotalLength();
        tl.fromTo(fio, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: dur('estrategia', 0.1, 0.5) }, em('estrategia', 0.1));
      }
      q('c5-etapa').forEach((el, i) => {
        tl.fromTo(el, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: dur('estrategia', 0, 0.05), ease: 'power2.out' }, em('estrategia', 0.12 + i * 0.065));
      });
      tl.to(['[data-el="c5-titulo"]', '[data-el="c5-construcao"]'], { autoAlpha: 0, y: -40, duration: dur('estrategia', 0.57, 0.62) }, em('estrategia', 0.57));
      tl.fromTo('[data-el="c5-alem"]', { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: dur('estrategia', 0.62, 0.68) }, em('estrategia', 0.62));
      q('c5-ponto').forEach((el, i) => {
        tl.fromTo(el, { autoAlpha: 0, y: 24, rotation: i % 2 ? 3 : -3 }, { autoAlpha: 1, y: 0, rotation: 0, duration: dur('estrategia', 0, 0.04), ease: 'back.out(1.7)' }, em('estrategia', 0.66 + i * 0.03));
      });
      tl.to(q('c5-ponto'), { autoAlpha: 0, y: -20, stagger: dur('estrategia', 0, 0.006), duration: dur('estrategia', 0.84, 0.88) }, em('estrategia', 0.84));
      tl.to('[data-el="c5-alem"]', { y: mob ? '-10vh' : '-26vh', duration: dur('estrategia', 0.86, 0.94), ease: 'power2.inOut' }, em('estrategia', 0.86));
      tl.to('[data-el="c5-alem"]', { autoAlpha: 0, y: '-40vh', duration: temWebgl ? dur('portfolio', 0.06, 0.1) : dur('estrategia', 0.97, 1) }, temWebgl ? em('portfolio', 0.06) : em('estrategia', 0.97));
      tl.to('.palco__brilhos', { autoAlpha: 0, duration: dur('estrategia', 0.86, 0.92) }, em('estrategia', 0.86));
      cor('estrategia', 0.955, 0.96, CORES.marinho, CORES.offwhite);
      // o notebook volta, aberto, para a câmera entrar na tela
      tl.set(st, { tela: 7 }, em('estrategia', 0.92));
      tl.to(st.lap, { escala: mob ? 0.85 : 0.85, x: 0, y: mob ? -1.1 : -0.75, giro: 0, inclinacao: 0.18, duration: dur('estrategia', 0.92, 1), ease: 'power2.out' }, em('estrategia', 0.92));
      tl.to('.palco__laptop', { autoAlpha: 1, duration: dur('estrategia', 0.92, 0.97) }, em('estrategia', 0.92));

      /* ===== 06 · PORTFÓLIO (dentro da tela) ===== */
      tl.to(st.lap, { mergulho: 1, duration: dur('portfolio', 0.01, 0.11), ease: 'power2.in' }, em('portfolio', 0.01));
      const ci = temWebgl ? 0.1 : 0;
      tl.fromTo('[data-el="c6-cinema"]', { autoAlpha: 0, scale: 0.86 }, { autoAlpha: 1, scale: 1, duration: dur('portfolio', ci, ci + 0.08), ease: 'power2.out' }, em('portfolio', ci));
      tl.to('.palco__laptop', { autoAlpha: 0, duration: dur('portfolio', 0.1, 0.12) }, em('portfolio', 0.1));
      tl.to(st, { lapOpac: 0, duration: dur('portfolio', 0.1, 0.12) }, em('portfolio', 0.1));
      const n = videos.length;
      tl.set(st, { projeto: -1 }, em('portfolio', 0));
      tl.set(st, { projeto: 0 }, em('portfolio', 0.1));
      if (n > 1) {
        tl.to('[data-el="c6-trilho"]', { xPercent: (-100 * (n - 1)) / n, duration: dur('portfolio', 0.24, 0.66), ease: 'power1.inOut' }, em('portfolio', 0.24));
        tl.to(st, { projeto: n - 1, duration: dur('portfolio', 0.24, 0.66) }, em('portfolio', 0.24));
      }
      tl.to('[data-el="c6-cinema"]', { autoAlpha: 0, scale: 0.94, duration: dur('portfolio', 0.73, 0.78) }, em('portfolio', 0.73));
      tl.set(st, { projeto: -1 }, em('portfolio', 0.78));
      cor('portfolio', 0.78, 0.785, CORES.rosa, CORES.marinho);

      /* ===== 07 · CONTATO: os elementos se reúnem ===== */
      const c7 = cap('contato');
      const t7a = em('portfolio', 0.79); // cinema já saiu
      const t7b = Math.max(t7a + vh * 0.2, em('portfolio', 1));
      const t7c = c7.offsetTop + Math.min(c7.offsetHeight * 0.45, vh * 0.9);
      tl.to('.palco__coroa', { x: mob ? '27vw' : '-19vw', y: mob ? '-17vh' : '-31vh', scale: mob ? 0.7 : 1, rotation: mob ? 12 : -10, autoAlpha: 1, duration: t7b - t7a, ease: 'bounce.out' }, t7a);
      tl.to('.palco__megafone', { x: mob ? '-34vw' : '-38vw', y: mob ? '-31vh' : '-27vh', rotation: -10, autoAlpha: 1, duration: t7b - t7a, ease: 'power2.out' }, t7a);
      tl.to('.palco__boca', { x: mob ? '34vw' : '38vw', y: mob ? '-31vh' : '-25vh', rotation: 6, autoAlpha: 1, duration: t7b - t7a, ease: 'power2.out' }, t7a);
      // saem depressa para o título e o formulário subirem livres
      const t7d = t7b + vh * 0.06;
      const saida = Math.min(vh * 0.28, t7c - t7d);
      tl.to('.palco__coroa', { y: '-100vh', autoAlpha: 0, duration: saida, ease: 'power1.in' }, t7d);
      tl.to('.palco__megafone', { y: '-92vh', autoAlpha: 0, duration: saida, ease: 'power1.in' }, t7d);
      tl.to('.palco__boca', { y: '-90vh', autoAlpha: 0, duration: saida, ease: 'power1.in' }, t7d);

      /* o celular entra, mira o visitante e dispara o flash */
      if (temWebgl) {
        tl.call(garantirCelular, [], em('portfolio', 0.5));
        const pc = (f: number) => em('portfolio', f);
        tl.to(st, { celOpac: 1, duration: pc(0.84) - t7a }, t7a);
        tl.to('.palco__celular', { y: mob ? '-25vh' : '-24vh', autoAlpha: 1, duration: pc(0.9) - t7a, ease: 'power3.out' }, t7a);
        tl.to(st.cel, { giro: Math.PI, inclinacao: 0.05, rolagem: 0, duration: pc(0.9) - t7a, ease: 'power2.out' }, t7a);
        // pré-flash curtinho, depois o disparo que estoura a tela
        tl.to(st.cel, { flash: 0.4, duration: pc(0.925) - pc(0.915) }, pc(0.915));
        tl.to(st.cel, { flash: 0, duration: pc(0.935) - pc(0.925) }, pc(0.925));
        tl.to(st.cel, { flash: 1, duration: pc(0.955) - pc(0.945), ease: 'power4.in' }, pc(0.945));
        tl.to('.flash', { autoAlpha: 1, duration: pc(0.955) - pc(0.945), ease: 'power4.in' }, pc(0.945));
        tl.to(st.cel, { flash: 0, duration: pc(0.985) - pc(0.955), ease: 'power2.out' }, pc(0.955));
        tl.to('.flash', { autoAlpha: 0, duration: pc(0.99) - pc(0.955), ease: 'power2.out' }, pc(0.955));
        // vira e mostra a foto na tela
        tl.to(st.cel, { giro: 0.12, tela: 1, duration: t7b - pc(0.96), ease: 'power2.inOut' }, pc(0.96));
        tl.to('.palco__celular', { y: '-100vh', autoAlpha: 0, duration: vh * 0.22, ease: 'power1.in' }, t7b + vh * 0.03);
        tl.to(st, { celOpac: 0, duration: vh * 0.01 }, t7b + vh * 0.26);
      }

      /* ===== 08 · ENCERRAMENTO ===== */
      tl.call(() => seq.carregar(filme.cenas.final), [], t7a);
      cor('final', -0.3, -0.29, CORES.marinho, CORES.offwhite);
      tl.fromTo(st, { quadro: filme.cenas.final[0] }, { quadro: filme.cenas.final[1], duration: dur('final', 0, 0.85), immediateRender: false }, em('final', 0));
      tl.to('.palco__filme', { autoAlpha: 1, duration: em('final', 0.04) - (em('final', 0) - vh * 0.18) }, em('final', 0) - vh * 0.18);
      tl.fromTo('[data-el="c8-centro"]', { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, duration: dur('final', 0, 0.1), ease: 'power2.out' }, em('final', 0) - vh * 0.1);
      tl.fromTo('[data-el="c8-frase"]', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: dur('final', 0.2, 0.32) }, em('final', 0.2));

      // ---- Palavras: cada título sobe palavra por palavra quando o bloco aparece ----
      const palavras = (sel: string, pos: number, d: number) => {
        const alvos = gsap.utils.toArray<HTMLElement>(`${sel} .palavra > span`);
        if (alvos.length) tl.fromTo(alvos, { yPercent: 115, rotation: 4 }, { yPercent: 0, rotation: 0, stagger: d / alvos.length / 1.6, duration: d / 1.8, ease: 'expo.out', immediateRender: false }, pos);
      };
      palavras('[data-el="c1-frase"]', em('entrada', mob ? 0 : 0.5), dur('entrada', 0, 0.18));
      palavras('[data-el="c2-texto"]', em('entrada', 0.88), em('estatua', 0.08) - em('entrada', 0.88));
      palavras('[data-el="c3-texto"]', em('estatua', 0.915), em('comportamento', 0.1) - em('estatua', 0.915));
      palavras('[data-el="c4-abertura"]', em('notebook', 0), dur('notebook', 0, 0.08));
      q('c4-servico').forEach((el, i) => palavras(`[data-el="c4-servico"]:nth-child(${i + 1})`, em('notebook', 0.33 + i * passo), dur('notebook', 0, passo * 0.35)));
      palavras('[data-el="c5-titulo"]', em('estrategia', 0), dur('estrategia', 0, 0.1));
      palavras('[data-el="c5-alem"]', em('estrategia', 0.62), dur('estrategia', 0, 0.08));
      palavras('[data-el="c8-frase"]', em('final', 0.2), dur('final', 0, 0.16));
      palavras('#titulo-contato', em('contato', 0) - vh * 0.95, vh * 0.25);
      // itens das listas entram em cascata
      q('c4-servico').forEach((el, i) => {
        const itens = el.querySelectorAll('.servico__itens li');
        tl.fromTo(itens, { autoAlpha: 0, x: -24 }, { autoAlpha: 1, x: 0, stagger: dur('notebook', 0, passo * 0.04), duration: dur('notebook', 0, passo * 0.25), ease: 'power3.out', immediateRender: false }, em('notebook', 0.33 + i * passo + passo * 0.08));
      });

      // ---- Varridas: a pincelada dourada atravessa a tela nas viradas de cena ----
      const varrer = (pos: number) =>
        tl.fromTo('.palco__varrida', { x: '-140vw', y: '0vh', rotation: -14, autoAlpha: 1, scale: mob ? 1.6 : 1 }, { x: '140vw', y: '-6vh', rotation: -4, duration: vh * 0.8, ease: 'power2.inOut', immediateRender: false }, pos);
      void varrer;
      gsap.set('.palco__varrida', { x: '-140vw', autoAlpha: 0 });

      aplicar();
      return () => {
        tl.kill();
      };
    });

    const aoRedimensionar = () => {
      seqA.redimensionar();
      seq.redimensionar();
      laptop?.redimensionar();
      celular?.redimensionar();
    };
    window.addEventListener('resize', aoRedimensionar);
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);
    document.fonts?.ready.then(refresh);

    return () => {
      window.removeEventListener('resize', aoRedimensionar);
      window.removeEventListener('pointermove', mover);
      velocidade.kill();
      window.removeEventListener('load', refresh);
      mm.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
      laptop?.destruir();
      celular?.destruir();
      document.documentElement.classList.remove('com-palco');
    };
  }, []);

  return (
    <>
    <div ref={palco} className="palco" aria-hidden="true">
      <canvas ref={aberturaCanvas} className="palco__abertura" />
      <canvas ref={filmeCanvas} className="palco__filme" />
      <div className="palco__vinheta" />
      <div className="palco__brilhos" />
      <canvas ref={laptopCanvas} className="palco__laptop" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <div className="palco__obj palco__estatua">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={estatuaA} src={asset(`${estatua.pasta}/e00.webp`)} alt="" width={386} height={414} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={estatuaB} src={asset(`${estatua.pasta}/e01.webp`)} alt="" width={386} height={414} style={{ opacity: 0 }} />
      </div>
      <div className="palco__obj palco__oculos">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="ocioso ocioso--oculos" src={asset(`${estatua.pasta}/${estatua.oculos}.webp`)} alt="" width={421} height={170} />
      </div>
      <div className="palco__obj palco__megafone">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="ocioso ocioso--megafone" src={asset('/images/elementos/megafone.webp')} alt="" width={394} height={388} />
      </div>
      <div className="palco__obj palco__coroa">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="ocioso ocioso--coroa" src={asset('/images/elementos/coroa.webp')} alt="" width={298} height={203} />
      </div>
      <div className="palco__obj palco__celular">
        <canvas ref={celularCanvas} />
      </div>
      <div className="palco__obj palco__boca">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="ocioso ocioso--boca" src={asset('/images/elementos/boca-cursor.webp')} alt="" width={342} height={340} />
      </div>
      <div className="palco__obj palco__asterisco">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="ocioso ocioso--asterisco" src={asset('/images/elementos/asterisco.webp')} alt="" width={136} height={155} />
      </div>
      {/* pincelada dourada que varre a tela nas viradas de cena */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="palco__varrida" src={asset('/images/elementos/pincelada-dourada-1.webp')} alt="" width={651} height={181} />
      <div className="palco__grao" />
    </div>
    {/* o clarão do flash do celular, por cima de tudo por um instante */}
    <div className="flash" aria-hidden="true" />
    </>
  );
}
