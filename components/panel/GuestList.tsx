'use client';
import { useEffect, useState } from 'react';
import { borrarInvitado } from '@/app/panel/actions';

type G = { id: string; code: string; nombre: string; idioma: string; telefono: string | null; visitas: number; ultima: string | null; cal: number };

export default function GuestList({ usuario, anfitriones, tops, guests }: { usuario: string; anfitriones: string; tops: { es: string; en: string }; guests: G[] }) {
  const [origin, setOrigin] = useState('');
  const [copiado, setCopiado] = useState('');
  const [filtro, setFiltro] = useState<'todos' | 'abiertos' | 'cal'>('todos');
  useEffect(() => {
    const h = (e: Event) => setFiltro((e as CustomEvent).detail);
    addEventListener('evfiltro', h);
    return () => removeEventListener('evfiltro', h);
  }, []);
  useEffect(() => setOrigin(location.origin), []);
  const link = (g: G) => `${origin}/@${usuario}/${g.code}`;

  const copiar = async (g: G) => {
    try { await navigator.clipboard.writeText(link(g)); } catch { prompt('Copia el link', link(g)); }
    setCopiado(g.id); setTimeout(() => setCopiado(''), 1500);
  };
  const wa = (g: G) => {
    const t = g.idioma === 'en'
      ? `Hi ${g.nombre}, ${anfitriones} ${tops.en}: ${link(g)}`
      : `Hola ${g.nombre}, ${anfitriones} ${tops.es}: ${link(g)}`;
    let n = (g.telefono ?? '').replace(/\D/g, '');
    if (n.length === 8) n = '506' + n; // número local de Costa Rica
    return `https://wa.me/${n}?text=${encodeURIComponent(t)}`;
  };

  if (!guests.length) return <p className="mut">Aún no hay invitados. Agrega uno o importa tu lista.</p>;
  const vista = filtro === 'abiertos' ? guests.filter((g) => g.visitas > 0) : filtro === 'cal' ? guests.filter((g) => g.cal > 0) : guests;
  const nombreFiltro = filtro === 'abiertos' ? 'Abrieron su sobre' : 'Agregaron al calendario';
  return (
    <>
    {filtro !== 'todos' && (
      <p className="filtro">{nombreFiltro} · {vista.length}<button type="button" className="lk" onClick={() => { setFiltro('todos'); dispatchEvent(new CustomEvent('evquitar')); }}>Ver todos</button></p>
    )}
    {!vista.length && <p className="mut">{filtro === 'abiertos' ? 'Nadie ha abierto su sobre todavía.' : 'Nadie ha agregado el evento a su calendario todavía.'}</p>}
    <ul className="gl">
      {vista.map((g) => (
        <li key={g.id}>
          <span className="n">{g.nombre}</span>
          <small className="id">{g.idioma.toUpperCase()}</small>
          <span className={g.visitas ? 'st on' : 'st'}>
            {g.visitas ? `Abrió ${g.ultima}${g.visitas > 1 ? ` · ${g.visitas} veces` : ''}${g.cal ? ' · calendario' : ''}` : 'Sin abrir'}
          </span>
          <span className="ac">
            <button className="lnk" onClick={() => copiar(g)}>{copiado === g.id ? 'Copiado' : 'Copiar link'}</button>
            <a className="lnk" href={wa(g)} target="_blank" rel="noopener noreferrer">WhatsApp</a>
            <button className="lnk x" onClick={() => confirm(`¿Borrar a ${g.nombre}? Su link dejará de funcionar.`) && borrarInvitado(usuario, g.id)}>Borrar</button>
          </span>
        </li>
      ))}
    </ul>
    </>
  );
}
