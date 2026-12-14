import type { Metadata } from 'next';
import { cookies, headers } from 'next/headers';
import Experience from '@/components/Experience';
import { evento } from './evento';
import { elegirLang, textos, type Lang } from './i18n';
import { buildMarkup } from './markup';
import { nameSvg } from './nameSvg';
import { formatNombre } from './nombre';
import { SITE_URL } from './site';

export type SP = Promise<{ lang?: string }>;

export async function langDe(sp: SP): Promise<Lang> {
  const q = (await sp).lang;
  const c = (await cookies()).get('lang')?.value;
  const a = (await headers()).get('accept-language');
  return elegirLang(q, c, a);
}

export async function meta(sp: SP, invitado: boolean): Promise<Metadata> {
  const lang = await langDe(sp);
  const t = textos(lang, evento.fecha);
  const title = t.titulo(evento.novia, evento.novio);
  const description = t.desc(evento.novia, evento.novio, evento.lugar, evento.pais);
  return {
    title,
    description,
    ...(invitado ? { robots: { index: false, follow: false } } : {}),
    alternates: { canonical: '/', languages: { es: '/?lang=es', en: '/?lang=en' } },
    openGraph: { title, description, url: '/', locale: lang === 'en' ? 'en_US' : 'es_CR', images: ['/og.jpg'] },
    twitter: { card: 'summary_large_image', title, description, images: ['/og.jpg'] },
  };
}

export async function Pagina({ sp, slug }: { sp: SP; slug?: string }) {
  const lang = await langDe(sp);
  const t = textos(lang, evento.fecha);
  const n = formatNombre(slug);
  const cfg = {
    swipe: t.swipe, hold: t.hold, pull: t.pull, units: t.units,
    pareja: `${evento.novia} & ${evento.novio}`, cardFecha: t.cardFecha, fecha: evento.fecha,
    std: t.std, nos: t.nos, cardLinea: t.cardLinea(evento.lugar),
  };
  return <Experience key={lang} nombre={n} svg={nameSvg(n)} html={buildMarkup(evento, t, lang, SITE_URL + '/')} cfg={cfg} />;
}
