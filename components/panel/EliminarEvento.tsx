'use client';
import { useState } from 'react';
import { borrarEvento } from '@/app/panel/actions';

// Borrar es definitivo: hay que escribir el usuario del evento para confirmar.
export default function EliminarEvento({ username, invitados }: { username: string; invitados: number }) {
  const [abierto, setAbierto] = useState(false);
  const [txt, setTxt] = useState('');
  return (
    <section className="peligro">
      {!abierto ? (
        <button type="button" className="lk rojo" onClick={() => setAbierto(true)}>Eliminar evento</button>
      ) : (
        <form action={borrarEvento} className="stack">
          <input type="hidden" name="username" value={username} />
          <p>Se borrarán el evento{invitados ? ` y sus ${invitados} ${invitados === 1 ? 'invitado' : 'invitados'}` : ''}, y los links que ya enviaste dejarán de funcionar. <b>No se puede deshacer.</b></p>
          <label>Escribe <b>{username}</b> para confirmar
            <input name="confirmar" value={txt} onChange={(e) => setTxt(e.target.value)} autoComplete="off" autoCapitalize="none" spellCheck={false} />
          </label>
          <div className="acciones">
            <button className="btn rojo" disabled={txt.trim() !== username}>Eliminar para siempre</button>
            <button type="button" className="lk" onClick={() => { setAbierto(false); setTxt(''); }}>Cancelar</button>
          </div>
        </form>
      )}
    </section>
  );
}
