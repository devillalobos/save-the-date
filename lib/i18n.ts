import { esPlural, type Tipo } from './tipos';

export type Lang = 'es' | 'en';
export const LANGS: Lang[] = ['es', 'en'];

const MES = {
  es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
};
const ord = (d: number) => d + (d % 10 === 1 && d !== 11 ? 'st' : d % 10 === 2 && d !== 12 ? 'nd' : d % 10 === 3 && d !== 13 ? 'rd' : 'th');

// Fecha en la zona del evento (sin depender de la zona del servidor)
function partes(iso: string) {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return { y, m, d };
}


// ───────── Textos que dependen del tipo de evento ─────────
// Para un tipo nuevo: agrega su entrada aquí. Los que no tengan entrada usan "otro" (neutro).
type TT = { top: string; si: string; nos: string; celebra: string; celebrar: string; acomp: string; espera: string };
type Dic = Record<Lang, (plural: boolean) => TT>;
const verbo = (p: boolean, es: [string, string], en: [string, string], l: Lang) => (l === 'es' ? (p ? es[0] : es[1]) : p ? en[0] : en[1]);

const TOP = (l: Lang, p: boolean) => verbo(p, ['tienen algo que contarte', 'tiene algo que contarte'], ['have something to tell you', 'has something to tell you'], l);
const ACOMP = (l: Lang, p: boolean) => verbo(p, ['Acompáñanos el', 'Acompáñame el'], ['Join us on', 'Join me on'], l);
const ESPERA = (l: Lang, p: boolean) => verbo(p, ['Te esperamos', 'Te espero'], ['Join us', 'Join me'], l);

const DICT: Record<'boda' | 'cumpleanos' | 'otro', Dic> = {
  boda: {
    es: (p) => ({ top: TOP('es', p), si: 'para decir “sí”', nos: 'Nos casamos', celebra: 'para celebrar la boda de', celebrar: 'Celebraremos en', acomp: ACOMP('es', p), espera: ESPERA('es', p) }),
    en: (p) => ({ top: TOP('en', p), si: 'until we say “I do”', nos: 'We’re getting married', celebra: 'to celebrate the wedding of', celebrar: 'We will celebrate in', acomp: ACOMP('en', p), espera: ESPERA('en', p) }),
  },
  cumpleanos: {
    es: (p) => ({ top: TOP('es', p), si: 'para la fiesta', nos: '¡Vamos a celebrar!', celebra: 'para celebrar el cumpleaños de', celebrar: 'La fiesta será en', acomp: ACOMP('es', p), espera: ESPERA('es', p) }),
    en: (p) => ({ top: TOP('en', p), si: 'until the party', nos: 'Let’s celebrate!', celebra: 'to celebrate the birthday of', celebrar: 'The party is at', acomp: ACOMP('en', p), espera: ESPERA('en', p) }),
  },
  otro: {
    es: (p) => ({ top: TOP('es', p), si: 'para el gran día', nos: verbo(p, ['Te invitamos', 'Te invito'], ['', ''], 'es'), celebra: 'para celebrar con', celebrar: 'Será en', acomp: ACOMP('es', p), espera: ESPERA('es', p) }),
    en: (p) => ({ top: TOP('en', p), si: 'until the big day', nos: 'You’re invited', celebra: 'to celebrate with', celebrar: 'It will be at', acomp: ACOMP('en', p), espera: ESPERA('en', p) }),
  },
};
const clave = (t: Tipo): keyof typeof DICT => (t === 'boda' || t === 'cumpleanos' ? t : 'otro');

export function textos(lang: Lang, fechaIso: string, tipo: Tipo = 'boda', anfitriones = '', plural?: boolean) {
  const base = textosBase(lang, fechaIso);
  const p = plural ?? esPlural(anfitriones, tipo);
  const x = DICT[clave(tipo)][lang](p);
  return {
    ...base, ...x,
    titulo: (a: string) => `${a} ${x.top}`,
    desc: (a: string, lugar: string, pais: string) => `${a} ${x.top}. ${base.fechaLarga} · ${lugar}, ${pais}.`,
  };
}

