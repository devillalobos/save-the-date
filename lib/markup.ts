import { hwSvg } from './nameSvg';
import type { Evento } from './evento';
import type { Lang, Textos } from './i18n';

const ORN =
  '<svg class="orn" viewBox="0 0 160 14" aria-hidden="true"><path d="M2 7H62M98 7H158" stroke="#A8864A" stroke-width=".8"/><path d="M80 1.5l5.5 5.5L80 12.5 74.5 7z" fill="none" stroke="#A8864A" stroke-width=".8"/><circle cx="68" cy="7" r="1.2" fill="#A8864A"/><circle cx="92" cy="7" r="1.2" fill="#A8864A"/></svg>';
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

// Escritura a mano: los textos largos se encogen para caber en el marco
const hw = (t: string) => {
  const long = t.length > 11;
  return hwSvg(t, long ? 'hw hwlong' : 'hw');
};

function ics(ev: Evento, t: Textos) {
  const d = ev.fecha.slice(0, 10).replace(/-/g, '');
  const next = new Date(Date.UTC(+d.slice(0, 4), +d.slice(4, 6) - 1, +d.slice(6, 8) + 1)).toISOString().slice(0, 10).replace(/-/g, '');
  const body = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//saveourdate//ES', 'BEGIN:VEVENT',
    `UID:${ev.slug}@saveourdate`, `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${next}`,
    `SUMMARY:${ev.novia} & ${ev.novio}`, `LOCATION:${ev.lugar}, ${ev.pais}`, `DESCRIPTION:${t.std}`,
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
  return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(body);
}

export function buildMarkup(ev: Evento, t: Textos, lang: Lang) {
  const A = ev.novia[0], B = ev.novio[0];
  const mono = `<span class="mono">${esc(A)} <i>&amp;</i> ${esc(B)}</span>`;
  const sec = (wm: string, inner: string) => `<section class="sec"><div class="fr"></div>${mono}<span class="wm">${esc(wm)}</span><div class="rv">${inner}</div></section>`;
  const year = ev.fecha.slice(0, 4);
  const other = lang === 'es' ? 'en' : 'es';
  return `<audio id="bgm" src="${ev.musica}" loop preload="auto" playsinline></audio><button id="mute" aria-label="${t.musica}"><i></i><i></i><i></i></button><a id="lang" href="?lang=${other}" hreflang="${other}" aria-label="${other === 'en' ? 'English' : 'Español'}"><b${lang === 'es' ? ' class="on"' : ''}>ES</b><span>·</span><b${lang === 'en' ? ' class="on"' : ''}>EN</b></a><div id="load"></div>
<div id="hola"><i>${t.hola}</i><h1 id="nombre"></h1></div>
<div class="ui" id="top"><b>${esc(ev.novia)} &amp; ${esc(ev.novio)}</b><i>${t.top}</i></div>
<svg id="ring" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="56" fill="none" stroke="rgba(79,107,85,.18)" stroke-width="1.5"/><circle id="arc" cx="60" cy="60" r="56" fill="none" stroke="#4F6B55" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="352" stroke-dashoffset="352"/></svg>
<div class="ui" id="hint">${t.swipe}</div>
<main id="inv"><div id="track">
<section class="sec" id="s1"><img id="s1img" alt="${esc(`${t.std}, ${ev.novia} & ${ev.novio}, ${t.cardFecha}`)}" style="position:absolute;left:0;top:0;width:0;height:0;max-width:none"></section>
${sec(A, `<span class="cap">${t.boda}</span>${ORN}${hw(ev.novia)}${hwSvg('&', 'hw hwy')}${hw(ev.novio)}`)}
${sec((t.diaMes.match(/[A-Za-zÁÉÍÓÚáéíóú]{3,}/)?.[0][0] || 'M').toUpperCase(), `<span class="cap">${t.acomp}</span>${ORN}${hw(t.diaMes)}<span class="serif" style="font-size:clamp(28px,8vw,40px)">${year}</span>`)}
${sec(ev.lugar[0], `<span class="cap">${t.celebrar}</span>${ORN}${hw(ev.lugar)}<span class="small">${t.nota}</span>`)}
${sec('∞', `<span class="cap">${t.faltan}</span>${ORN}<div id="cd" style="display:flex;gap:clamp(14px,5vw,34px);margin:14px 0 6px"></div><span class="small">${t.si}</span>`)}
${sec(B, `<span class="cap">${t.std}</span>${hw(t.corta)}<div class="line"></div><span class="cap" style="letter-spacing:.22em">${t.formal}</span><a class="btn" href="${ics(ev, t)}" download="${ev.slug}.ics">${t.cal}</a>`)}
</div><div id="ih">${t.swipe}</div></main>`;
}
