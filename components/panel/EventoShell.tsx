'use client';
import Link from 'next/link';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { aterrizar, hayVuelo, iniciarVuelo, terminar } from '@/lib/vuelo';

export type Tab = 'res' | 'inv' | 'dat' | 'sob';
export const TABS: { k: Tab; n: string; i: React.ReactNode }[] = [
  { k: 'res', n: 'Resumen', i: <><rect x="4" y="4" width="7" height="7" rx="1" /><rect x="13" y="4" width="7" height="4" rx="1" /><rect x="13" y="11" width="7" height="9" rx="1" /><rect x="4" y="14" width="7" height="6" rx="1" /></> },
  { k: 'inv', n: 'Invitados', i: <><circle cx="9" cy="8" r="3.2" /><path d="M3.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5" /><circle cx="17" cy="9" r="2.4" /><path d="M16.5 14.2c2.6 0 4.5 1.7 4.5 4.3" /></> },
  { k: 'sob', n: 'Personalizar', i: <><rect x="3.5" y="6" width="17" height="12" rx="2" /><path d="M4 7.5l8 6 8-6" /></> },
  { k: 'dat', n: 'Datos', i: <><rect x="4" y="5.5" width="16" height="14.5" rx="2" /><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" /></> },
];
export const Icono = ({ children }: { children: React.ReactNode }) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);

type Props = { username: string; anfitriones: string; sub: string; cifras: { inv: number; abiertos: number; cal: number }; inicial: Tab; children: React.ReactNode };

// Encabezado fijo (se compacta al bajar), barra de pestañas y las secciones. Las secciones son <section data-pn="…"> del servidor; aquí solo se elige cuál se ve.
export default function EventoShell({ username, anfitriones, sub, cifras, inicial, children }: Props) {
  const [t, setT] = useState<Tab>(inicial);
  const [sc, setSc] = useState(false);
  const [re, setRe] = useState(false); // ya estuvo compacto: solo entonces el título anima al volver a grande
  const h1 = useRef<HTMLHeadingElement>(null);
  const raiz = useRef<HTMLDivElement>(null);

  // El nombre que viene volando desde la lista aterriza en el título.
  useLayoutEffect(() => {
    const el = h1.current;
    if (!el || !hayVuelo()) return;
    el.style.visibility = 'hidden';
    aterrizar(el);
    terminar(el);
  }, []);

  // Encabezado compacto al hacer scroll (con histéresis para que no parpadee en el umbral).
  useEffect(() => {
    const cont = raiz.current?.closest('.panel') as HTMLElement | null;
    if (!cont) return;
    const f = () => setSc((v) => (v ? cont.scrollTop > 12 : cont.scrollTop > 44));
    f();
    cont.addEventListener('scroll', f, { passive: true });
    return () => cont.removeEventListener('scroll', f);
  }, []);

  useEffect(() => { if (sc) setRe(true); }, [sc]);

  const tRef = useRef<Tab>(inicial);
  const primera = useRef(true);
  const [dir, setDir] = useState<'' | 'd' | 'i'>('');
  // El contenido de la pestaña nueva entra deslizándose desde el lado hacia el que te mueves (con JS, para que funcione igual en todos los navegadores).
  useLayoutEffect(() => {
    if (primera.current) { primera.current = false; return; }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const px = dir === 'i' ? -36 : 36;
    raiz.current?.querySelectorAll<HTMLElement>('.evtabs [data-pn]').forEach((el) => {
      if (el.offsetParent === null) return;
      el.animate([{ opacity: 0, transform: `translateX(${px}px)` }, { opacity: 1, transform: 'translateX(0)' }], { duration: 340, easing: 'cubic-bezier(.23,1,.32,1)' });
    });
  }, [t]);

  const ir = (k: Tab) => {
    if (k !== tRef.current) setDir(TABS.findIndex((x) => x.k === k) > TABS.findIndex((x) => x.k === tRef.current) ? 'd' : 'i'); // el contenido entra desde el lado hacia el que te mueves
    tRef.current = k;
    setT(k);
    (raiz.current?.closest('.panel') as HTMLElement | null)?.scrollTo({ top: 0 });
  };
  useEffect(() => {
    const h = (e: Event) => ir((e as CustomEvent<Tab>).detail);
    addEventListener('evtab', h);
    return () => removeEventListener('evtab', h);
  }, []);

  return (
    <div ref={raiz}>
      <header className={`evhd${sc ? ' sc' : ''}${re ? ' re' : ''}${t === 'sob' || t === 'dat' ? ' solo' : ''}`}>
        <Link href="/panel" className="evback lnk" onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
          if (h1.current) iniciarVuelo(h1.current); // el nombre vuelve volando a su tarjeta
        }}>← Eventos</Link>
        <h1 className="evnm" ref={h1}>{anfitriones}</h1>
        <p className="evsub s1">{sub} · @{username}</p>
        <div className="evsub s2" aria-hidden={!sc}>
          <div><b>{cifras.inv}</b>invitados</div><div><b>{cifras.abiertos}</b>abiertos</div><div><b>{cifras.cal}</b>calendario</div>
        </div>
      </header>
      <nav className="evbar" role="tablist" aria-label="Secciones del evento">
        {TABS.map((x) => (
          <button key={x.k} type="button" role="tab" aria-selected={t === x.k} onClick={() => ir(x.k)}>
            <Icono>{x.i}</Icono><span>{x.n}</span>
          </button>
        ))}
      </nav>
      <div className="evtabs" data-t={t}>{children}</div>
    </div>
  );
}
