import Link from 'next/link';
import { notFound } from 'next/navigation';
import ColoresEvento from '@/components/panel/ColoresEvento';
import GuestList from '@/components/panel/GuestList';
import TipoCampos from '@/components/panel/TipoCampos';
import EliminarEvento from '@/components/panel/EliminarEvento';
import AgregarInvitados from '@/components/panel/AgregarInvitados';
import { esPlural, TIPO_INFO, type Tipo } from '@/lib/tipos';
import { textos } from '@/lib/i18n';
import { mananaCR } from '@/lib/fechas';
import { createClient } from '@/lib/supabase/server';
import { guardarEvento } from '../actions';

const cuando = (iso: string) =>
  new Intl.DateTimeFormat('es-CR', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'America/Costa_Rica' }).format(new Date(iso));

export default async function Evento({ params, searchParams }: { params: Promise<{ username: string }>; searchParams: Promise<{ e?: string; g?: string }> }) {
  const { username } = await params;
  const { e, g } = await searchParams;
  const sb = await createClient();
  // Una sola consulta (evento + invitados + visitas) en vez de dos seguidas: abre más rápido.
  const { data: ev } = await sb.from('events')
    .select('*, guests(id,code,nombre,idioma,telefono,created_at,visits(opened_at),calendar_adds(id))')
    .eq('username', username).maybeSingle();
  if (!ev) notFound();
  const gs = [...(ev.guests ?? [])].sort((a: any, b: any) => String(a.created_at).localeCompare(String(b.created_at)));

  const guests = (gs ?? []).map((x: any) => {
    const v: string[] = (x.visits ?? []).map((r: any) => r.opened_at).sort();
    return { id: x.id, code: x.code, nombre: x.nombre, idioma: x.idioma, telefono: x.telefono,
      visitas: v.length, ultima: v.length ? cuando(v[v.length - 1]) : null, cal: x.calendar_adds?.length ?? 0 };
  });
  const pl = esPlural(ev.anfitriones, ev.tipo);
  const tops = { es: textos('es', ev.fecha, ev.tipo, ev.anfitriones, pl).top, en: textos('en', ev.fecha, ev.tipo, ev.anfitriones, pl).top };
  const abiertos = guests.filter((x) => x.visitas > 0).length;
  const cal = guests.filter((x) => x.cal > 0).length;

  return (
    <main>
      <header className="top"><Link href="/panel" className="lnk">← Eventos</Link><span className="u">/@{ev.username}</span></header>
      <h1>{ev.anfitriones}</h1>
      <p className="mut">{TIPO_INFO[ev.tipo as Tipo]?.nombre}</p>
      {e && <p className="aviso err">{e}</p>}
      {g && <p className="aviso">Guardado.</p>}

      <section className="cifras">
        <div><b>{guests.length}</b><span>invitados</span></div>
        <div><b>{abiertos}</b><span>abrieron su sobre</span></div>
        <div><b>{cal}</b><span>agregaron al calendario</span></div>
      </section>

      <h2>Datos del evento</h2>
      <form action={guardarEvento} className="stack">
        <input type="hidden" name="username" value={ev.username} />
        <div className="grid2">
          <TipoCampos tipo={ev.tipo} anfitriones={ev.anfitriones} titulo={ev.titulo} conTitulo />
          <label>Fecha<input name="fecha" type="date" defaultValue={ev.fecha} min={ev.fecha >= mananaCR() ? mananaCR() : undefined} required />{ev.fecha >= mananaCR() && <span className="hint">Solo desde mañana en adelante</span>}</label>
          <label>Idioma por defecto<select name="idioma" defaultValue={ev.idioma}><option value="es">Español</option><option value="en">English</option></select></label>
          <label>Lugar<input name="lugar" defaultValue={ev.lugar} required /></label>
          <label>País<input name="pais" defaultValue={ev.pais} required /></label>
        </div>
        <ColoresEvento sobre={ev.color_sobre} sello={ev.color_sello} />
        <button className="btn">Guardar cambios</button>
      </form>

      <div className="hrow h2row"><h2>Invitados</h2><AgregarInvitados usuario={ev.username} /></div>
      <GuestList usuario={ev.username} tops={tops} anfitriones={ev.anfitriones} guests={guests} />

      <EliminarEvento username={ev.username} invitados={guests.length} />
    </main>
  );
}
