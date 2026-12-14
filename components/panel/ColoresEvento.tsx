'use client';
import { useEffect, useRef, useState } from 'react';
import { SELLOS, SOBRES } from '@/lib/colores';
import { recolorCanvas } from '@/lib/recolor';

type Op = { n: string; hex: string | null };
// null = la foto original: olivo y dorado.
const BASE: Record<string, string> = { Olivo: '#566236', Dorado: '#c9a24d' };
const muestra = (o: Op) => o.hex ?? BASE[o.n] ?? '#999';

function Campo({ nombre, titulo, opciones, valor, set, editando }: { nombre: string; titulo: string; opciones: Op[]; valor: string | null; set: (v: string | null) => void; editando: boolean }) {
  const preset = opciones.find((o) => o.hex === valor);
  const personalizado = valor !== null && !preset;
  const actual = preset ?? (personalizado ? { n: 'Personalizado', hex: valor } : opciones[0]);
  return (
    <div className="pcampo">
      <input type="hidden" name={nombre} value={valor ?? ''} />
      <div className="plab"><span>{titulo}</span><em>{actual.n}</em></div>
      <div className="psw">
        {editando ? (
          <>
            {opciones.map((o) => (
              <button type="button" key={o.n} className={'pd' + (valor === o.hex ? ' on' : '')} style={{ background: muestra(o) }} aria-label={o.n} aria-pressed={valor === o.hex} onClick={() => set(o.hex)} />
            ))}
            <label className={'pd otro' + (personalizado ? ' on' : '')} style={personalizado ? { background: valor! } : undefined} aria-label="Otro color">
              <input type="color" value={valor ?? '#4f5a30'} onChange={(e) => set(e.target.value)} />
            </label>
          </>
        ) : (
          <span className="pd on fija" style={{ background: personalizado ? valor! : muestra(actual) }} />
        )}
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

  return (
    <div className="pers">
      <canvas ref={cv} className="prev" aria-label="Vista previa del sobre" />
      <Campo nombre="color_sobre" titulo="Sobre" opciones={SOBRES} valor={so} set={setSo} editando={editando} />
      <Campo nombre="color_sello" titulo="Sello" opciones={SELLOS} valor={se} set={setSe} editando={editando} />
    </div>
  );
}
