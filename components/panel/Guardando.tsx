'use client';

// Pantalla completa que bloquea todo mientras se guardan los invitados. Cada tipo de evento tiene (o tendrá) su propia animación; los que no la tienen todavía muestran la versión sencilla.
export type EstadoGuardado = 'guardando' | 'listo';

const Champan = () => {
  const copa = (x: number, cls: string, bub: number[][]) => (
    <g transform={`translate(${x} 40)`}>
      <g className={`gu-gl ${cls}`}>
        <path d="M-12 12C-12 32-8 47 0 51C8 47 12 32 12 12Z" fill="#dcbb62" />
        {bub.map(([cx, cy, r, d], i) => <circle key={i} className="gu-bub" cx={cx} cy={cy} r={r} fill="#fbf3dc" style={{ animationDelay: `${d}s` }} />)}
        <path d="M-12 0C-12 30-8 48 0 52C8 48 12 30 12 0" fill="none" stroke="#2a2a20" strokeWidth="1.6" />
        <ellipse cx="0" cy="0" rx="12" ry="2.4" fill="none" stroke="#2a2a20" strokeWidth="1.6" />
        <path d="M0 52V92M-14 92H14" stroke="#2a2a20" strokeWidth="1.6" fill="none" />
      </g>
    </g>
  );
  return (
    <svg className="gu-svg" viewBox="0 0 200 150" aria-hidden="true">
      {copa(78, 'gu-L', [[-3, 44, 1.6, 0], [3, 40, 1.3, 0.5], [0, 46, 1.8, 1], [-5, 38, 1.2, 1.4]])}
      {copa(122, 'gu-R', [[3, 44, 1.6, 0.3], [-3, 41, 1.3, 0.8], [1, 47, 1.8, 1.3], [5, 37, 1.2, 1.7]])}
      <g className="gu-sp" stroke="#c9a24d" strokeWidth="1.8" strokeLinecap="round"><path d="M100 24V30M100 46V52M88 38H94M106 38H112M92 28L96 32M108 28L104 32M92 48L96 44M108 48L104 44" /></g>
    </svg>
  );
};


// Una ilustración por tipo de evento, mismo trazo y dorado que el champán.
const Dib = ({ children }: { children: React.ReactNode }) => <svg className="gu-svg2" viewBox="0 0 100 100" aria-hidden="true">{children}</svg>;
const FL = (d: string, c: string) => <g className={`gu2-fb ${c}`}><path d={d} fill="#c9a24d" /></g>;
const Chis = (d: string, c: string) => <g className={`gu2-fb ${c}`}><path className="gu2-k" d={d} /></g>;

