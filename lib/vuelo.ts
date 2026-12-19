// "El nombre viaja": al tocar un evento en la lista, su nombre se copia flotando y vuela hasta el título de la página del evento.
// El clon vive en <body>, así sobrevive al cambio de página (la navegación es del lado del cliente).
type Vuelo = { el: HTMLElement; a: DOMRect; fs: number; t0: number };
declare global { interface Window { __vuelo?: Vuelo; __vueloT?: number } }

const DUR = 560;
const EASE = 'cubic-bezier(.23,1,.32,1)';
const quieto = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export function quitarVuelo() {
  window.__vuelo?.el.remove();
  window.__vuelo = undefined;
  if (window.__vueloT) clearTimeout(window.__vueloT);
}

export function iniciarVuelo(origen: HTMLElement) {
  if (typeof window === 'undefined' || quieto()) return;
  quitarVuelo();
  const a = origen.getBoundingClientRect();
  const cs = getComputedStyle(origen);
  const el = document.createElement('div');
  el.textContent = origen.textContent ?? '';
  Object.assign(el.style, {
    position: 'fixed', left: `${a.left}px`, top: `${a.top}px`, margin: '0', zIndex: '1000', pointerEvents: 'none',
    fontFamily: cs.fontFamily, fontWeight: cs.fontWeight, fontStyle: cs.fontStyle, fontSize: cs.fontSize, lineHeight: cs.lineHeight,
    letterSpacing: cs.letterSpacing, color: cs.color, whiteSpace: 'nowrap', transformOrigin: '0 0', willChange: 'transform',
  });
  document.body.appendChild(el);
  window.__vuelo = { el, a, fs: parseFloat(cs.fontSize), t0: 0 };
  window.__vueloT = window.setTimeout(quitarVuelo, 4000); // si la página nunca llega, no se queda flotando
}

/** Hay un nombre volando que todavía no aterrizó. */
export const hayVuelo = () => typeof window !== 'undefined' && !!window.__vuelo;

/** Manda el nombre hacia `destino` (el título de la página, o su esqueleto mientras cargan los datos). */
export function aterrizar(destino: HTMLElement) {
  const v = typeof window !== 'undefined' ? window.__vuelo : undefined;
  if (!v) return;
  const b = destino.getBoundingClientRect();
  const s = parseFloat(getComputedStyle(destino).fontSize) / v.fs;
  const dx = b.left - v.a.left;
  const dy = b.top + b.height / 2 - v.a.top - (s * v.a.height) / 2;
  if (!v.t0) { v.t0 = performance.now(); v.el.style.transition = `transform ${DUR}ms ${EASE}`; }
  v.el.style.transform = `translate(${dx}px, ${dy}px) scale(${s})`;
}

/** Cuando llegó el título real: espera a que termine el vuelo, lo muestra y quita el clon. */
export function terminar(titulo: HTMLElement) {
  const v = typeof window !== 'undefined' ? window.__vuelo : undefined;
  if (!v) { titulo.style.visibility = ''; return; }
  const falta = Math.max(0, DUR + 40 - (v.t0 ? performance.now() - v.t0 : 0));
  window.setTimeout(() => { titulo.style.visibility = ''; quitarVuelo(); }, falta);
}

/** Vuelta a la lista: el nombre del título viaja hasta su tarjeta (la que tiene el mismo texto). */
export function aterrizarEnLista(contenedor: ParentNode) {
  const v = typeof window !== 'undefined' ? window.__vuelo : undefined;
  if (!v) return;
  const t = v.el.textContent;
  const destino = Array.from(contenedor.querySelectorAll<HTMLElement>('b')).find((b) => b.textContent === t);
  if (!destino) { quitarVuelo(); return; }
  destino.style.visibility = 'hidden';
  aterrizar(destino);
  terminar(destino);
}
