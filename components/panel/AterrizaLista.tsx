'use client';
import { useLayoutEffect, useRef } from 'react';
import { aterrizarEnLista } from '@/lib/vuelo';

// Envuelve la lista de eventos: si el nombre viene volando de vuelta, lo posa en su tarjeta.
export default function AterrizaLista({ children }: { children: React.ReactNode }) {
  const r = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { if (r.current) aterrizarEnLista(r.current); }, []);
  return <div ref={r}>{children}</div>;
}
