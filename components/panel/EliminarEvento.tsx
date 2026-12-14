'use client';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { borrarEvento } from '@/app/panel/actions';

// Zona de peligro, como al borrar un repositorio en GitHub: caja roja con el botón y una confirmación donde hay que escribir el usuario del evento.
export default function EliminarEvento({ username, invitados, nombre }: { username: string; invitados: number; nombre: string }) {
  const [abierto, setAbierto] = useState(false);
  const [txt, setTxt] = useState('');
  const [host, setHost] = useState<HTMLElement | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { setHost((ref.current?.closest('.panel') as HTMLElement | null) ?? document.body); }, []);
  useEffect(() => {
    if (!abierto) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && cerrar();
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, [abierto]);
  const cerrar = () => { setAbierto(false); setTxt(''); };
  const lista = invitados ? ` y sus ${invitados} ${invitados === 1 ? 'invitado' : 'invitados'}` : '';

  return (
    <div className="dz" ref={ref}>
      <p className="dz-lab">Zona de peligro</p>
      <div className="dz-box">
        <div>
          <h3>Eliminar este evento</h3>
          <p>Se borra el evento{lista} y los links que ya enviaste dejan de funcionar. No se puede deshacer.</p>
        </div>
        <button type="button" className="btn dz-btn" onClick={() => setAbierto(true)}>Eliminar evento</button>
      </div>

      {abierto && host && createPortal(
        <div className="mdl-wrap" role="dialog" aria-modal="true" aria-label="Eliminar evento">
          <div className="mdl-dim" onClick={cerrar} />
          <form action={borrarEvento} className="mdl">
            <input type="hidden" name="username" value={username} />
            <h3>¿Eliminar {nombre}?</h3>
            <p className="mdl-warn">Esto no se puede deshacer. Se borra el evento{lista} y los links que ya enviaste dejan de funcionar.</p>
            <label>Escribe <b>{username}</b> para confirmar
              <input name="confirmar" value={txt} onChange={(e) => setTxt(e.target.value)} autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false} />
            </label>
            <button className="btn rojo guardar" disabled={txt.trim() !== username}>Entiendo, eliminar este evento</button>
            <button type="button" className="lk mdl-x" onClick={cerrar}>Cancelar</button>
          </form>
        </div>,
        host,
      )}
    </div>
  );
}
