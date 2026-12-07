'use client';

import { useRef, useState } from 'react';
import { asset } from '@/config/site';
import { projetos } from '@/config/projetos';

/** Trabalhos em vídeo: tocam sozinhos (sem som) quando aparecem; "Assistir com som" abre em tela cheia. */
export default function Portfolio() {
  const dialogo = useRef<HTMLDialogElement>(null);
  const [assistindo, setAssistindo] = useState<number | null>(null);

  function abrir(i: number) {
    setAssistindo(i);
    dialogo.current?.showModal();
  }
  function fechar() {
    dialogo.current?.close();
    setAssistindo(null);
  }

  const atual = assistindo !== null ? projetos[assistindo] : null;

  return (
    <section id="portfolio" className="sec sec--portfolio" aria-label="Trabalhos em vídeo">
      <div className="container projetos">
        {projetos.map((p, i) => (
          <article key={p.titulo} className="projeto revela">
            <div className="projeto__tela">
              <video data-el="video-projeto" muted loop playsInline preload="none" poster={asset(p.poster)} aria-label={p.titulo}>
                <source src={asset(`/videos/${p.video}.webm`)} type="video/webm" />
                <source src={asset(`/videos/${p.video}.mp4`)} type="video/mp4" />
              </video>
            </div>
            <div className="projeto__info">
              <div>
                <p className="kick kick--ouro">{String(i + 1).padStart(2, '0')} · {p.categoria}</p>
                <h3 className="serif projeto__titulo">{p.titulo}</h3>
              </div>
              {p.videoComSom && (
                <button type="button" className="botao-play" onClick={() => abrir(i)}>
                  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11l9-5.5z" /></svg>
                  Assistir com som
                </button>
              )}
            </div>
          </article>
        ))}
      </div>

      <dialog ref={dialogo} className="assistir" onClose={() => setAssistindo(null)} aria-label={atual?.titulo ?? 'Vídeo'}>
        <button type="button" className="assistir__fechar" onClick={fechar} aria-label="Fechar vídeo">
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3l14 14M17 3L3 17" /></svg>
        </button>
        {atual?.videoComSom && (
          <video key={atual.videoComSom} src={asset(`/videos/${atual.videoComSom}.mp4`)} controls autoPlay playsInline poster={asset(atual.poster)} />
        )}
      </dialog>
    </section>
  );
}