function textosBase(lang: Lang, fechaIso: string) {
  const { y, m, d } = partes(fechaIso);
  const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  const DIA = { es: ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] };
  const p2 = (n: number) => String(n).padStart(2, '0');
  const yy = String(y).slice(2);
  if (lang === 'en')
    return {
      hola: 'Hi,',
      top: 'have something to tell you',
      swipe: 'Swipe',
      hold: 'Press and hold the seal',
      pull: 'Swipe to pull out the card',
      boda: 'For the wedding of',
      acomp: 'Join us on',
      diaMes: `${MES.en[m - 1]} ${ord(d)}`,
      celebrar: 'We will celebrate in',
      nota: 'Venue and time in the formal invitation',
      faltan: 'Only',
      units: ['days', 'hours', 'min', 'sec'],
      si: 'until we say “I do”',
      std: 'Save the date',
      corta: `${p2(m)} · ${p2(d)} · ${yy}`,
      formal: 'Formal invitation to follow',
      cal: 'Add to calendar',
      cardFecha: `${MES.en[m - 1]} ${ord(d)}, ${y}`,
      fechaLarga: `${MES.en[m - 1]} ${d}, ${y}`,
      nos: 'We’re getting married',
      espera: 'Join us', celebra: 'to celebrate the wedding of', rDia: 'Day', rFech: 'Date', rLug: 'Place', diaSem: DIA.en[wd], diaCorto: `${DIA.en[wd]}, ${MES.en[m - 1]} ${ord(d)}`,
      rFecha: `${DIA.en[wd]}, ${MES.en[m - 1]} ${d}, ${y}`,
      cardLinea: (lugar: string) => `${p2(m)} · ${p2(d)} · ${y} — ${lugar}`,
      musica: 'Music',
      y: 'and',
    };
  return {
    hola: 'Hola,',
    top: 'tienen algo que contarte',
    swipe: 'Desliza',
    hold: 'Mantén presionado el sello',
    pull: 'Desliza para sacar la tarjeta',
    boda: 'Para la boda de',
    acomp: 'Acompáñanos el',
    diaMes: `${d} de ${MES.es[m - 1]}`,
    celebrar: 'Celebraremos en',
    nota: 'Lugar y hora en la invitación formal',
    faltan: 'Faltan',
    units: ['días', 'horas', 'min', 'seg'],
    si: 'para decir “sí”',
    std: 'Save the date',
    corta: `${p2(d)} · ${p2(m)} · ${yy}`,
    formal: 'Invitación formal por llegar',
    cal: 'Agregar al calendario',
    cardFecha: `${d} de ${MES.es[m - 1]} de ${y}`,
    fechaLarga: `${d} de ${MES.es[m - 1]} de ${y}`,
    nos: 'Nos casamos',
    espera: 'Te esperamos', celebra: 'para celebrar la boda de', rDia: 'Día', rFech: 'Fecha', rLug: 'Lugar', diaSem: DIA.es[wd][0].toUpperCase() + DIA.es[wd].slice(1), diaCorto: `${DIA.es[wd][0].toUpperCase() + DIA.es[wd].slice(1)} ${d} de ${MES.es[m - 1]}`,
    rFecha: `${DIA.es[wd][0].toUpperCase() + DIA.es[wd].slice(1)} ${d} de ${MES.es[m - 1]} de ${y}`,
    cardLinea: (lugar: string) => `${d} · ${p2(m)} · ${y} — ${lugar}`,
    musica: 'Música',
    y: 'y',
  };
}
export type Textos = ReturnType<typeof textos>;

// Idioma: español por defecto. Solo cambia a inglés con ?lang=en (o si ese link ya se abrió antes).
export function elegirLang(q?: string | null, cookie?: string | null, _accept?: string | null): Lang {
  if (q === 'en' || q === 'es') return q;
  if (cookie === 'en' || cookie === 'es') return cookie;
  return 'es';
}
