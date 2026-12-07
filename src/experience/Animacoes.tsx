'use client';

import { useEffect } from 'react';
import { gsap } from 'gsap';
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
    if (abertura) {
      abertura.play().catch(() => {});
    }

    /* ---------- 02 · a estátua tira os óculos e eles caem ---------- */
    const cenaEstatua = document.querySelector('[data-cena="estatua"]');
    const quadros = gsap.utils.toArray<HTMLImageElement>('.estatua__quadro');
    const oculos = document.querySelector<HTMLImageElement>('.estatua__oculos');
    gsap.set(quadros, { autoAlpha: 0 });
    gsap.set(quadros[0], { autoAlpha: 1 });
    gsap.set(oculos, { autoAlpha: 0, xPercent: -50, yPercent: -50 });
    aoAparecer(cenaEstatua, () => {
      const tl = gsap.timeline({ delay: 0.1 });
      // os quatro primeiros quadros: a estátua puxa os óculos para baixo
      for (let i = 1; i <= 3; i++) {
        tl.to(quadros[i], { autoAlpha: 1, duration: 0.2, ease: 'none' }, i * 0.24);
        tl.set(quadros[i - 1], { autoAlpha: 0 }, i * 0.24 + 0.2);
      }
      // solta os óculos: a partir daqui eles são um objeto separado
      tl.set(quadros[4], { autoAlpha: 1 }, '+=0.1');
      tl.set(quadros[3], { autoAlpha: 0 }, '<');
      tl.set(oculos, { autoAlpha: 1 }, '<');
      tl.fromTo(oculos, { top: '62%', left: '47%', rotation: 0 }, { top: '104%', left: '58%', rotation: -14, duration: 0.9, ease: 'bounce.out' }, '<');
      tl.to(quadros[5], { autoAlpha: 1, duration: 0.25 }, '<0.35');
    });

    /* ---------- 03 · a rede do comportamento se desenha ---------- */
    const cenaRede = document.querySelector('[data-cena="rede"]');
    const linhaRede = document.querySelector<SVGPathElement>('.rede path');
    const conceitos = gsap.utils.toArray<HTMLElement>('.conceito');
    gsap.set(linhaRede, { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.set(conceitos, { autoAlpha: 0, scale: 0.7 });
    aoAparecer(cenaRede, () => {
      const tl = gsap.timeline({ delay: 0.05 });
      tl.to(linhaRede, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut' });
      tl.to(conceitos, { autoAlpha: 1, scale: 1, duration: 0.45, stagger: 0.1, ease: 'back.out(2)' }, 0.2);
    }, 0.12);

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
              laptop.setVisivel(true);
              const l = laptop;
              gsap.timeline()
                .to(l.estado, { abertura: 1, giro: -0.25, duration: 1.2, ease: 'power3.out' })
                .to(l.estado, { brilho: 1, duration: 0.6 }, '-=0.6');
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
          laptop?.setVisivel(v);
        },
        '600px',
      );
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
    let celular: Celular3D | null = null;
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
          .to(c.estado, { giro: 0.12, tela: 1, duration: 1.1, ease: 'power2.inOut' }, '-=0.3');
      });
    }, 0.2);
    aoVer(cenaContato, (v) => celular?.setVisivel(v));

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
    };
  }, []);

  return <div className="flash" aria-hidden="true" />;
}
