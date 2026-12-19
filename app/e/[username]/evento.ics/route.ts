import { eventoPublico } from '@/lib/db';
import { evento as base } from '@/lib/evento';
import { elegirLang, textos } from '@/lib/i18n';
import { hasSupabase } from '@/lib/supabase/env';
import { SITE_URL } from '@/lib/site';

// Archivo de calendario de un evento de la plataforma: /@usuario/evento.ics
export async function GET(req: Request, { params }: { params: Promise<{ username: string }> }) {
  const u = (await params).username.toLowerCase();
  const evento = (await eventoPublico(u)) ?? (!hasSupabase && u === base.slug ? base : null);
  if (!evento) return new Response('No encontrado', { status: 404 });
  const q = new URL(req.url);
  const lang = elegirLang(q.searchParams.get('lang') ?? evento.idioma, null, req.headers.get('accept-language'));
  const t = textos(lang, evento.fecha, evento.tipo, evento.anfitriones);
  const d = evento.fecha.slice(0, 10).replace(/-/g, '');
  const n = new Date(Date.UTC(+d.slice(0, 4), +d.slice(4, 6) - 1, +d.slice(6, 8) + 1)).toISOString().slice(0, 10).replace(/-/g, '');
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const l = q.searchParams.get('l');
  const url = l && l.startsWith(`${SITE_URL}/@${u}/`) ? l : `${SITE_URL}/@${u}`; // el link propio del invitado si viene en la URL
  const esc = (s: string) => s.replace(/[\\,;]/g, (c) => '\\' + c).replace(/\n/g, '\\n');
  const body = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//saveourdate//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${u}-boda@saveourdate`, `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${n}`,
    `SUMMARY:${esc(`${evento.anfitriones} · ${t.std}`)}`,
    `LOCATION:${esc(`${evento.lugar}, ${evento.pais}`)}`,
    `DESCRIPTION:${esc(`${t.formal}.\n${url}`)}`,
    `URL:${url}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(evento.anfitriones)}`, 'TRIGGER:-P7D', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n');
  return new Response(body, {
    headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': `inline; filename="${u}.ics"`, 'Cache-Control': 'public, max-age=3600' },
  });
}
