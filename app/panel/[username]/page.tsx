import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import ColoresEvento from '@/components/panel/ColoresEvento';
import GuestList from '@/components/panel/GuestList';
import TipoCampos from '@/components/panel/TipoCampos';
import EliminarEvento from '@/components/panel/EliminarEvento';
import AgregarInvitados from '@/components/panel/AgregarInvitados';
import EventoShell, { type Tab } from '@/components/panel/EventoShell';
import EventoSk from '@/components/panel/EventoSk';
import BotonGuardar from '@/components/panel/BotonGuardar';
import DatosEditable from '@/components/panel/DatosEditable';
import IrATab from '@/components/panel/IrATab';
import { TIPO_INFO, type Tipo } from '@/lib/tipos';
import { fechaCorta, mananaCR } from '@/lib/fechas';
import { cargarEvento } from '@/lib/panelEvento';
import { guardarEvento } from '../actions';

const TABS_OK = ['res', 'inv', 'dat', 'sob'];

async function EventoVista({ username, e, g, t }: { username: string; e?: string; g?: string; t?: string }) {
  const d = await cargarEvento(username);
  if (!d) notFound();
  const { ev, guests, tops, abiertos, cal } = d;
  const sin = guests.filter((x) => !x.visitas);
  return (
    <EventoShell username={ev.username} anfitriones={ev.anfitriones} sub={`${TIPO_INFO[ev.tipo as Tipo]?.nombre} · ${fechaCorta(ev.fecha)}`}
      cifras={{ inv: guests.length, abiertos, cal }} inicial={(TABS_OK.includes(t ?? '') ? t : 'res') as Tab}>
      {e && <p className="aviso err">{e}</p>}
      {g && <p className="aviso">Guardado.</p>}

      <section data-pn="res">
        <div className="cifras">
          <div><b>{guests.length}</b><span>invitados</span></div>
          <div><b>{abiertos}</b><span>abiertos</span></div>
          <div><b>{cal}</b><span>calendario</span></div>
        </div>
        {guests.length === 0 && <p className="mut">Aún no hay invitados. Agrégalos en la pestaña Invitados.</p>}
        {guests.length > 0 && sin.length === 0 && <p className="mut">Todos abrieron su sobre.</p>}
        {sin.length > 0 && (
          <>
            <p className="lab">Falta por abrir · {sin.length}</p>
            <ul className="enlista fija">
              {sin.slice(0, 5).map((x) => (<li key={x.id}><span>{x.nombre}</span><small>Sin abrir</small></li>))}
            </ul>
            <IrATab tab="inv">Ver todos los invitados</IrATab>
          </>
        )}
      </section>

      <section data-pn="inv">
        <div className="evtop"><h2 className="evtit">Invitados<small>{guests.length}</small></h2><AgregarInvitados usuario={ev.username} tipo={ev.tipo} /></div>
        <GuestList usuario={ev.username} tops={tops} anfitriones={ev.anfitriones} guests={guests} />
      </section>

      <form action={guardarEvento} className="stack" data-pn="dat sob">
        <input type="hidden" name="username" value={ev.username} />
        <div className="evtop" data-pn="sob"><h2 className="evtit">Personalización</h2></div>
        <DatosEditable tipo={ev.tipo} peligro={<EliminarEvento username={ev.username} invitados={guests.length} nombre={ev.anfitriones} />}>
        <div className="grid2">
          <TipoCampos tipo={ev.tipo} anfitriones={ev.anfitriones} titulo={ev.titulo} conTitulo />
          <label>Fecha<input name="fecha" type="date" defaultValue={ev.fecha} min={ev.fecha >= mananaCR() ? mananaCR() : undefined} required />{ev.fecha >= mananaCR() && <span className="hint">Solo desde mañana en adelante</span>}</label>
          <label>Idioma por defecto<select name="idioma" defaultValue={ev.idioma}><option value="es">Español</option><option value="en">English</option></select></label>
          <label>Lugar<input name="lugar" defaultValue={ev.lugar} required /></label>
          <label>País<input name="pais" defaultValue={ev.pais} required /></label>
        </div>
        </DatosEditable>
        <div data-pn="sob"><ColoresEvento sobre={ev.color_sobre} sello={ev.color_sello} /></div>
        <div data-pn="sob" className="guardar-bar"><BotonGuardar valor="sob" tipo={ev.tipo} titulo="Guardando la personalización" listo="Listo, personalización guardada" /></div>
      </form>
    </EventoShell>
  );
}

// El esqueleto (loading.tsx y este) tiene la misma forma que la página real: lo fijo no se vuelve a pintar.
export default async function Evento({ params, searchParams }: { params: Promise<{ username: string }>; searchParams: Promise<{ e?: string; g?: string; t?: string }> }) {
  const { username } = await params;
  const { e, g, t } = await searchParams;
  return (
    <main className="evmain">
      <Suspense fallback={<EventoSk />}><EventoVista username={username} e={e} g={g} t={t} /></Suspense>
    </main>
  );
}
