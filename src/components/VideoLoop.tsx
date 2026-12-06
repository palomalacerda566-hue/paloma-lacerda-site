'use client';

import { useEffect, useRef, useState } from 'react';
import { asset } from '@/config/site';

type Props = {
  /** Nome base do arquivo em /public/videos, sem extensão. */
  nome: string;
  rotulo: string;
  className?: string;
  /** false = toca uma vez e para no último quadro. */
  loop?: boolean;
  /** Abertura: carrega e toca de imediato. */
  prioridade?: boolean;
  poster?: string;
};

/**
 * Vídeo decorativo sem som e sem controles.
 * - Só baixa e toca quando entra na tela; pausa ao sair (economiza bateria).
 * - Com "reduzir movimento" ou economia de dados, mostra apenas o pôster.
 */
export default function VideoLoop({ nome, rotulo, className, loop = true, prioridade = false, poster }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const [ativo, setAtivo] = useState(prioridade);
  const [parado, setParado] = useState(false);

  useEffect(() => {
    const reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (reduz || conn?.saveData) {
      setParado(true);
      return;
    }
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setAtivo(true);
          if (el.currentSrc && (loop || !el.ended)) el.play().catch(() => {});
        } else if (loop) {
          el.pause();
        }
      },
      { rootMargin: '200px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [loop]);

  // Quando as fontes entram no DOM, carrega e toca.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (parado) {
      el.pause();
      return;
    }
    if (ativo && !el.currentSrc) {
      el.load();
      el.play().catch(() => {});
    }
  }, [ativo, parado]);

  const posterSrc = asset(poster ?? `/videos/${nome}-poster.jpg`);

  return (
    <video
      ref={ref}
      className={className}
      aria-label={rotulo}
      role="img"
      muted
      playsInline
      loop={loop}
      autoPlay={prioridade && !parado}
      preload={ativo && !parado ? 'auto' : 'none'}
      poster={posterSrc}
      disablePictureInPicture
    >
      {ativo && !parado && (
        <>
          <source src={asset(`/videos/${nome}.webm`)} type="video/webm" />
          <source src={asset(`/videos/${nome}.mp4`)} type="video/mp4" />
        </>
      )}
    </video>
  );
}
