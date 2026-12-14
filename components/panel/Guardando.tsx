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

const Sencillo = () => (
  <div className="gu-sencillo" aria-hidden="true"><i /><i /><i /></div>
);

export default function Guardando({ estado, tipo, n, titulo = 'Guardando a tus invitados', listo }: { estado: EstadoGuardado; tipo: string; n?: number; titulo?: string; listo?: string }) {
  return (
    <div className={`gu ${estado === 'listo' ? 'ok' : 'sav'}`} role="alertdialog" aria-modal="true" aria-live="polite" aria-label={titulo}>
      {tipo === 'boda' ? <Champan /> : <Sencillo />}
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
