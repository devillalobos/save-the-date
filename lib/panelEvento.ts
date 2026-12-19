import { cache } from 'react';
import { esPlural } from '@/lib/tipos';
import { textos } from '@/lib/i18n';
import { createClient } from '@/lib/supabase/server';

const cuando = (iso: string) =>
  new Intl.DateTimeFormat('es-CR', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'America/Costa_Rica' }).format(new Date(iso));

// Tiempo mínimo que se ve el esqueleto, para que no parpadee cuando los datos llegan casi al instante.
export const CARGA_MIN_MS = 700;
export async function esperarMinimo(inicio: number) {
  const falta = CARGA_MIN_MS - (Date.now() - inicio);
  if (falta > 0) await new Promise((r) => setTimeout(r, falta));
}

// Una sola consulta (evento + invitados + visitas). `cache` hace que varias partes de la página compartan el mismo resultado.
export const cargarEvento = cache(async (username: string) => {
  const inicio = Date.now();
  const sb = await createClient();
  const { data: ev } = await sb.from('events')
    .select('*, guests(id,code,nombre,idioma,telefono,enviado_at,created_at,visits(opened_at),calendar_adds(id))')
    .eq('username', username).maybeSingle();
  await esperarMinimo(inicio);
  if (!ev) return null;
  const gs = [...(ev.guests ?? [])].sort((a: any, b: any) => String(a.created_at).localeCompare(String(b.created_at)));
  const guests = gs.map((x: any) => {
    const v: string[] = (x.visits ?? []).map((r: any) => r.opened_at).sort();
    return { id: x.id, code: x.code, nombre: x.nombre, idioma: x.idioma, telefono: x.telefono, enviado: !!x.enviado_at,
      visitas: v.length, ultima: v.length ? cuando(v[v.length - 1]) : null, cal: x.calendar_adds?.length ?? 0 };
  });
  const pl = esPlural(ev.anfitriones, ev.tipo);
  const tops = { es: textos('es', ev.fecha, ev.tipo, ev.anfitriones, pl).top, en: textos('en', ev.fecha, ev.tipo, ev.anfitriones, pl).top };
  return { ev, guests, tops, abiertos: guests.filter((x) => x.visitas > 0).length, cal: guests.filter((x) => x.cal > 0).length };
});
