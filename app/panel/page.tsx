import Link from 'next/link';
import TipoCampos from '@/components/panel/TipoCampos';
import { TIPO_INFO } from '@/lib/tipos';
import { createClient } from '@/lib/supabase/server';
import { crearEvento, salir } from './actions';

export default async function Eventos({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  const { e } = await searchParams;
  const sb = await createClient();
  const { data: eventos } = await sb.from('events').select('username,tipo,anfitriones,fecha,lugar,guests(id)').order('created_at');
  return (
    <main>
      <header className="top"><span className="marca">saveourdate</span><form action={salir}><button className="lnk">Salir</button></form></header>
      <h1>Tus eventos</h1>
      {e && <p className="aviso err">{e}</p>}
      {eventos?.length ? (
        <ul className="lista">
          {eventos.map((v: any) => (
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
      ) : <p className="mut">Todavía no tienes eventos.</p>}

      <h2>Crear un evento</h2>
      <form action={crearEvento} className="grid2">
        <TipoCampos />
        <label>Usuario en el link<input name="username" required pattern="[a-z0-9_]{3,30}" placeholder="andreasteven" /></label>
        <label>Fecha<input name="fecha" type="date" required /></label>
        <label className="w2">Lugar<input name="lugar" required placeholder="Grecia, Alajuela" /></label>
        <button className="btn">Crear evento</button>
      </form>
    </main>
  );
}
