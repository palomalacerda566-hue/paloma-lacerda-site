'use client';

import { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { asset } from '@/config/site';
import { filme } from '@/config/midia';
import { servicos } from '@/chapters/Capitulos';
import { FrameSequence } from './FrameSequence';
import type { Laptop3D } from './Laptop3D';
import type { Celular3D } from './Celular3D';

/**
 * Animações que tocam sozinhas quando cada parte aparece na tela.
 * A rolagem é a normal do navegador: ninguém precisa "empurrar" a animação com o dedo.
 * Cada cena toca uma vez; os textos entram com um leve deslize.
 */
export default function Animacoes() {
  useEffect(() => {
    const raiz = document.documentElement;
    const reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const limpar: (() => void)[] = [];

    if (reduzido) {
      raiz.classList.add('movimento-reduzido');
      return () => raiz.classList.remove('movimento-reduzido');
    }
    raiz.classList.add('anima');
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });

    const leve = window.matchMedia('(max-width: 899px)').matches || (navigator.hardwareConcurrency || 8) <= 4;
    const temWebgl = (() => {
      try {
        const c = document.createElement('canvas');
        return !!(c.getContext('webgl2') || c.getContext('webgl'));
      } catch {
        return false;
      }
    })();
    if (!temWebgl) raiz.classList.add('sem-3d');

    /** Chama `fn` uma vez quando o elemento entra na tela (fração `limiar` visível). */
    const aoAparecer = (el: Element | null, fn: () => void, limiar = 0.15) => {
      if (!el) return;
      const io = new IntersectionObserver(
        (es) => {
          if (es.some((e) => e.isIntersecting)) {
            io.disconnect();
            fn();
          }
        },
        { threshold: limiar },
      );
      io.observe(el);
      limpar.push(() => io.disconnect());
    };
    /** Avisa quando o elemento entra e sai da tela (para tocar/pausar). */
    const aoVer = (el: Element | null, fn: (visivel: boolean) => void, margem = '0px') => {
      if (!el) return;
      const io = new IntersectionObserver((es) => fn(es[0].isIntersecting), { rootMargin: margem });
      io.observe(el);
      limpar.push(() => io.disconnect());
    };

    /* ---------- textos: entram ao aparecer ---------- */
    const ioTextos = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('visivel');
            ioTextos.unobserve(e.target);
          }
        }),
      { threshold: 0, rootMargin: '0px 0px -4% 0px' },
    );
    document.querySelectorAll('.revela').forEach((el) => ioTextos.observe(el));
    limpar.push(() => ioTextos.disconnect());

    /* ---------- 01 · abertura: o vídeo da identidade toca uma vez e para no quadro final ---------- */
    const abertura = document.querySelector<HTMLVideoElement>('[data-el="video-abertura"]');
    const imagemAbertura = document.querySelector<HTMLImageElement>('.entrada__imagem');
    const mostrarIdentidade = () => gsap.to(imagemAbertura, { autoAlpha: 1, duration: 0.8, ease: 'power2.out' });
    if (abertura) {
      gsap.set(imagemAbertura, { autoAlpha: 0 });
      abertura.addEventListener('ended', mostrarIdentidade, { once: true });
      abertura.play().catch(() => gsap.set(imagemAbertura, { autoAlpha: 1 }));
    }

    /* ---------- 01b · a abertura recua um pouco enquanto a página sobe ---------- */
    gsap.to('.entrada__midia', {
      scale: 0.9,
      y: -30,
      ease: 'none',
      scrollTrigger: { trigger: '.sec--entrada', start: 'top top', end: 'bottom top', scrub: 0.5 },
    });

    /* ---------- 02 · a estátua tira os óculos conforme a página rola (sem prender a tela) ---------- */
    const cenaEstatua = document.querySelector('[data-cena="estatua"]');
    const quadros = gsap.utils.toArray<HTMLImageElement>('.estatua__quadro');
    gsap.set(quadros, { autoAlpha: 0 });
    gsap.set(quadros[0], { autoAlpha: 1 });
    // a estátua puxa os óculos até soltá-los (o instante em que ela fica no meio da tela)
    const tlEstatua = gsap.timeline({
      scrollTrigger: { trigger: '.estatua', start: 'top 80%', end: 'center 50%', scrub: 0.5 },
      defaults: { ease: 'none' },
    });
    for (let i = 1; i <= 3; i++) {
      tlEstatua.to(quadros[i], { autoAlpha: 1, duration: 0.5 }, i);
      tlEstatua.set(quadros[i - 1], { autoAlpha: 0 }, i + 0.5);
    }
    tlEstatua.set(quadros[4], { autoAlpha: 1 }, 4);
    tlEstatua.set(quadros[3], { autoAlpha: 0 }, 4);
    tlEstatua.to(quadros[5], { autoAlpha: 1, duration: 0.5 }, 4.3);

    /* ---------- 03 · a rede se desenha com a rolagem; os óculos giram no centro ---------- */
    const cenaRede = document.querySelector('[data-cena="rede"]');
    const linhaRede = document.querySelector<SVGPathElement>('.rede path');
    const conceitos = gsap.utils.toArray<HTMLElement>('.conceito');
    gsap.set(linhaRede, { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.set(conceitos, { autoAlpha: 0, scale: 0.7 });
    const tlRede = gsap.timeline({
      scrollTrigger: { trigger: '.mapa-rede', start: 'top 90%', end: 'center 45%', scrub: 0.6 },
    });
    tlRede.to(linhaRede, { strokeDashoffset: 0, duration: 2, ease: 'none' }, 0);
    conceitos.forEach((c, i) => tlRede.to(c, { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'back.out(2)' }, 0.25 + i * 0.3));
    /* ---------- os óculos caem pelas páginas: da estátua até o centro da rede, onde ficam girando ----------
       Ficam presos à tela enquanto a página passa por trás: a sensação é de que caem atravessando as seções.
       Passam por trás dos textos (camada de baixo), nunca por cima das letras. */
    const viajante = document.querySelector<HTMLImageElement>('.viajante');
    const mob = window.matchMedia('(max-width: 899px)').matches;
    type Ponto = { s: number; x: number; y: number; w: number };
    let rota: Ponto[] = [];
    let chegou = 0;
    const doc = (el: Element | null, fx: number, fy: number, fw: number) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width * fx, y: r.top + window.scrollY + r.height * fy, w: r.width * fw, h: r.height };
    };
    const montarRota = () => {
      const vh = window.innerHeight;
      const a = doc(document.querySelector('.estatua'), 0.47, 0.62, 0.58);
      const b = doc(document.querySelector('.mapa-rede'), 0.5, 0.5, 0.34);
      if (!a || !b) return;
      const est = document.querySelector('.estatua')!.getBoundingClientRect();
      // cada parada acontece quando o objeto dela está no meio da tela
      const sA = est.top + window.scrollY + est.height / 2 - vh / 2;
      const sB = b.y - vh / 2;
      rota = [
        { s: sA, x: a.x, y: a.y, w: a.w },
        { s: sB, x: b.x, y: b.y, w: b.w },
      ];
    };
    const mover = () => {
      if (!viajante || rota.length < 2) return;
      const s = window.scrollY;
      const [A, B] = rota;
      let x: number, y: number, w: number, giro: number, alfa = 1;
      const vw = window.innerWidth;
      // no celular é uma coluna só: entre uma parada e outra os óculos continuam caindo
      // pela beirada direita, pequenos e girando, por baixo dos textos; depois voltam ao centro
      const pelaLateral = (P: Ponto, Q: Ponto, t: number) => {
        const vh = window.innerHeight;
        const beira = { x: vw - 30, y: s + vh * 0.5, w: 52 };
        const ida = gsap.parseEase('power2.inOut')(gsap.utils.clamp(0, 1, t / 0.18));
        const volta = gsap.parseEase('power2.inOut')(gsap.utils.clamp(0, 1, (t - 0.82) / 0.18));
        const yP = P.y + (s - P.s); // P parado na tela
        const yQ = Q.y - (Q.s - s); // Q parado na tela
        if (t < 0.5) return { x: P.x + (beira.x - P.x) * ida, y: yP + (beira.y + Math.sin(t * 14) * 10 - yP) * ida, w: P.w + (beira.w - P.w) * ida };
        return { x: beira.x + (Q.x - beira.x) * volta, y: beira.y + Math.sin(t * 14) * 10 + (yQ - beira.y - Math.sin(t * 14) * 10) * volta, w: beira.w + (Q.w - beira.w) * volta };
      };
      if (mob && s > A.s && s < B.s - 4) {
        const t = (s - A.s) / (B.s - A.s);
        const p = pelaLateral(A, B, t);
        chegou = 0;
        gsap.set(viajante, { x: p.x - p.w / 2, y: p.y - s - (p.w * 170) / 421 / 2, width: p.w, rotation: (t * 540) % 360, autoAlpha: 1 });
        return;
      }
      if (s <= A.s) {
        alfa = 0;
        ({ x, y, w } = A);
        giro = 0;
        chegou = 0;
      } else if (s < B.s - 4) {
        const t = (s - A.s) / (B.s - A.s);
        // no computador muda de coluna rápido, no vão entre as seções, para não cruzar textos
        const tx = mob ? t : gsap.utils.clamp(0, 1, (t - 0.45) / 0.2);
        x = A.x + (B.x - A.x) * gsap.parseEase('sine.inOut')(tx);
        y = A.y + (B.y - A.y) * t + Math.sin(t * Math.PI) * 40;
        w = A.w + (B.w - A.w) * t;
        giro = t * 540;
        chegou = 0;
      } else {
        // chegou ao centro da rede: fica ali, girando sem parar, e sobe junto com a página
        if (!chegou) chegou = performance.now();
        ({ x, y, w } = B);
        giro = 540 + ((performance.now() - chegou) / 1000) * 110;
      }
      gsap.set(viajante, { x: x - w / 2, y: y - s - (w * 170) / 421 / 2, width: w, rotation: giro % 360, autoAlpha: alfa });
    };
    if (viajante) {
      montarRota();
      ScrollTrigger.create({ start: 0, end: 'max', onUpdate: mover, onRefresh: () => (montarRota(), mover()) });
      // o giro contínuo no centro da rede depende do tempo, não só da rolagem
      const girar = () => {
        if (!chegou || rota.length < 2) return;
        const y = rota[1].y - window.scrollY;
        if (y > -200 && y < window.innerHeight + 200) mover();
      };
      gsap.ticker.add(girar);
      limpar.push(() => gsap.ticker.remove(girar));
      window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
      mover();
    }

    /* ---------- 04 · o notebook abre e passa pelos serviços ---------- */
    const cenaNotebook = document.querySelector('[data-cena="notebook"]');
    const canvasNotebook = document.querySelector<HTMLCanvasElement>('.notebook__canvas');
    const cartoes = gsap.utils.toArray<HTMLElement>('.servico');
    let laptop: Laptop3D | null = null;
    let giroServicos: number | undefined;
    if (temWebgl && canvasNotebook) {
      aoVer(
        cenaNotebook,
        (v) => {
          if (v && !laptop) {
            import('./Laptop3D').then(({ Laptop3D }) => {
              if (laptop) return;
              try {
                laptop = new Laptop3D(canvasNotebook, leve);
              } catch {
                raiz.classList.add('sem-3d');
                return;
              }
              Object.assign(laptop.estado, { abertura: 0, brilho: 0, giro: -0.6, inclinacao: 0.22, y: -0.55, escala: 1.15, mergulho: 0, x: 0 });
              laptop.setConteudo({ tipo: 'marca' });
              laptop.setVisivel(!!cenaNotebook && cenaNotebook.getBoundingClientRect().top < window.innerHeight);
              const l = laptop;
              gsap.timeline({ scrollTrigger: { trigger: '.notebook', start: 'top 85%', end: 'center 50%', scrub: 0.6 } })
                .to(l.estado, { abertura: 1, giro: -0.25, duration: 1, ease: 'none' })
                .to(l.estado, { brilho: 1, duration: 0.4 }, 0.6);
              ScrollTrigger.refresh();
              let atual = -1;
              const proximo = () => {
                atual = (atual + 1) % servicos.length;
                const s = servicos[atual];
                l.setConteudo({ tipo: 'servico', numero: s.numero, nome: s.nome.toUpperCase(), sub: s.sub });
                cartoes.forEach((c, i) => c.classList.toggle('is-ativo', i === atual));
              };
              window.setTimeout(() => {
                proximo();
                giroServicos = window.setInterval(proximo, 3200);
              }, 1300);
              // no celular, quando a pessoa desliza os cartões, o notebook mostra o mesmo serviço
              const trilho = document.querySelector('.servicos');
              trilho?.addEventListener(
                'scroll',
                () => {
                  const t = trilho as HTMLElement;
                  const i = Math.round(t.scrollLeft / Math.max(1, (cartoes[0]?.offsetWidth || 1) + 14));
                  if (i !== atual && cartoes[i]) {
                    window.clearInterval(giroServicos);
                    atual = i - 1;
                    proximo();
                  }
                },
                { passive: true },
              );
            });
          }
        },
        '600px',
      );
      aoVer(cenaNotebook, (v) => laptop?.setVisivel(v));
    }

    /* ---------- 06 · os vídeos tocam só enquanto estão na tela ---------- */
    document.querySelectorAll<HTMLVideoElement>('[data-el="video-projeto"]').forEach((v) => {
      aoVer(v, (visivel) => {
        if (visivel) {
          if (v.preload === 'none') v.preload = 'auto';
          v.play().catch(() => {});
        } else v.pause();
      });
    });

    /* ---------- 07 · contato: o celular mira e dispara o flash ---------- */
    const cenaContato = document.querySelector('[data-cena="contato"]');
    const canvasCelular = document.querySelector<HTMLCanvasElement>('.foto__celular');
    const flash = document.querySelector<HTMLElement>('.flash');
    const objetos = gsap.utils.toArray<HTMLElement>('.foto__obj');
    gsap.set(objetos, { autoAlpha: 0, y: 30, scale: 0.8 });
    // os objetos do contato flutuam em velocidades diferentes enquanto a página rola
    gsap.to('.foto__obj--megafone', { y: -50, ease: 'none', scrollTrigger: { trigger: '.foto', start: 'top bottom', end: 'bottom top', scrub: 0.5 } });
    gsap.to('.foto__obj--boca', { y: -90, ease: 'none', scrollTrigger: { trigger: '.foto', start: 'top bottom', end: 'bottom top', scrub: 0.5 } });
    gsap.to('.foto__obj--coroa', { y: -30, ease: 'none', scrollTrigger: { trigger: '.foto', start: 'top bottom', end: 'bottom top', scrub: 0.5 } });
    let celular: Celular3D | null = null;
    let fotoPronta = false;
    aoAparecer(document.querySelector('.foto'), () => {
      gsap.to(objetos, { autoAlpha: 1, y: 0, scale: 1, duration: 0.7, stagger: 0.12, ease: 'back.out(1.8)' });
      if (!temWebgl || !canvasCelular) return;
      import('./Celular3D').then(({ Celular3D }) => {
        try {
          celular = new Celular3D(canvasCelular, leve, asset('/images/og-identidade.jpg'));
        } catch {
          return;
        }
        const c = celular;
        Object.assign(c.estado, { giro: Math.PI + 0.8, inclinacao: 0.12, rolagem: -0.08, flash: 0, tela: 0 });
        c.setVisivel(true);
        gsap.set(canvasCelular, { autoAlpha: 0, y: 40 });
        gsap.timeline({ delay: 0.1 })
          .to(canvasCelular, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out' })
          .to(c.estado, { giro: Math.PI, inclinacao: 0.05, rolagem: 0, duration: 0.9, ease: 'power2.out' }, 0)
          // pré-flash e o disparo
          .to(c.estado, { flash: 0.4, duration: 0.08 }, '+=0.25')
          .to(c.estado, { flash: 0, duration: 0.12 })
          .to(c.estado, { flash: 1, duration: 0.06, ease: 'power4.in' }, '+=0.18')
          .to(flash, { autoAlpha: 0.95, duration: 0.06, ease: 'power4.in' }, '<')
          .to(c.estado, { flash: 0, duration: 0.6, ease: 'power2.out' })
          .to(flash, { autoAlpha: 0, duration: 0.7, ease: 'power2.out' }, '<')
          // vira e mostra a foto que acabou de tirar
          .to(c.estado, { giro: 0.12, tela: 1, duration: 1.1, ease: 'power2.inOut' }, '-=0.3')
          .call(() => {
            fotoPronta = true;
            c.setVisivel(false);
            c.render();
          });
      });
    }, 0.2);
    aoVer(document.querySelector('.foto'), (v) => celular?.setVisivel(v && !fotoPronta));

    /* ---------- 08 · o filme final toca uma vez ---------- */
    const cenaFinal = document.querySelector('[data-cena="final"]');
    const canvasFinal = document.querySelector<HTMLCanvasElement>('.final__canvas');
    if (canvasFinal) {
      const seq = new FrameSequence(canvasFinal, filme);
      const [a, b] = filme.cenas.final;
      aoVer(cenaFinal, (v) => v && seq.carregar([a, b]), '400px');
      aoAparecer(cenaFinal, () => {
        const p = { i: a };
        gsap.to(p, { i: b, duration: 2, ease: 'power1.inOut', onUpdate: () => seq.desenhar(Math.round(p.i)) });
        gsap.to(canvasFinal, { autoAlpha: 1, duration: 0.4 });
      }, 0.2);
      const aoRedimensionar = () => seq.redimensionar();
      window.addEventListener('resize', aoRedimensionar);
      limpar.push(() => window.removeEventListener('resize', aoRedimensionar));
    }

    const redimensionar = () => {
      laptop?.redimensionar();
      celular?.redimensionar();
    };
    window.addEventListener('resize', redimensionar);

    return () => {
      limpar.forEach((f) => f());
      window.removeEventListener('resize', redimensionar);
      window.clearInterval(giroServicos);
      laptop?.destruir();
      celular?.destruir();
      raiz.classList.remove('anima');
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  return (
    <>
      <img className="viajante" src={asset('/quadros/estatua/oculos.webp')} alt="" aria-hidden="true" />
      <div className="flash" aria-hidden="true" />
    </>
  );
}
