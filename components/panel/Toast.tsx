'use client';
import { useEffect, useRef, useState } from 'react';

// Aviso corto abajo. Se dispara desde cualquier parte con toast('texto').
export function toast(texto: string) {
  window.dispatchEvent(new CustomEvent('panel-toast', { detail: texto }));
}

export default function Toast() {
  const [txt, setTxt] = useState('');
  const [ver, setVer] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    const on = (e: Event) => {
      setTxt((e as CustomEvent<string>).detail); setVer(true);
      clearTimeout(t.current); t.current = setTimeout(() => setVer(false), 1800);
    };
    window.addEventListener('panel-toast', on);
    return () => { window.removeEventListener('panel-toast', on); clearTimeout(t.current); };
  }, []);
  return (
    <div className={'toast' + (ver ? ' ver' : '')} role="status" aria-live="polite">
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <span>{txt}</span>
    </div>
  );
}
