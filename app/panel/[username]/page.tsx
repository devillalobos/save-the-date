import Link from 'next/link';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import ColoresEvento from '@/components/panel/ColoresEvento';
import GuestList from '@/components/panel/GuestList';
import TipoCampos from '@/components/panel/TipoCampos';
import EliminarEvento from '@/components/panel/EliminarEvento';
import AgregarInvitados from '@/components/panel/AgregarInvitados';
import { CifrasSk, FormSk, ListaSk, TituloSk } from '@/components/panel/Sk';
import { TIPO_INFO, type Tipo } from '@/lib/tipos';
import { mananaCR } from '@/lib/fechas';
import { cargarEvento } from '@/lib/panelEvento';
import { guardarEvento } from '../actions';

async function Titulo({ username }: { username: string }) {
  const d = await cargarEvento(username);
  if (!d) notFound();
  return (<><h1>{d.ev.anfitriones}</h1><p className="mut">{TIPO_INFO[d.ev.tipo as Tipo]?.nombre}</p></>);
}

async function Cifras({ username }: { username: string }) {
  const d = await cargarEvento(username);
  if (!d) return null;
  return (
    <section className="cifras">
      <div><b>{d.guests.length}</b><span>invitados</span></div>
      <div><b>{d.abiertos}</b><span>abrieron su sobre</span></div>
      <div><b>{d.cal}</b><span>agregaron al calendario</span></div>
    </section>
  );
}

async function Formulario({ username }: { username: string }) {
  const d = await cargarEvento(username);
  if (!d) return null;
  const ev = d.ev;
  return (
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
  );
}

async function Invitados({ username }: { username: string }) {
  const d = await cargarEvento(username);
  if (!d) return null;
  return <GuestList usuario={username} tops={d.tops} anfitriones={d.ev.anfitriones} guests={d.guests} />;
}

async function Eliminar({ username }: { username: string }) {
  const d = await cargarEvento(username);
  if (!d) return null;
  return <EliminarEvento username={username} invitados={d.guests.length} />;
}

// El esqueleto de la página (loading.tsx) y esta estructura son iguales: lo fijo no se vuelve a pintar, solo se rellenan los datos.
export default async function Evento({ params, searchParams }: { params: Promise<{ username: string }>; searchParams: Promise<{ e?: string; g?: string }> }) {
  const { username } = await params;
  const { e, g } = await searchParams;
  return (
    <main>
      <header className="top"><Link href="/panel" className="lnk">← Eventos</Link><span className="u">/@{username}</span></header>
      <Suspense fallback={<TituloSk />}><Titulo username={username} /></Suspense>
      {e && <p className="aviso err">{e}</p>}
      {g && <p className="aviso">Guardado.</p>}

      <Suspense fallback={<CifrasSk />}><Cifras username={username} /></Suspense>

      <h2>Datos del evento</h2>
      <Suspense fallback={<FormSk />}><Formulario username={username} /></Suspense>

      <div className="hrow h2row"><h2>Invitados</h2><AgregarInvitados usuario={username} /></div>
      <Suspense fallback={<ListaSk />}><Invitados username={username} /></Suspense>

      <Suspense fallback={null}><Eliminar username={username} /></Suspense>
    </main>
  );
}
