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

export function textos(lang: Lang, fechaIso: string) {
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
      nos: 'We’re getting married',
      espera: 'Join us', celebra: 'to celebrate the wedding of', rDia: 'Day', rFech: 'Date', rLug: 'Place', diaSem: DIA.en[wd], diaCorto: `${DIA.en[wd]}, ${MES.en[m - 1]} ${ord(d)}`,
      rBoda: (a: string, b: string) => `${a} & ${b}’s wedding`,
      rFecha: `${DIA.en[wd]}, ${MES.en[m - 1]} ${d}, ${y}`,
      cardLinea: (lugar: string) => `${p2(m)} · ${p2(d)} · ${y} — ${lugar}`,
      musica: 'Music',
      y: 'and',
      desc: (a: string, b: string, lugar: string, pais: string) =>
        `${a} & ${b} have something to tell you. ${MES.en[m - 1]} ${d}, ${y} · ${lugar}, ${pais}.`,
      titulo: (a: string, b: string) => `${a} & ${b} have something to tell you`,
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
    nos: 'Nos casamos',
    espera: 'Te esperamos', celebra: 'para celebrar la boda de', rDia: 'Día', rFech: 'Fecha', rLug: 'Lugar', diaSem: DIA.es[wd][0].toUpperCase() + DIA.es[wd].slice(1), diaCorto: `${DIA.es[wd][0].toUpperCase() + DIA.es[wd].slice(1)} ${d} de ${MES.es[m - 1]}`,
    rBoda: (a: string, b: string) => `Boda de ${a} & ${b}`,
    rFecha: `${DIA.es[wd][0].toUpperCase() + DIA.es[wd].slice(1)} ${d} de ${MES.es[m - 1]} de ${y}`,
    cardLinea: (lugar: string) => `${d} · ${p2(m)} · ${y} — ${lugar}`,
    musica: 'Música',
    y: 'y',
    desc: (a: string, b: string, lugar: string, pais: string) =>
      `${a} & ${b} tienen algo que contarte. ${d} de ${MES.es[m - 1]} de ${y} · ${lugar}, ${pais}.`,
    titulo: (a: string, b: string) => `${a} & ${b} tienen algo que contarte`,
  };
}
export type Textos = ReturnType<typeof textos>;

// Idioma: español por defecto. Solo cambia a inglés con ?lang=en (o si ese link ya se abrió antes).
export function elegirLang(q?: string | null, cookie?: string | null, _accept?: string | null): Lang {
  if (q === 'en' || q === 'es') return q;
  if (cookie === 'en' || cookie === 'es') return cookie;
  return 'es';
}
