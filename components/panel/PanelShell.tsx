'use client';
import { useEffect, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Toast from './Toast';

const UMBRAL = 64; // cuánto hay que estirar para que recargue
const MAX = 96;

// Contenedor del panel con "estirar para recargar" (el scroll vive aquí dentro, así que Safari no lo hace solo).
export default function PanelShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const raiz = useRef<HTMLDivElement>(null);
  const cuerpo = useRef<HTMLDivElement>(null);
  const [tirando, setTirando] = useState(0);
  const [recargando, setRecargando] = useState(false);
  const [, start] = useTransition();
  const est = useRef({ y0: 0, activo: false, pull: 0, ocupado: false });

  useEffect(() => {
    const el = raiz.current;
    if (!el) return;
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ini = (e: TouchEvent) => {
      if ((e.target as HTMLElement | null)?.closest?.('.drawer-wrap')) return; // dentro del panel de invitados no se estira la página
      if (est.current.ocupado || el.scrollTop > 0 || e.touches.length !== 1) return;
      est.current.y0 = e.touches[0].clientY; est.current.activo = true; est.current.pull = 0;
    };
    const mover = (e: TouchEvent) => {
      const s = est.current;
      if (!s.activo) return;
      const dy = e.touches[0].clientY - s.y0;
      if (dy <= 0 || el.scrollTop > 0) { s.pull = 0; setTirando(0); return; }
      e.preventDefault(); // evita el rebote nativo mientras estiras
      s.pull = Math.min(MAX, dy * 0.5);
      setTirando(s.pull);
    };
    const fin = async () => {
      const s = est.current;
      if (!s.activo) return;
      s.activo = false;
      if (s.pull < UMBRAL) { setTirando(0); return; }
      s.ocupado = true; setRecargando(true); setTirando(UMBRAL * 0.8);
      const t0 = Date.now();
      await new Promise<void>((ok) => start(() => { router.refresh(); ok(); }));
      await new Promise((r) => setTimeout(r, Math.max(0, 700 - (Date.now() - t0)))); // se ve que cargó
      setRecargando(false); setTirando(0); s.ocupado = false;
    };
    el.addEventListener('touchstart', ini, { passive: true });
    el.addEventListener('touchmove', mover, { passive: false });
    el.addEventListener('touchend', fin);
    el.addEventListener('touchcancel', fin);
    if (quieto && cuerpo.current) cuerpo.current.style.transition = 'none';
    return () => { el.removeEventListener('touchstart', ini); el.removeEventListener('touchmove', mover); el.removeEventListener('touchend', fin); el.removeEventListener('touchcancel', fin); };
  }, [router]);

  const prog = Math.min(1, tirando / UMBRAL);
  return (
    <div className="panel" ref={raiz}>
      <div className="pull-body" ref={cuerpo} style={{ top: tirando || undefined, transition: est.current.activo ? 'none' : undefined }}>
        <div className="pull-ind" aria-hidden="true" style={{ opacity: recargando ? 1 : prog }}>
          <svg viewBox="0 0 24 24" width="26" height="26" className={recargando ? 'gira' : ''} style={recargando ? undefined : { transform: `rotate(${prog * 270}deg)` }}>
            <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="42 60" />
          </svg>
        </div>
        {children}
      </div>
      <Toast />
    </div>
  );
}
