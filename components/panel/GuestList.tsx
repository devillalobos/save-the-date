'use client';
import { useEffect, useState } from 'react';
import { borrarInvitado } from '@/app/panel/actions';
import { toast } from './Toast';
import { normalizarTel } from '@/lib/telefono';
import ColaWhatsApp from './ColaWhatsApp';

type G = { id: string; code: string; nombre: string; idioma: string; telefono: string | null; enviado: boolean; visitas: number; ultima: string | null; cal: number };

export default function GuestList({ usuario, anfitriones, tops, guests }: { usuario: string; anfitriones: string; tops: { es: string; en: string }; guests: G[] }) {
  const [origin, setOrigin] = useState('');
  useEffect(() => setOrigin(location.origin), []);
  const link = (g: G) => `${origin}/@${usuario}/${g.code}`;

  const copiar = async (g: G) => {
    try { await navigator.clipboard.writeText(link(g)); } catch { prompt('Copia el link', link(g)); }
    toast('Link copiado');
  };
  const wa = (g: G) => {
    const t = g.idioma === 'en'
      ? `Hi ${g.nombre}, ${anfitriones} ${tops.en}: ${link(g)}`
      : `Hola ${g.nombre}, ${anfitriones} ${tops.es}: ${link(g)}`;
    const n = normalizarTel(g.telefono) ?? '';
    return `https://wa.me/${n}?text=${encodeURIComponent(t)}`;
  };

  if (!guests.length) return <p className="mut">Aún no hay invitados. Agrega uno o importa tu lista.</p>;
  return (
    <>
    <ColaWhatsApp usuario={usuario} anfitriones={anfitriones} tops={tops} guests={guests} />
    <ul className="gl">
      {guests.map((g) => (
        <li key={g.id}>
          <span className="n">{g.nombre}</span>
          <small className="id">{g.idioma.toUpperCase()}</small>
          <span className={g.visitas ? 'st on' : 'st'}>
            {!g.visitas && g.enviado ? 'Enviado · sin abrir' : g.visitas ? `Abrió ${g.ultima}${g.visitas > 1 ? ` · ${g.visitas} veces` : ''}${g.cal ? ' · calendario' : ''}` : 'Sin abrir'}
          </span>
          <span className="ac">
            <button className="lnk" onClick={() => copiar(g)}>Copiar link</button>
            <a className="lnk" href={wa(g)} target="_blank" rel="noopener noreferrer">WhatsApp</a>
            <button className="lnk x" onClick={() => confirm(`¿Borrar a ${g.nombre}? Su link dejará de funcionar.`) && borrarInvitado(usuario, g.id)}>Borrar</button>
          </span>
        </li>
      ))}
    </ul>
    </>
  );
}
