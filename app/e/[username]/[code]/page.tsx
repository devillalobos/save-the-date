import { notFound } from 'next/navigation';
import { evento } from '@/lib/evento';
import { invitacion } from '@/lib/db';
import { hasSupabase } from '@/lib/supabase/env';
import { formatNombre } from '@/lib/nombre';
import { Pagina, meta, type SP } from '@/lib/page';

// Se llega aquí por reescritura desde /@usuario/código (ver middleware.ts).
type P = { params: Promise<{ username: string; code: string }>; searchParams: SP };

// Sin Supabase configurado, /@andreasteven/<nombre> sigue mostrando el evento original.
async function cargar(params: P['params']) {
  const { username, code } = await params;
  const u = username.toLowerCase();
  const db = await invitacion(u, code);
  if (db) return { ev: db.ev, nombre: db.nombre, pref: db.idioma, track: { u, c: code } };
  if (!hasSupabase && u === evento.slug) return { ev: evento, nombre: formatNombre(code), pref: null, track: undefined };
  return null;
}

// La vista previa no muestra el nombre del invitado y no se indexa.
export async function generateMetadata({ params, searchParams }: P) {
  const x = await cargar(params);
  return x ? meta(searchParams, true, x.ev, x.pref) : { robots: { index: false, follow: false } };
}

export default async function Invitado({ params, searchParams }: P) {
  const x = await cargar(params);
  if (!x) notFound();
  return <Pagina sp={searchParams} ev={x.ev} nombre={x.nombre} pref={x.pref} track={x.track} />;
}
