'use client';
import { useEffect } from 'react';
import { markup } from '@/lib/markup';

export default function Experience({ nombre }: { nombre: string }) {
  useEffect(() => {
    let cleanup: (() => void) | undefined;
    let cancelled = false;
    import('@/lib/experience').then(({ init }) => {
      if (!cancelled) cleanup = init(nombre);
    });
    return () => { cancelled = true; cleanup?.(); };
  }, [nombre]);
  return <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: markup }} />;
}
