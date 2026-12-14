import { cache } from 'react';
import { esPlural } from '@/lib/tipos';
import { textos } from '@/lib/i18n';
import { createClient } from '@/lib/supabase/server';

const cuando = (iso: string) =>
  new Intl.DateTimeFormat('es-CR', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'America/Costa_Rica' }).format(new Date(iso));

// Una sola consulta (evento + invitados + visitas). `cache` hace que varias partes de la página compartan el mismo resultado.
export const cargarEvento = cache(async (username: string) => {
  const sb = await createClient();
  const { data: ev } = await sb.from('events')
    .select('*, guests(id,code,nombre,idioma,telefono,created_at,visits(opened_at),calendar_adds(id))')
    .eq('username', username).maybeSingle();
  if (!ev) return null;
  const gs = [...(ev.guests ?? [])].sort((a: any, b: any) => String(a.created_at).localeCompare(String(b.created_at)));
  const guests = gs.map((x: any) => {
    const v: string[] = (x.visits ?? []).map((r: any) => r.opened_at).sort();
    return { id: x.id, code: x.code, nombre: x.nombre, idioma: x.idioma, telefono: x.telefono,
      visitas: v.length, ultima: v.length ? cuando(v[v.length - 1]) : null, cal: x.calendar_adds?.length ?? 0 };
  });
  const pl = esPlural(ev.anfitriones, ev.tipo);
  const tops = { es: textos('es', ev.fecha, ev.tipo, ev.anfitriones, pl).top, en: textos('en', ev.fecha, ev.tipo, ev.anfitriones, pl).top };
  return { ev, guests, tops, abiertos: guests.filter((x) => x.visitas > 0).length, cal: guests.filter((x) => x.cal > 0).length };
});
