'use server';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { esHex } from '@/lib/colores';
import { esTipo } from '@/lib/tipos';
import { esFutura } from '@/lib/fechas';
import { createClient } from '@/lib/supabase/server';

const txt = (f: FormData, k: string) => String(f.get(k) ?? '').trim();
const err = (to: string, m: string): never => redirect(`${to}${to.includes('?') ? '&' : '?'}e=${encodeURIComponent(m)}`);

export async function entrar(f: FormData) {
  const sb = await createClient();
  const { error } = await sb.auth.signInWithPassword({ email: txt(f, 'email'), password: String(f.get('password') ?? '') });
  if (error) err('/panel/login', 'Correo o contraseña incorrectos');
  redirect('/panel');
}

export async function enviarLink(f: FormData) {
  const h = await headers();
  const origin = `${h.get('x-forwarded-proto') ?? 'https'}://${h.get('host')}`;
  const sb = await createClient();
  const { error } = await sb.auth.signInWithOtp({
    email: txt(f, 'email'),
    options: { emailRedirectTo: `${origin}/panel/auth/callback`, shouldCreateUser: false },
  });
  if (error) err('/panel/login', 'No se pudo enviar el link. Revisa el correo.');
  redirect('/panel/login?ok=1');
}

export async function entrarConGoogle() {
  const h = await headers();
  const origin = `${h.get('x-forwarded-proto') ?? 'https'}://${h.get('host')}`;
  const sb = await createClient();
  const { data, error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: `${origin}/panel/auth/callback` } });
  if (error || !data?.url) err('/panel/login', 'No se pudo entrar con Google. Inténtalo de nuevo.');
  redirect(data!.url);
}

export async function salir() {
  await (await createClient()).auth.signOut();
  redirect('/panel/login');
}

export async function crearEvento(f: FormData) {
  const sb = await createClient();
  const { data: u } = await sb.auth.getUser();
  if (!u.user) redirect('/panel/login');
  const volver = txt(f, 'volver') === '/panel/nuevo' ? '/panel/nuevo' : '/panel';
  const username = txt(f, 'username').toLowerCase().replace(/^@/, '');
  if (!/^[a-z0-9_]{3,30}$/.test(username)) err(volver, 'El usuario va en minúsculas, sin espacios: 3 a 30 letras, números o _');
  if (['nuevo', 'login', 'auth'].includes(username)) err(volver, 'Ese usuario está reservado, prueba con otro');
  if (!esFutura(txt(f, 'fecha'))) err(volver, 'La fecha del evento debe ser desde mañana en adelante');
  const { error } = await sb.from('events').insert({
    owner_id: u.user!.id, username, tipo: esTipo(txt(f, 'tipo')) ? txt(f, 'tipo') : 'otro', anfitriones: txt(f, 'anfitriones'),
    fecha: txt(f, 'fecha'), lugar: txt(f, 'lugar'),
  });
  if (error) err(volver, error.code === '23505' ? 'Ese usuario ya existe, prueba con otro' : 'No se pudo crear el evento');
  redirect(`/panel/${username}`);
}

