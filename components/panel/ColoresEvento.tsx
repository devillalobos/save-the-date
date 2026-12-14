'use client';
import { useEffect, useRef, useState } from 'react';
import { SELLOS, SOBRES } from '@/lib/colores';
import { recolorCanvas } from '@/lib/recolor';

function Campo({ nombre, titulo, opciones, valor, set }: { nombre: string; titulo: string; opciones: { n: string; hex: string | null }[]; valor: string | null; set: (v: string | null) => void }) {
  const preset = opciones.some((o) => o.hex === valor);
  return (
    <fieldset className="colores">
      <legend>{titulo}</legend>
      <input type="hidden" name={nombre} value={valor ?? ''} />
      {opciones.map((o) => (
        <button type="button" key={o.n} className={'op' + (valor === o.hex ? ' on' : '')} onClick={() => set(o.hex)}>{o.n}</button>
      ))}
      <label className={'op otro' + (valor && !preset ? ' on' : '')}>Otro
        <input type="color" value={valor ?? '#4f5a30'} onChange={(e) => set(e.target.value)} />
      </label>
    </fieldset>
  );
}

// Vista previa: el sobre cerrado y el sello con los colores elegidos (misma técnica que usa la invitación).
export default function ColoresEvento({ sobre, sello }: { sobre: string | null; sello: string | null }) {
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

  return (
    <div className="colorgrid">
      <div>
        <Campo nombre="color_sobre" titulo="Sobre" opciones={SOBRES} valor={so} set={setSo} />
        <Campo nombre="color_sello" titulo="Sello" opciones={SELLOS} valor={se} set={setSe} />
      </div>
      <canvas ref={cv} className="prev" aria-label="Vista previa del sobre" />
    </div>
  );
}
