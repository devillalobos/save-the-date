'use client';
import { useLayoutEffect, useRef } from 'react';
import { aterrizar } from '@/lib/vuelo';
import { Icono, TABS } from './EventoShell';

// Lo mismo que la página real, con esqueleto solo donde llegan datos. Si viene un nombre volando, aterriza aquí mientras cargan.
export default function EventoSk() {
  const sk = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => { if (sk.current) aterrizar(sk.current); }, []);
  return (
    <div>
      <header className="evhd">
        <span className="evback lnk">← Eventos</span>
        <h1 className="evnm"><span className="sk sk-w" ref={sk}>&nbsp;</span></h1>
        <p className="evsub s1"><span className="sk sk-wc">&nbsp;</span></p>
      </header>
      <nav className="evbar" aria-hidden="true">
        {TABS.map((x, i) => (<button key={x.k} type="button" aria-selected={i === 0} tabIndex={-1}><Icono>{x.i}</Icono><span>{x.n}</span></button>))}
      </nav>
      <section className="cifras">
        {['invitados', 'abrieron su sobre', 'agregaron al calendario'].map((t) => (<div key={t}><b><span className="sk sk-nb">00</span></b><span>{t}</span></div>))}
      </section>
      <div className="sk-lista">
        {[0, 1, 2].map((i) => (<div key={i} className="sk-fila"><div className="sk sk-t" /><div className="sk sk-l corto" /></div>))}
      </div>
    </div>
  );
}
