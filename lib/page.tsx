import type { Metadata } from 'next';
import { cookies, headers } from 'next/headers';
import Experience from '@/components/Experience';
import { evento, type Evento } from './evento';
import { elegirLang, textos, type Lang } from './i18n';
import { buildMarkup } from './markup';
import { nameSvg } from './nameSvg';
import { formatNombre } from './nombre';
import { SITE_URL } from './site';

export type SP = Promise<{ lang?: string }>;

// pref: idioma del invitado (gana sobre la cookie, pero no sobre ?lang=)
export async function langDe(sp: SP, pref?: string | null): Promise<Lang> {
  const q = (await sp).lang;
  const c = pref ? null : (await cookies()).get('lang')?.value;
  const a = (await headers()).get('accept-language');
  return elegirLang(q ?? pref, c, a);
}

export async function meta(sp: SP, invitado: boolean, ev: Evento = evento, pref?: string | null): Promise<Metadata> {
  const lang = await langDe(sp, pref);
  const t = textos(lang, ev.fecha, ev.tipo, ev.anfitriones);
  const title = t.titulo(ev.anfitriones);
  const description = t.desc(ev.anfitriones, ev.lugar, ev.pais);
  return {
    title,
    description,
    ...(invitado ? { robots: { index: false, follow: false } } : {}),
    alternates: { canonical: '/', languages: { es: '/?lang=es', en: '/?lang=en' } },
    openGraph: { title, description, url: '/', locale: lang === 'en' ? 'en_US' : 'es_CR', images: ['/og.jpg'] },
    twitter: { card: 'summary_large_image', title, description, images: ['/og.jpg'] },
  };
}

type Props = {
  sp: SP;
  slug?: string;                      // /[nombre]: el nombre sale del slug
  ev?: Evento;                        // evento (por defecto, el de Andrea y Steven)
  nombre?: string;                    // plataforma: nombre exacto del invitado, con tildes
  pref?: string | null;               // idioma del invitado
  track?: { u: string; c: string };   // plataforma: registrar visita y calendario
};

export async function Pagina({ sp, slug, ev = evento, nombre, pref, track }: Props) {
  const lang = await langDe(sp, pref);
  const t = textos(lang, ev.fecha, ev.tipo, ev.anfitriones);
  const n = nombre ?? formatNombre(slug);
  const cfg = {
    swipe: t.swipe, hold: t.hold, pull: t.pull, units: t.units,
    pareja: ev.anfitriones, cardFecha: t.cardFecha, fecha: ev.fecha,
    std: t.std, nos: ev.titulo?.trim() || t.nos, cardLinea: t.cardLinea(ev.lugar),
    sobre: ev.sobre ?? null, sello: ev.sello ?? null, track: track ?? null,
  };
  const url = track ? `${SITE_URL}/@${track.u}/${track.c}` : SITE_URL + '/';
  return <Experience key={lang} nombre={n} svg={nameSvg(n)} html={buildMarkup(ev, t, lang, url)} cfg={cfg} />;
}
