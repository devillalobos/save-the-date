'use client';
import { useEffect } from 'react';

export type Cfg = {
  swipe: string; hold: string; pull: string; units: string[];
  pareja: string; cardFecha: string; fecha: string;
  std: string; nos: string; cardLinea: string;
  sobre?: string | null; sello?: string | null; track?: { u: string; c: string } | null;
};

export default function Experience({ nombre, svg = '', html, cfg }: { nombre: string; svg?: string; html: string; cfg: Cfg }) {
  useEffect(() => {
    let cleanup: (() => void) | undefined;
    let cancelled = false;
    import('@/lib/experience').then(({ init }) => {
      if (!cancelled) cleanup = init(nombre, svg, cfg);
    });
    return () => { cancelled = true; cleanup?.(); };
  }, [nombre, svg, html]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: html }} />;
}
