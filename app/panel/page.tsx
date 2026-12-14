import Link from 'next/link';
import NuevoEvento from '@/components/panel/NuevoEvento';
import { TIPO_INFO } from '@/lib/tipos';
import { createClient } from '@/lib/supabase/server';
import { salir } from './actions';

export default async function Eventos({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  const { e } = await searchParams;
  const sb = await createClient();
  const { data: eventos } = await sb.from('events').select('username,tipo,anfitriones,fecha,lugar,guests(id)').order('created_at');
  const hay = !!eventos?.length;
  return (
    <main>
      <header className="top"><span className="marca">saveourdate</span><form action={salir}><button className="lnk">Salir</button></form></header>
      {hay ? (
        <>
          <div className="hrow">
            <h1>Tus eventos</h1>
            <Link href="/panel/nuevo" className="btn">+ Nuevo evento</Link>
          </div>
          {e && <p className="aviso err">{e}</p>}
          <ul className="lista">
            {eventos!.map((v: any) => (
              <li key={v.username}>
                <Link href={`/panel/${v.username}`} className="ev">
                  <b>{v.anfitriones}</b>
                  <small>{TIPO_INFO[v.tipo as keyof typeof TIPO_INFO]?.nombre} · {v.fecha} · {v.lugar}</small>
                  <small>{v.guests?.length ?? 0} invitados</small>
                  <span className="u">@{v.username}</span>
                </Link>
              </li>
            ))}
          </ul>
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
