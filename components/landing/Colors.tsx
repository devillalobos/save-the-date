'use client';
import { useState } from 'react';

const COLORES = [
  { n: 'Olivo', f: '/landing/env-olivo.jpg' },
  { n: 'Arena', f: '/landing/env-arena.jpg' },
  { n: 'Burdeos', f: '/landing/env-burdeos.jpg' },
  { n: 'Azul', f: '/landing/env-azul.jpg' },
  { n: 'Terracota', f: '/landing/env-terracota.jpg' },
];

export default function Colors({ children }: { children: React.ReactNode }) {
  const [i, setI] = useState(0);
  return (
    <>
      <div>
        {children}
        <ul className="cols">
          {COLORES.map((c, k) => (
            <li key={c.n}>
              <button type="button" aria-pressed={k === i} onClick={() => setI(k)}>
                {c.n}
              </button>
            </li>
          ))}
        </ul>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="env" src={COLORES[i].f} alt={`Sobre ${COLORES[i].n.toLowerCase()} con sello`} />
    </>
  );
}
