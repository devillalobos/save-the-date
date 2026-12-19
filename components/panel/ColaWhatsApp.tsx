'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { marcarEnviado, cambiarTelefono } from '@/app/panel/actions';
import { normalizarTel, tieneTel } from '@/lib/telefono';
import { toast } from './Toast';

type G = { id: string; code: string; nombre: string; idioma: string; telefono: string | null; enviado: boolean };

export default function ColaWhatsApp({ usuario, anfitriones, tops, guests }: { usuario: string; anfitriones: string; tops: { es: string; en: string }; guests: G[] }) {
  const router = useRouter();
  const [abierto, setAbierto] = useState(false);
  const [cola, setCola] = useState<string[]>([]);
  const [hechos, setHechos] = useState<Record<string, 'ok' | 'skip'>>({});
  const [tels, setTels] = useState<Record<string, string>>({});
  const [esperando, setEsperando] = useState<string | null>(null);
  const [edit, setEdit] = useState('');
  const esperaRef = useRef<string | null>(null);

  const origin = typeof location !== 'undefined' ? location.origin : '';
  const tel = (g: G) => tels[g.id] ?? g.telefono;
  const link = (g: G) => `${origin}/@${usuario}/${g.code}`;
  const pendientes = guests.filter((g) => !g.enviado && tieneTel(g.telefono));
  const sinTel = guests.filter((g) => !g.enviado && !tieneTel(g.telefono));

  const abrir = () => { setCola(pendientes.map((g) => g.id)); setHechos({}); setTels({}); setEsperando(null); setAbierto(true); };
  const cerrar = () => { setAbierto(false); router.refresh(); };

  const actual = guests.find((g) => cola.includes(g.id) && !hechos[g.id]);
  const hecho = Object.values(hechos).filter((x) => x === 'ok').length;
  const pos = Math.min(Object.keys(hechos).length + 1, cola.length);

  const url = (g: G) => {
    const n = normalizarTel(tel(g)) ?? '';
    const t = g.idioma === 'en' ? `Hi ${g.nombre}, ${anfitriones} ${tops.en}: ${link(g)}` : `Hola ${g.nombre}, ${anfitriones} ${tops.es}: ${link(g)}`;
    return `https://wa.me/${n}?text=${encodeURIComponent(t)}`;
  };

  const enviado = async (g: G) => {
    setHechos((h) => ({ ...h, [g.id]: 'ok' })); setEsperando(null); esperaRef.current = null;
    await marcarEnviado(usuario, g.id, true);
  };
  const saltar = (g: G) => { setHechos((h) => ({ ...h, [g.id]: 'skip' })); setEsperando(null); esperaRef.current = null; };

  // Al volver de WhatsApp, el invitado se da por enviado y pasa al siguiente.
  useEffect(() => {
    const vuelta = () => {
      const id = esperaRef.current;
      if (!id || document.visibilityState !== 'visible') return;
      const g = guests.find((x) => x.id === id);
      if (g) enviado(g);
    };
    document.addEventListener('visibilitychange', vuelta);
    return () => document.removeEventListener('visibilitychange', vuelta);
  });

  const abrirWa = (g: G) => { esperaRef.current = g.id; setEsperando(g.id); window.open(url(g), '_blank', 'noopener,noreferrer'); };
  const guardarTel = async (g: G) => {
    const r = await cambiarTelefono(usuario, g.id, edit);
    if (!r.ok) return toast('No se pudo guardar');
    setTels((t) => ({ ...t, [g.id]: edit })); setEdit('');
  };
  const copiar = async (g: G) => {
    try { await navigator.clipboard.writeText(link(g)); toast('Link copiado'); } catch { prompt('Copia el link', link(g)); }
  };

  if (!pendientes.length && !sinTel.length) return null;
  return (
    <>
      {pendientes.length > 0 && (
        <button className="btn cola-ini" onClick={abrir}>Enviar por WhatsApp · {pendientes.length}</button>
      )}
      {abierto && (
        <div className="cola" role="dialog" aria-label="Enviar invitaciones">
          <div className="cola-in">
            <div className="cola-top"><span>{actual ? `${pos} de ${cola.length}` : 'Listo'}</span><button className="lnk" onClick={cerrar}>Cerrar</button></div>
            <div className="cola-bar"><i style={{ width: `${cola.length ? (Object.keys(hechos).length / cola.length) * 100 : 100}%` }} /></div>
            {actual ? (
              normalizarTel(tel(actual)) ? (
                <>
                  <p className="lab">Siguiente</p>
                  <h3 className="cola-n">{actual.nombre}</h3>
                  <small>{actual.idioma.toUpperCase()} · {tel(actual)}</small>
                  <p className="cola-msg">{actual.idioma === 'en' ? `Hi ${actual.nombre}, ${anfitriones} ${tops.en}: ${link(actual)}` : `Hola ${actual.nombre}, ${anfitriones} ${tops.es}: ${link(actual)}`}</p>
                  <button className="btn cola-go" onClick={() => abrirWa(actual)}>{esperando === actual.id ? 'Abrir de nuevo' : 'Abrir WhatsApp'}</button>
                  <div className="cola-row">
                    <button className="lnk" onClick={() => saltar(actual)}>Saltar</button>
                    <button className="lnk" onClick={() => enviado(actual)}>Ya lo envié</button>
                  </div>
                  <button className="lnk cola-nowa" onClick={() => { copiar(actual); saltar(actual); }}>No tiene WhatsApp · copiar link</button>
                </>
              ) : (
                <>
                  <p className="lab">Corrige el número</p>
                  <h3 className="cola-n">{actual.nombre}</h3>
                  <small>Ahora: {tel(actual)}</small>
                  <input className="cola-in-tel" type="tel" inputMode="tel" value={edit} onChange={(e) => setEdit(e.target.value)} placeholder="8 dígitos o con código de país" autoComplete="off" name="x-cola-tel" />
                  <button className="btn cola-go" onClick={() => guardarTel(actual)}>Guardar número</button>
                  <div className="cola-row"><button className="lnk" onClick={() => saltar(actual)}>Saltar</button></div>
                </>
              )
            ) : (
              <>
                <h3 className="cola-n">{hecho} enviado{hecho === 1 ? '' : 's'}</h3>
                {Object.values(hechos).filter((x) => x === 'skip').length > 0 && <p className="cola-msg">{Object.values(hechos).filter((x) => x === 'skip').length} pendiente(s). Quedan en la lista sin marcar para retomarlos.</p>}
                {sinTel.length > 0 && (
                  <>
                    <p className="lab">Sin teléfono · {sinTel.length}</p>
                    <ul className="enlista fija">
                      {sinTel.map((g) => (<li key={g.id}><span>{g.nombre}</span><button className="lnk" onClick={() => copiar(g)}>Copiar link</button></li>))}
                    </ul>
                  </>
                )}
                <button className="btn cola-go" onClick={cerrar}>Terminar</button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
