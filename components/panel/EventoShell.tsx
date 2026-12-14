'use client';
import Link from 'next/link';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { aterrizar, hayVuelo, terminar } from '@/lib/vuelo';

export type Tab = 'res' | 'inv' | 'dat' | 'sob';
export type Filtro = 'todos' | 'abiertos' | 'cal';
export const TABS: { k: Tab; n: string; i: React.ReactNode }[] = [
  { k: 'res', n: 'Resumen', i: <><rect x="4" y="4" width="7" height="7" rx="1" /><rect x="13" y="4" width="7" height="4" rx="1" /><rect x="13" y="11" width="7" height="9" rx="1" /><rect x="4" y="14" width="7" height="6" rx="1" /></> },
  { k: 'inv', n: 'Invitados', i: <><circle cx="9" cy="8" r="3.2" /><path d="M3.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5" /><circle cx="17" cy="9" r="2.4" /><path d="M16.5 14.2c2.6 0 4.5 1.7 4.5 4.3" /></> },
  { k: 'dat', n: 'Datos', i: <><rect x="4" y="5.5" width="16" height="14.5" rx="2" /><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" /></> },
  { k: 'sob', n: 'Sobre', i: <><rect x="3.5" y="6" width="17" height="12" rx="2" /><path d="M4 7.5l8 6 8-6" /></> },
];
export const Icono = ({ children }: { children: React.ReactNode }) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);

type Props = { username: string; anfitriones: string; sub: string; cifras: { inv: number; abiertos: number; cal: number }; inicial: Tab; children: React.ReactNode };

// Encabezado fijo (se compacta al bajar), barra de pestañas y las secciones. Las secciones son <section data-pn="…"> del servidor; aquí solo se elige cuál se ve.
export default function EventoShell({ username, anfitriones, sub, cifras, inicial, children }: Props) {
  const [t, setT] = useState<Tab>(inicial);
  const [sc, setSc] = useState(false);
  const [filtro, setFiltro] = useState<Filtro>('todos');
  const filtroRef = useRef<Filtro>('todos');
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

  // Tocar un número filtra la lista de invitados (tocarlo otra vez quita el filtro) y lleva a esa pestaña.
  const pedir = (x: Filtro) => {
    const sig: Filtro = x === 'todos' || filtroRef.current === x ? 'todos' : x;
    filtroRef.current = sig; setFiltro(sig);
    dispatchEvent(new CustomEvent('evfiltro', { detail: sig }));
    ir('inv');
  };
  const agregar = () => { ir('inv'); dispatchEvent(new CustomEvent('agregar')); };
  useEffect(() => {
    const h = (e: Event) => pedir((e as CustomEvent<Filtro>).detail);
    const q = () => { filtroRef.current = 'todos'; setFiltro('todos'); };
    addEventListener('evpedir', h); addEventListener('evquitar', q);
    return () => { removeEventListener('evpedir', h); removeEventListener('evquitar', q); };
  }, []);

  const ir = (k: Tab) => {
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
      <header className={`evhd${sc ? ' sc' : ''}${re ? ' re' : ''}`}>
        <Link href="/panel" className="evback lnk">← Eventos</Link>
        <h1 className="evnm" ref={h1}>{anfitriones}</h1>
        <p className="evsub s1">{sub} · @{username}</p>
        <div className="evsub s2" aria-hidden={!sc}>
          <button type="button" tabIndex={sc ? 0 : -1} className={filtro === 'todos' ? 'on' : ''} onClick={() => pedir('todos')}><b>{cifras.inv}</b>invitados</button>
          <button type="button" tabIndex={sc ? 0 : -1} className={filtro === 'abiertos' ? 'on' : ''} onClick={() => pedir('abiertos')}><b>{cifras.abiertos}</b>abiertos</button>
          <button type="button" tabIndex={sc ? 0 : -1} className={filtro === 'cal' ? 'on' : ''} onClick={() => pedir('cal')}><b>{cifras.cal}</b>calendario</button>
          <button type="button" tabIndex={sc ? 0 : -1} className="mas" aria-label="Agregar invitados" onClick={agregar}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
          </button>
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
