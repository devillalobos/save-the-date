'use client';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useSearchParams } from 'next/navigation';
import Guardando, { type EstadoGuardado } from './Guardando';

const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Botón de guardar de Datos y Personalización: bloquea la pantalla con la misma animación de guardado hasta que el servidor responde.
export default function BotonGuardar({ valor, tipo, titulo, listo, alTerminar }: { valor: 'dat' | 'sob'; tipo: string; titulo: string; listo: string; alTerminar?: () => void }) {
  const sp = useSearchParams();
  const clave = sp.toString();
  const [estado, setEstado] = useState<EstadoGuardado | null>(null);
  const [host, setHost] = useState<HTMLElement | null>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const t0 = useRef(0);
  const clave0 = useRef(clave);
  useEffect(() => { setHost((btn.current?.closest('.panel') as HTMLElement | null) ?? document.body); }, []);

  // El servidor respondió (la dirección cambió): si hubo error se quita la pantalla; si no, brindis hasta completar el tiempo y "listo".
  useEffect(() => {
    if (estado !== 'guardando' || clave === clave0.current) return;
    let vivo = true;
    (async () => {
      if (sp.get('e')) { setEstado(null); return; }
      await espera(Math.max(0, 2400 - (Date.now() - t0.current)));
      if (!vivo) return;
      setEstado('listo');
      await espera(1700);
      if (!vivo) return;
      setEstado(null); alTerminar?.();
    })();
    return () => { vivo = false; };
  }, [clave]);

  // Si el servidor nunca responde, no se queda bloqueado.
  useEffect(() => {
    if (estado !== 'guardando') return;
    const t = setTimeout(() => setEstado(null), 20000);
    return () => clearTimeout(t);
  }, [estado]);

  return (
    <>
      <button ref={btn} className="btn guardar" name="t" value={valor} onClick={() => { if (btn.current?.form && !btn.current.form.checkValidity()) return; t0.current = Date.now(); clave0.current = clave; setEstado('guardando'); }}>Guardar cambios</button>
      {estado && host && createPortal(<Guardando estado={estado} tipo={tipo} titulo={titulo} listo={listo} />, host)}
    </>
  );
}
