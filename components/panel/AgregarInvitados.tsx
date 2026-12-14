'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useRotar } from '@/lib/useRotar';
import { importarInvitados } from '@/app/panel/actions';
import Guardando, { type EstadoGuardado } from './Guardando';

type Fila = { nombre: string; idioma: string; telefono: string };
type Tab = 'escribir' | 'importar';

const NOMBRES = ['Juan Pérez', 'María Rodríguez', 'Carlos Gómez', 'Ana López', 'Luis Hernández', 'Sofía Martínez', 'Camila Vargas', 'Diego Castro'];
const PEGAR = [
  'Juan Pérez\nMaría Rodríguez, en\nCarlos Gómez, es, +506 8888 8888',
  'Ana López\nLuis Hernández, es\nSofía Martínez, en, +506 7777 7777',
];

const pick = (r: Record<string, any>, keys: string[]) => {
  for (const k of Object.keys(r)) if (keys.includes(k.trim().toLowerCase())) return String(r[k] ?? '').trim();
  return '';
};
const esIdioma = (s: string) => /^(es|en|español|espanol|spanish|english|ingl)/i.test(s.trim());

// Una línea por invitado: "Nombre, idioma, teléfono". Solo el nombre es obligatorio.
function lineas(texto: string): Fila[] {
  return texto.split('\n').map((l) => {
    const [nombre = '', ...resto] = l.split(',').map((x) => x.trim());
    let idioma = 'es', telefono = '';
    for (const x of resto) { if (esIdioma(x)) idioma = x; else if (/^\+?[\d\s()-]{6,}$/.test(x)) telefono = x; }
    return { nombre, idioma, telefono };
  }).filter((f) => f.nombre);
}

const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function AgregarInvitados({ usuario, tipo = 'otro' }: { usuario: string; tipo?: string }) {
  const router = useRouter();
  const [abierto, setAbierto] = useState(false);
  const [tab, setTab] = useState<Tab>('escribir');
  const [lista, setLista] = useState<Fila[]>([]);
  const listaRef = useRef<HTMLDivElement>(null);
  useEffect(() => { const el = listaRef.current; if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' }); }, [lista.length]);
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [idioma, setIdioma] = useState('es');
  const [verTel, setVerTel] = useState(false);
  const [verAv, setVerAv] = useState(false);
  const [verPegar, setVerPegar] = useState(false);
  const [pegado, setPegado] = useState('');
  const [archivo, setArchivo] = useState<Fila[]>([]);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [guardado, setGuardado] = useState<{ estado: EstadoGuardado; n: number } | null>(null);
  const [arrastrando, setArrastrando] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const nombreRef = useRef<HTMLInputElement>(null);
  const ejNombre = useRotar(NOMBRES, 3200, abierto && tab === 'escribir' && !nombre);
  const ejPegar = useRotar(PEGAR, 3500, verPegar && !pegado);

  useEffect(() => {
    if (!abierto) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setAbierto(false);
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, [abierto]);

  const total = tab === 'escribir' ? lista.length + (nombre.trim() ? 1 : 0) : archivo.length;

  function agregarALista() {
    const n = nombre.trim();
    if (!n) return;
    setLista((l) => [...l, { nombre: n, idioma, telefono: telefono.trim() }]);
    setNombre(''); setTelefono(''); setIdioma('es');
    nombreRef.current?.focus();
  }

  function agregarPegado() {
    const f = lineas(pegado);
    if (!f.length) return;
    setLista((l) => [...l, ...f]);
    setPegado(''); setVerPegar(false);
  }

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
    const envio = tab === 'escribir'
      ? [...lista, ...(nombre.trim() ? [{ nombre: nombre.trim(), idioma, telefono: telefono.trim() }] : [])]
      : archivo;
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
    setLista([]); setNombre(''); setTelefono(''); setIdioma('es'); setArchivo([]); setVerTel(false); setVerAv(false);
    if (fileRef.current) fileRef.current.value = '';
    setGuardado(null); setBusy(false); setAbierto(false);
    router.refresh();
  }

  return (
    <>
      <button type="button" className="btn" onClick={() => setAbierto(true)}>+ Agregar invitados</button>
      {abierto && (
        <div className="drawer-wrap" role="dialog" aria-modal="true" aria-label="Agregar invitados">
          <div className="drawer-dim" onClick={() => setAbierto(false)} />
          <aside className="drawer">
            <div className="dh"><h3>Agregar invitados</h3><button type="button" className="lnk" onClick={() => setAbierto(false)}>Cerrar</button></div>
            <div className="tabs" role="tablist">
              <button type="button" role="tab" aria-selected={tab === 'escribir'} className={tab === 'escribir' ? 'on' : ''} onClick={() => setTab('escribir')}>Escribir</button>
              <button type="button" role="tab" aria-selected={tab === 'importar'} className={tab === 'importar' ? 'on' : ''} onClick={() => setTab('importar')}>Importar Excel</button>
            </div>

            {tab === 'escribir' ? (
              <div className="dbody pin">
                <div className="dform">
                  <label>Nombre del invitado
                    <input ref={nombreRef} className="big" name="x-invitado" value={nombre} placeholder={ejNombre} autoComplete="off" autoCorrect="off" spellCheck={false} data-form-type="other" data-lpignore="true" autoCapitalize="words" enterKeyHint="done"
                      onChange={(e) => setNombre(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); agregarALista(); } }} />
                  </label>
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

                  {/* onPointerDown: el botón no le quita el foco al campo, así el teclado no se cierra y se abre en cada invitado */}
                  <button type="button" className="addb" disabled={!nombre.trim()} onPointerDown={(e) => e.preventDefault()} onClick={agregarALista}>Agregar a la lista</button>

                  {verPegar ? (
                    <div className="pegar">
                      <label>Un invitado por línea
                        <textarea rows={4} value={pegado} placeholder={ejPegar} onChange={(e) => setPegado(e.target.value)} />
                      </label>
                      <p className="hint">Solo el nombre es obligatorio. Opcional: idioma (es o en) y teléfono, separados por coma.</p>
                      <button type="button" className="lk" disabled={!pegado.trim()} onClick={agregarPegado}>Agregar estos a la lista</button>
                    </div>
                  ) : (
                    <button type="button" className="lk" onClick={() => setVerPegar(true)}>Pegar una lista</button>
                  )}
                </div>

                {/* La lista tiene su propio espacio y su propio scroll: el formulario de arriba nunca se mueve. Cada nombre nuevo entra al final y la lista baja sola hasta él: lo ya escrito no se mueve. */}
                {lista.length > 0 && (
                  <div className="dlist" ref={listaRef}>
                    <p className="lab">En la lista · {lista.length}</p>
                    <ul className="enlista">
                      {lista.map((f, i) => (
                        <li key={`${i}-${f.nombre}`}><span>{f.nombre}</span><button type="button" aria-label={`Quitar a ${f.nombre}`} onClick={() => setLista(lista.filter((_, j) => j !== i))}>×</button></li>
                      ))}
                    </ul>
                  </div>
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
              <button type="button" className="btn" disabled={busy || !total} onClick={guardar}>
                {busy ? 'Guardando…' : total ? `Guardar ${total} ${total === 1 ? 'invitado' : 'invitados'}` : 'Guardar invitados'}
              </button>
            </div>
          </aside>
          {guardado && <Guardando estado={guardado.estado} tipo={tipo} n={guardado.n} />}
        </div>
      )}
    </>
  );
}