const Cumple = () => (
  <Dib>
    <path className="gu2-k" d="M20 84H80M24 84V58H76V84" /><path className="gu2-o" d="M24 58H76V68H24Z" />
    <path className="gu2-k" d="M24 58C32 66 40 66 50 58C60 66 68 66 76 58M36 58V42M50 58V38M64 58V42" />
    {FL('M36 30C32 36 33 40 36 40C39 40 40 36 36 30Z', 'gu2-a1')}{FL('M50 26C46 32 47 36 50 36C53 36 54 32 50 26Z', 'gu2-a2')}{FL('M64 30C60 36 61 40 64 40C67 40 68 36 64 30Z', 'gu2-a3')}
  </Dib>
);
const Quince = () => (
  <Dib>
    <path className="gu2-o" d="M22 70L18 40L36 54L50 30L64 54L82 40L78 70Z" /><path className="gu2-k" d="M22 70L18 40L36 54L50 30L64 54L82 40L78 70ZM22 78H78" />
    <circle cx="50" cy="30" r="3.4" fill="#fbf3dc" />
    {Chis('M14 20V28M10 24H18', 'gu2-s1')}{Chis('M86 16V24M82 20H90', 'gu2-s2')}{Chis('M72 8V13M69.5 10.5H74.5', 'gu2-s3')}
  </Dib>
);
const Bautizo = () => (
  <Dib>
    <ellipse className="gu2-k gu2-r1" cx="50" cy="78" rx="22" ry="5" /><ellipse className="gu2-k gu2-r2" cx="50" cy="78" rx="22" ry="5" />
    <path className="gu2-k" d="M18 78C30 84 70 84 82 78" />
    <g className="gu2-d"><path d="M50 40C44 50 44 58 50 58C56 58 56 50 50 40Z" fill="#dcbb62" stroke="#2a2a20" strokeWidth="1.6" /></g>
  </Dib>
);
const Baby = () => (
  <Dib>
    <path className="gu2-k" d="M20 8H80" />
    <g className="gu2-mb"><path className="gu2-k" d="M50 8V30" /><path className="gu2-o" d="M60 40A14 14 0 1 1 42 28A11 11 0 0 0 60 40Z" /><path className="gu2-k" d="M60 40A14 14 0 1 1 42 28A11 11 0 0 0 60 40Z" /></g>
    {Chis('M24 40V48M20 44H28', 'gu2-s1')}{Chis('M78 58V66M74 62H82', 'gu2-s2')}{Chis('M30 74V80M27 77H33', 'gu2-s3')}
  </Dib>
);
const Grad = () => (
  <Dib>
    <g className="gu2-cap"><path className="gu2-o" d="M50 30L82 44L50 58L18 44Z" /><path className="gu2-k" d="M50 30L82 44L50 58L18 44ZM34 52V62C40 68 60 68 66 62V52M82 44V56" /><circle cx="82" cy="58" r="2.4" fill="#2a2a20" /></g>
    {Chis('M16 18V24M13 21H19', 'gu2-s2')}{Chis('M86 22V28M83 25H89', 'gu2-s3')}
  </Dib>
);
const Corp = () => (
  <Dib>
    <path className="gu2-k" d="M16 84H84" />
    <rect className="gu2-o gu2-b1" x="22" y="58" width="16" height="26" /><rect className="gu2-o gu2-b2" x="42" y="42" width="16" height="42" /><rect className="gu2-o gu2-b3" x="62" y="24" width="16" height="60" />
    <path className="gu2-k" d="M22 58H38V84M42 42H58V84M62 24H78V84" />
  </Dib>
);
const Regalo = () => (
  <Dib>
    <rect className="gu2-o" x="26" y="52" width="48" height="30" /><path className="gu2-k" d="M26 52H74V82H26ZM50 52V82" />
    <g className="gu2-lid gu2-fb"><rect x="22" y="40" width="56" height="12" fill="#fbf3dc" /><path className="gu2-k" d="M22 40H78V52H22ZM50 40V52M50 40C44 30 36 32 40 38M50 40C56 30 64 32 60 38" /></g>
    <circle className="gu2-cf" cx="38" cy="38" r="2" fill="#c9a24d" /><circle className="gu2-cf2" cx="52" cy="34" r="2" fill="#2a2a20" /><circle className="gu2-cf3" cx="64" cy="38" r="2" fill="#c9a24d" />
  </Dib>
);
const POR_TIPO: Record<string, () => React.ReactElement> = { boda: Champan, cumpleanos: Cumple, quince: Quince, bautizo: Bautizo, baby_shower: Baby, graduacion: Grad, corporativo: Corp, otro: Regalo };

const Sencillo = () => (
  <div className="gu-sencillo" aria-hidden="true"><i /><i /><i /></div>
);

export default function Guardando({ estado, tipo, n, titulo = 'Guardando a tus invitados', listo }: { estado: EstadoGuardado; tipo: string; n?: number; titulo?: string; listo?: string }) {
  return (
    <div className={`gu ${estado === 'listo' ? 'ok' : 'sav'}`} role="alertdialog" aria-modal="true" aria-live="polite" aria-label={titulo}>
      {(() => { const D = POR_TIPO[tipo]; return D ? <D /> : <Sencillo />; })()}
      <div className="gu-t">
        <div className="gu-a">
          <h3>{titulo}<span className="gu-dots"><span>.</span><span>.</span><span>.</span></span></h3>
          <p>No cierres esta pantalla</p>
        </div>
        <div className="gu-b">
          <div className="gu-ck"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#efe8da" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
          <h3>{listo ?? `Listo, ${n} ${n === 1 ? 'invitado' : 'invitados'} en tu lista`}</h3>
        </div>
      </div>
    </div>
  );
}
