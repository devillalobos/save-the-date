import { cache } from 'react';
import type { Evento } from './evento';
import type { Tipo } from './tipos';
import { hasSupabase } from './supabase/env';
import { createPublic } from './supabase/server';

type Fila = {
  username: string; tipo: Tipo; anfitriones: string; titulo: string | null; fecha: string; lugar: string; pais: string; musica: string;
  color_sobre: string | null; color_sello: string | null; color_acento: string | null; idioma: 'es' | 'en';
};

export const aEvento = (e: Fila): Evento => ({
  slug: e.username, tipo: e.tipo, anfitriones: e.anfitriones, titulo: e.titulo, fecha: e.fecha, lugar: e.lugar, pais: e.pais, musica: e.musica,
  sobre: e.color_sobre, sello: e.color_sello, acento: e.color_acento, idioma: e.idioma,
  icsBase: `/@${e.username}/evento.ics`,
});

export const invitacion = cache(async (username: string, code: string) => {
  if (!hasSupabase) return null;
  const { data } = await createPublic().rpc('public_invitation', { p_username: username, p_code: code });
  if (!data) return null;
  return { ev: aEvento(data.event as Fila), nombre: data.guest.nombre as string, idioma: data.guest.idioma as 'es' | 'en' };
});

export async function eventoPublico(username: string) {
  if (!hasSupabase) return null;
  const { data } = await createPublic().rpc('public_event', { p_username: username });
  return data ? aEvento(data as Fila) : null;
}