export async function guardarEvento(f: FormData) {
  const username = txt(f, 'username');
  const t = txt(f, 't') === 'sob' ? 'sob' : 'dat'; // pestaña a la que se vuelve
  const sb = await createClient();
  const color = (k: string) => (esHex(txt(f, k)) ? txt(f, k) : null);
  // Cada pestaña guarda solo lo suyo: los datos están bloqueados (y no se envían) mientras se personaliza el sobre.
  let cambios: Record<string, unknown>;
  if (t === 'sob') {
    cambios = { color_sobre: color('color_sobre'), color_sello: color('color_sello') };
  } else {
    // La fecha solo puede cambiarse a una futura; si no la tocas, se conserva aunque el evento ya haya pasado.
    const { data: actual } = await sb.from('events').select('fecha').eq('username', username).maybeSingle();
    if (txt(f, 'fecha') !== actual?.fecha && !esFutura(txt(f, 'fecha'))) err(`/panel/${username}?t=${t}`, 'La fecha del evento debe ser desde mañana en adelante');
    cambios = {
      tipo: esTipo(txt(f, 'tipo')) ? txt(f, 'tipo') : 'otro', anfitriones: txt(f, 'anfitriones'), titulo: txt(f, 'titulo') || null, fecha: txt(f, 'fecha'), lugar: txt(f, 'lugar'), pais: txt(f, 'pais'),
      idioma: txt(f, 'idioma') === 'en' ? 'en' : 'es',
    };
  }
  const { error } = await sb.from('events').update(cambios).eq('username', username);
  if (error) err(`/panel/${username}?t=${t}`, 'No se pudo guardar');
  redirect(`/panel/${username}?g=${Date.now()}&t=${t}`); // la marca cambia la dirección en cada guardado, para que el panel sepa que terminó
}

type Fila = { nombre: string; idioma?: string; telefono?: string };
const limpiar = (r: Fila) => ({
  nombre: String(r.nombre ?? '').trim().slice(0, 120),
  idioma: /^(en|english|ingl)/i.test(String(r.idioma ?? '').trim()) ? 'en' : 'es',
  telefono: String(r.telefono ?? '').replace(/[^\d+]/g, '').slice(0, 20) || null,
});

async function eventoDe(username: string) {
  const sb = await createClient();
  const { data } = await sb.from('events').select('id').eq('username', username).maybeSingle(); // RLS: solo si es tuyo
  if (!data) redirect('/panel');
  return { sb, id: data!.id as string };
}

export async function agregarInvitado(f: FormData) {
  const username = txt(f, 'username');
  const { sb, id } = await eventoDe(username);
  const g = limpiar({ nombre: txt(f, 'nombre'), idioma: txt(f, 'idioma'), telefono: txt(f, 'telefono') });
  if (!g.nombre) err(`/panel/${username}`, 'Escribe el nombre del invitado');
  const { error } = await sb.from('guests').insert({ event_id: id, ...g });
  if (error) err(`/panel/${username}`, 'No se pudo agregar');
  redirect(`/panel/${username}`);
}

export async function importarInvitados(username: string, filas: Fila[]) {
  const { sb, id } = await eventoDe(username);
  const lista = filas.slice(0, 1000).map(limpiar).filter((g) => g.nombre);
  if (!lista.length) return { ok: false, n: 0 };
  const { error } = await sb.from('guests').insert(lista.map((g) => ({ event_id: id, ...g })));
  return { ok: !error, n: error ? 0 : lista.length };
}

export async function marcarEnviado(username: string, guestId: string, enviado: boolean) {
  const sb = await createClient();
  const { error } = await sb.from('guests').update({ enviado_at: enviado ? new Date().toISOString() : null }).eq('id', guestId);
  return { ok: !error };
}

export async function cambiarTelefono(username: string, guestId: string, telefono: string) {
  const sb = await createClient();
  const { error } = await sb.from('guests').update({ telefono: telefono.trim().slice(0, 30) || null }).eq('id', guestId);
  return { ok: !error };
}

export async function borrarInvitado(username: string, guestId: string) {
  const sb = await createClient();
  await sb.from('guests').delete().eq('id', guestId); // RLS: solo invitados de tus eventos
  redirect(`/panel/${username}`);
}

export async function borrarEvento(f: FormData) {
  const username = txt(f, 'username');
  if (txt(f, 'confirmar') !== username) err(`/panel/${username}?t=dat`, 'Escribe el usuario del evento para confirmar');
  const sb = await createClient();
  const { data, error } = await sb.from('events').delete().eq('username', username).select('id'); // RLS: solo eventos tuyos; borra invitados, visitas y calendario en cascada
  if (error || !data?.length) err(`/panel/${username}?t=dat`, 'No se pudo eliminar el evento');
  redirect('/panel');
}
