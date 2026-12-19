import Link from 'next/link';
import NuevoEvento from '@/components/panel/NuevoEvento';
import AterrizaLista from '@/components/panel/AterrizaLista';
import EventoLink from '@/components/panel/EventoLink';
import { TIPO_INFO } from '@/lib/tipos';
import { createClient } from '@/lib/supabase/server';
import { esperarMinimo } from '@/lib/panelEvento';
import { salir } from './actions';

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const fecha = (iso: string) => { const [y, m, d] = String(iso).split('-').map(Number); return y ? `${d} ${MESES[m - 1]} ${y}` : String(iso); };
const invitados = (n: number) => (n === 0 ? 'Sin invitados' : n === 1 ? '1 invitado' : `${n} invitados`);

export default async function Eventos({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  const { e } = await searchParams;
  const inicio = Date.now();
  const sb = await createClient();
  const { data: eventos } = await sb.from('events').select('username,tipo,anfitriones,fecha,lugar,guests(id)').order('created_at');
  await esperarMinimo(inicio);
  const hay = !!eventos?.length;
  return (
    <main>
      <header className="top"><span className="marca">saveourdate</span><form action={salir}><button className="lnk">Salir</button></form></header>
      {hay ? (
        <>
          <div className="hrow">
            <h1>Tus eventos</h1>
            <Link href="/panel/nuevo" className="btn"><span className="solo-pc">+ Nuevo evento</span><span className="solo-movil">+ Nuevo</span></Link>
          </div>
          {e && <p className="aviso err">{e}</p>}
          <AterrizaLista><ul className="lista">
            {eventos!.map((v: any) => (
              <li key={v.username}>
                <EventoLink href={`/panel/${v.username}`} className="ev">
                  <b>{v.anfitriones}</b>
                  <small className="meta">{TIPO_INFO[v.tipo as keyof typeof TIPO_INFO]?.nombre} · {fecha(v.fecha)} · {v.lugar}</small>
                  <small className="cuenta">{invitados(v.guests?.length ?? 0)}</small>
                  <span className="u">@{v.username}</span>
                </EventoLink>
              </li>
            ))}
          </ul></AterrizaLista>
        </>
      ) : (
        <>
          <h1>Crea tu primer evento</h1>
          <p className="mut s">Elige el tipo y completa los datos. Después agregas a tus invitados.</p>
          {e && <p className="aviso err">{e}</p>}
          <NuevoEvento volver="/panel" />
        </>
      )}
    </main>
  );
}
