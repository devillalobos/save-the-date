'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useRotar } from '@/lib/useRotar';
import { importarInvitados } from '@/app/panel/actions';
import Guardando, { type EstadoGuardado } from './Guardando';

type Fila = { nombre: string; idioma: string; telefono: string };
type Tab = 'escribir' | 'importar';

const NOMBRES = ['Juan Pérez', 'María Rodríguez', 'Carlos Gómez', 'Ana López', 'Luis Hernández', 'Sofía Martínez', 'Camila Vargas', 'Diego Castro'];
const pick = (r: Record<string, any>, keys: string[]) => {
  for (const k of Object.keys(r)) if (keys.includes(k.trim().toLowerCase())) return String(r[k] ?? '').trim();
  return '';
};
const esIdioma = (s: string) => /^(es|en|español|espanol|spanish|english|ingl)/i.test(s.trim());

const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function AgregarInvitados({ usuario, tipo = 'otro' }: { usuario: string; tipo?: string }) {
  const router = useRouter();
  const [abierto, setAbierto] = useState(false);
  const [tab, setTab] = useState<Tab>('escribir');
  const [lista, setLista] = useState<Fila[]>([]);
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [idioma, setIdioma] = useState('es');
  const [paso, setPaso] = useState<'escribir' | 'revisar'>('escribir');
  const [editando, setEditando] = useState<number | null>(null);
  const [verTel, setVerTel] = useState(false);
  const [verAv, setVerAv] = useState(false);
  const [archivo, setArchivo] = useState<Fila[]>([]);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [guardado, setGuardado] = useState<{ estado: EstadoGuardado; n: number } | null>(null);
  const [arrastrando, setArrastrando] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const nombreRef = useRef<HTMLInputElement>(null);
  const ejNombre = useRotar(NOMBRES, 3200, abierto && tab === 'escribir' && !nombre);

  useEffect(() => {
    const h = () => { setTab('escribir'); setPaso('escribir'); setAbierto(true); };
    addEventListener('agregar', h);
    return () => removeEventListener('agregar', h);
  }, []);

  useEffect(() => {
    if (!abierto) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setAbierto(false);
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, [abierto]);

  const total = tab === 'escribir' ? lista.length + (paso === 'escribir' && nombre.trim() ? 1 : 0) : archivo.length;

  function agregarALista() {
    const n = nombre.trim();
    if (!n) return;
    setLista((l) => [...l, { nombre: n, idioma, telefono: telefono.trim() }]);
    setNombre(''); setTelefono(''); setIdioma('es');
    nombreRef.current?.focus();
  }

  function revisar() {
    const n = nombre.trim();
    if (n) { setLista((l) => [...l, { nombre: n, idioma, telefono: telefono.trim() }]); setNombre(''); setTelefono(''); setIdioma('es'); }
    if (!n && !lista.length) return;
    setEditando(null); setPaso('revisar');
  }
  function quitar(i: number) {
    const nueva = lista.filter((_, j) => j !== i);
    setLista(nueva); setEditando(null);
    if (!nueva.length) setPaso('escribir');
  }
  const cambiar = (i: number, c: Partial<Fila>) => setLista((l) => l.map((f, j) => (j === i ? { ...f, ...c } : f)));

  async function leer(file: File) {
    setMsg('');
    const XLSX = await import('xlsx');
    const wb = XLSX.read(await file.arrayBuffer());
    const rows = XLSX.utils.sheet_to_json<Record<string, any>>(wb.Sheets[wb.SheetNames[0]], { defval: '' });
    const out = rows.map((r) => ({
      nombre: pick(r, ['nombre', 'name', 'invitado']),
      idioma: pick(r, ['idioma', 'language', 'lang']) || 'es',
      telefono: pick(r, ['telefono', 'teléfono', 'phone', 'tel', 'whatsapp', 'celular']),
    })).filter((r) => r.nombre);
    setArchivo(out);
    if (!out.length) setMsg('No encontré la columna "nombre". La primera fila debe tener: nombre, idioma, telefono.');
  }

  async function guardar() {
    const envio = tab === 'escribir' ? lista : archivo;
    if (!envio.length) return;
    setBusy(true); setMsg('');
    setGuardado({ estado: 'guardando', n: envio.length }); // pantalla completa: bloquea todo mientras se guarda
    const t0 = Date.now();
    const r = await importarInvitados(usuario, envio);
    if (!r.ok) {
      setGuardado(null); setBusy(false);
      return setMsg('No se pudo guardar. Revisa los datos e inténtalo de nuevo.');
    }
    await espera(Math.max(0, 2400 - (Date.now() - t0))); // que se vea al menos un brindis completo
    setGuardado({ estado: 'listo', n: r.n });
    await espera(1700);
    setLista([]); setNombre(''); setTelefono(''); setIdioma('es'); setArchivo([]); setVerTel(false); setVerAv(false); setPaso('escribir'); setEditando(null);
    if (fileRef.current) fileRef.current.value = '';
    setGuardado(null); setBusy(false); setAbierto(false);
    router.refresh();
  }

  return (
    <>
      <button type="button" className="btn addtop" onClick={() => setAbierto(true)}>+ Agregar invitados</button>
      <button type="button" className="fab" aria-label="Agregar invitados" onClick={() => setAbierto(true)}>
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
      </button>
      {abierto && (
        <div className="drawer-wrap" role="dialog" aria-modal="true" aria-label="Agregar invitados">
          <div className="drawer-dim" onClick={() => setAbierto(false)} />
          <aside className="drawer">
            <div className="dh"><h3>Agregar invitados</h3><button type="button" className="lnk" onClick={() => setAbierto(false)}>Cerrar</button></div>
            {paso === 'escribir' && <div className="tabs" role="tablist">
              <button type="button" role="tab" aria-selected={tab === 'escribir'} className={tab === 'escribir' ? 'on' : ''} onClick={() => setTab('escribir')}>Escribir</button>
              <button type="button" role="tab" aria-selected={tab === 'importar'} className={tab === 'importar' ? 'on' : ''} onClick={() => setTab('importar')}>Importar Excel</button>
            </div>}

            {tab === 'escribir' && paso === 'revisar' ? (
              <div className="dbody">
                <button type="button" className="lk back" onClick={() => { setEditando(null); setPaso('escribir'); }}>← Seguir agregando</button>
                <h4 className="revt">Revisa tu lista</h4>
                <p className="hint">{lista.length} {lista.length === 1 ? 'invitado' : 'invitados'} · toca uno para editarlo</p>
                <ul className="enlista rev">
                  {lista.map((f, i) => (
                    <li key={i} className={editando === i ? 'ed' : ''}>
                      {editando === i ? (
                        <div className="edit">
                          <input className="big" value={f.nombre} autoComplete="off" autoCorrect="off" spellCheck={false} name="x-ed-nombre" onChange={(e) => cambiar(i, { nombre: e.target.value })} />
                          <input type="tel" inputMode="tel" value={f.telefono} placeholder="Teléfono (opcional)" autoComplete="off" name="x-ed-tel" onChange={(e) => cambiar(i, { telefono: e.target.value })} />
                          <div className="seg" role="radiogroup">
                            <button type="button" role="radio" aria-checked={!/^en/i.test(f.idioma)} className={!/^en/i.test(f.idioma) ? 'on' : ''} onClick={() => cambiar(i, { idioma: 'es' })}>Español</button>
                            <button type="button" role="radio" aria-checked={/^en/i.test(f.idioma)} className={/^en/i.test(f.idioma) ? 'on' : ''} onClick={() => cambiar(i, { idioma: 'en' })}>English</button>
                          </div>
                          <button type="button" className="lk" onClick={() => (f.nombre.trim() ? setEditando(null) : quitar(i))}>Listo</button>
                        </div>
                      ) : (
                        <>
                          <button type="button" className="rvfila" onClick={() => setEditando(i)}>
                            <span>{f.nombre}</span>
                            <small>{/^en/i.test(f.idioma) ? 'English' : 'Español'}{f.telefono ? ` · ${f.telefono}` : ''}</small>
                          </button>
                          <button type="button" className="qx" aria-label={`Quitar a ${f.nombre}`} onClick={() => quitar(i)}>×</button>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ) : tab === 'escribir' ? (
              <div className="dbody">
                <label>Nombre del invitado
                  <span className="nrow">
                    <input ref={nombreRef} className="big" name="x-invitado" value={nombre} placeholder={ejNombre} autoComplete="off" autoCorrect="off" spellCheck={false} data-form-type="other" data-lpignore="true" autoCapitalize="words" enterKeyHint="done"
                      onChange={(e) => setNombre(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); agregarALista(); } }} />
                    <button type="button" className="plus" aria-label="Agregar a la lista" onPointerDown={(e) => e.preventDefault()} onClick={agregarALista}><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg></button>
                  </span>
                </label>
                <p className="hint tip">Toca Listo en el teclado para agregar.</p>
                {verTel ? (
                  <label>Teléfono (opcional)
                    <input type="tel" inputMode="tel" value={telefono} placeholder="+506 8888 8888" name="x-tel" autoComplete="off" autoCorrect="off" data-form-type="other" onChange={(e) => setTelefono(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); agregarALista(); } }} />
                  </label>
                ) : <button type="button" className="lk" onClick={() => setVerTel(true)}>+ Teléfono</button>}

                <button type="button" className="adv" aria-expanded={verAv} onClick={() => setVerAv(!verAv)}>Opciones avanzadas {verAv ? '▴' : '▾'}</button>
                {verAv && (
                  <div className="advbox">
                    <span className="lab">Idioma de la invitación</span>
                    <div className="seg" role="radiogroup">
                      <button type="button" role="radio" aria-checked={idioma === 'es'} className={idioma === 'es' ? 'on' : ''} onClick={() => setIdioma('es')}>Español</button>
                      <button type="button" role="radio" aria-checked={idioma === 'en'} className={idioma === 'en' ? 'on' : ''} onClick={() => setIdioma('en')}>English</button>
                    </div>
                    <p className="hint">Por defecto es español. Cámbialo solo si este invitado debe verla en inglés.</p>
                  </div>
                )}

                {lista.length > 0 && (
                  <>
                    <p className="lab agr">Agregados · {lista.length}</p>
                    <ul className="enlista">
                      {lista.map((f, i) => (
                        <li key={i}><span>{f.nombre}</span><button type="button" aria-label={`Quitar a ${f.nombre}`} onClick={() => quitar(i)}>×</button></li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            ) : (
              <div className="dbody">
                <div className={`drop${arrastrando ? ' on' : ''}`}
                  onDragOver={(e) => { e.preventDefault(); setArrastrando(true); }}
                  onDragLeave={() => setArrastrando(false)}
                  onDrop={(e) => { e.preventDefault(); setArrastrando(false); const f = e.dataTransfer.files?.[0]; if (f) leer(f); }}
                  onClick={() => fileRef.current?.click()}>
                  Suelta aquí tu Excel o CSV<small>o toca para elegir un archivo</small>
                </div>
                <input ref={fileRef} type="file" hidden accept=".xlsx,.xls,.csv" onChange={(e) => e.target.files?.[0] && leer(e.target.files[0])} />
                <p className="hint">Columnas: nombre, idioma (opcional), teléfono (opcional).</p>
                {archivo.length > 0 && (
                  <>
                    <p className="lab">Vista previa · {archivo.length} filas</p>
                    <table className="prev">
                      <thead><tr><th>Nombre</th><th>Idioma</th><th>Teléfono</th></tr></thead>
                      <tbody>{archivo.slice(0, 4).map((f, i) => <tr key={i}><td>{f.nombre}</td><td className="l">{/^en/i.test(f.idioma) ? 'en' : 'es'}</td><td className="l">{f.telefono || '—'}</td></tr>)}</tbody>
                    </table>
                  </>
                )}
              </div>
            )}

            {msg && <p className="aviso err">{msg}</p>}
            <div className="dfoot">
              {tab === 'escribir' && paso === 'escribir' ? (
                <button type="button" className="btn" disabled={!total} onClick={revisar}>
                  {total ? `Revisar ${total} ${total === 1 ? 'invitado' : 'invitados'}` : 'Revisar invitados'}
                </button>
              ) : (
                <button type="button" className="btn" disabled={busy || !total} onClick={guardar}>
                  {busy ? 'Guardando…' : total ? `Guardar ${total} ${total === 1 ? 'invitado' : 'invitados'}` : 'Guardar invitados'}
                </button>
              )}
            </div>
          </aside>
          {guardado && <Guardando estado={guardado.estado} tipo={tipo} n={guardado.n} />}
        </div>
      )}
    </>
  );
}
