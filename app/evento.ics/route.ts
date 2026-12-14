import { evento } from '@/lib/evento';
import { elegirLang, textos } from '@/lib/i18n';
import { SITE_URL } from '@/lib/site';

// Archivo de calendario: en iPhone abre "Agregar al calendario"; en Android/Mac abre la app de calendario.
export function GET(req: Request) {
  const u = new URL(req.url);
  const lang = elegirLang(u.searchParams.get('lang'), null, req.headers.get('accept-language'));
  const t = textos(lang, evento.fecha, evento.tipo, evento.anfitriones);
  const d = evento.fecha.slice(0, 10).replace(/-/g, '');
  const n = new Date(Date.UTC(+d.slice(0, 4), +d.slice(4, 6) - 1, +d.slice(6, 8) + 1)).toISOString().slice(0, 10).replace(/-/g, '');
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const url = `${SITE_URL}/`;
  const esc = (s: string) => s.replace(/[\\,;]/g, (c) => '\\' + c).replace(/\n/g, '\\n');
  const body = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//saveourdate//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${evento.slug}-boda@saveourdate`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${d}`,
    `DTEND;VALUE=DATE:${n}`,
    `SUMMARY:${esc(`${evento.anfitriones} · ${t.std}`)}`,
    `LOCATION:${esc(`${evento.lugar}, ${evento.pais}`)}`,
    `DESCRIPTION:${esc(`${t.formal}.\n${url}`)}`,
    `URL:${url}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(evento.anfitriones)}`, 'TRIGGER:-P7D', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n');
  return new Response(body, {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': `inline; filename="${evento.slug}.ics"`,
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
