'use client';

import { useState } from 'react';

const links: [string, string][] = [
  ['#universo', 'A marca'],
  ['#comportamento', 'Comportamento'],
  ['#solucoes', 'Soluções'],
  ['#metodo', 'Método'],
];

export default function Header() {
  const [aberto, setAberto] = useState(false);
  return (
    <header className="topo">
      <a href="#inicio" className="topo__marca marca">
        Paloma <span>Lacerda</span>
      </a>
      <button
        type="button"
        className="topo__menu-btn"
        aria-expanded={aberto}
        aria-controls="menu-principal"
        aria-label={aberto ? 'Fechar menu' : 'Abrir menu'}
        onClick={() => setAberto((a) => !a)}
      >
        <span />
        <span />
      </button>
      <nav id="menu-principal" className={`topo__nav${aberto ? ' is-aberto' : ''}`} aria-label="Capítulos">
        {links.map(([href, rotulo]) => (
          <a key={href} href={href} onClick={() => setAberto(false)}>
            {rotulo}
          </a>
        ))}
        <a href="#contato" className="topo__cta" onClick={() => setAberto(false)}>
          Vamos conversar
        </a>
      </nav>
    </header>
  );
}
