'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { SELLOS, SOBRES } from '@/lib/colores';
import { recolorCanvas } from '@/lib/recolor';

type Op = { n: string; hex: string | null };
// null = la foto original: olivo y dorado.
const BASE: Record<string, string> = { Olivo: '#566236', Dorado: '#c9a24d' };
const muestra = (o: Op) => o.hex ?? BASE[o.n] ?? '#999';

function Campo({ orden, nombre, titulo, opciones, valor, set, editando, caja }: { orden: number; nombre: string; titulo: string; opciones: Op[]; valor: string | null; set: (v: string | null) => void; editando: boolean; caja: (el: HTMLDivElement | null) => void }) {
  const preset = opciones.find((o) => o.hex === valor);
  const personalizado = valor !== null && !preset;
  const actual = preset ?? (personalizado ? { n: 'Personalizado', hex: valor } : opciones[0]);
  const hex = personalizado ? valor! : muestra(actual);
  return (
    <div className="pitem" ref={caja}>
      <input type="hidden" name={nombre} value={valor ?? ''} />
      {/* Lectura: píldora con el color elegido */}
      <div className="phead" aria-hidden={editando}>
        <span className="pdot" style={{ background: hex }} />
        <div><span className="ps">{titulo}</span><b>{actual.n}</b></div>
      </div>
      {/* Edición: título y nombre, y los círculos que salen desde el elegido */}
      <div className="plab"><span className="ps">{titulo}</span><b>{actual.n}</b></div>
      <div className="pmore" aria-hidden={!editando}>
        {opciones.map((o, i) => (
          <button type="button" key={o.n} tabIndex={editando ? 0 : -1} className={'pd' + (valor === o.hex ? ' on' : '')} style={{ background: muestra(o), transitionDelay: editando ? `${orden * 130 + i * 38}ms` : '0ms' }} aria-label={o.n} aria-pressed={valor === o.hex} onClick={() => set(o.hex)} />
        ))}
        <label className={'pd otro' + (personalizado ? ' on' : '')} style={{ ...(personalizado ? { background: valor! } : {}), transitionDelay: editando ? `${orden * 130 + opciones.length * 38}ms` : '0ms' }} aria-label="Otro color">
          <input type="color" tabIndex={editando ? 0 : -1} value={valor ?? '#4f5a30'} onChange={(e) => set(e.target.value)} />
        </label>
      </div>
    </div>
  );
}

// Vista previa arriba (el sobre cerrado y el sello con los colores elegidos, misma técnica que la invitación) y los colores debajo.
export default function ColoresEvento({ sobre, sello, editando }: { sobre: string | null; sello: string | null; editando: boolean }) {
  const [so, setSo] = useState(sobre);
  const [se, setSe] = useState(sello);
  const cv = useRef<HTMLCanvasElement>(null);
  const imgs = useRef<{ e?: HTMLImageElement; s?: HTMLImageElement }>({});
  const [listo, setListo] = useState(0);

  useEffect(() => {
    const load = (src: string) => new Promise<HTMLImageElement>((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = src; });
    Promise.all([load('/closed.webp'), load('/seal.webp')]).then(([e, s]) => { imgs.current = { e, s }; setListo((n) => n + 1); });
  }, []);

  useEffect(() => {
    const { e, s } = imgs.current; const c = cv.current;
    if (!e || !s || !c) return;
    c.width = e.width; c.height = e.height;
    const g = c.getContext('2d')!;
    g.drawImage(so ? recolorCanvas(e, so) : e, 0, 0);
    const w = e.width * 0.17, h = w * (s.height / s.width);
    g.drawImage(se ? recolorCanvas(s, se) : s, (e.width - w) / 2, e.height * 0.5 - h / 2 + e.height * 0.12, w, h);
  }, [so, se, listo]);

  // Al pasar de lectura a edición (y al revés) las cajas se abren y se cierran en vez de saltar: se mide dónde estaban y se anima hasta donde quedan.
  const cajas = useRef<(HTMLDivElement | null)[]>([]);
  const medidas = useRef<{ x: number; y: number; w: number; h: number }[]>([]);
  const medir = () => {
    const base = cajas.current[0]?.parentElement?.getBoundingClientRect();
    if (!base) return [];
    return cajas.current.map((c) => { const r = c!.getBoundingClientRect(); return { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height }; });
  };
  useLayoutEffect(() => {
    const antes = medidas.current, ahora = medir();
    if (antes.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      cajas.current.forEach((c, i) => {
        const f = antes[i], l = ahora[i];
        if (!c || !f || !l) return;
        c.animate([{ transform: `translate(${f.x - l.x}px, ${f.y - l.y}px)`, width: `${f.w}px`, height: `${f.h}px` }, { transform: 'none', width: `${l.w}px`, height: `${l.h}px` }], { duration: 480, easing: 'cubic-bezier(.22,1,.36,1)' });
      });
    }
    medidas.current = ahora;
  }, [editando]);
  useEffect(() => { if (!medidas.current.length) medidas.current = medir(); }, [listo]);

  return (
    <div className="pers">
      <canvas ref={cv} className="prev" aria-label="Vista previa del sobre" />
      <div className={'pitems' + (editando ? ' ed' : '')}>
        <Campo orden={0} caja={(el) => { cajas.current[0] = el; }} nombre="color_sobre" titulo="Sobre" opciones={SOBRES} valor={so} set={setSo} editando={editando} />
        <Campo orden={1} caja={(el) => { cajas.current[1] = el; }} nombre="color_sello" titulo="Sello" opciones={SELLOS} valor={se} set={setSe} editando={editando} />
      </div>
    </div>
  );
}
