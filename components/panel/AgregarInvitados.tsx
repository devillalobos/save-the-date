'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useRotar } from '@/lib/useRotar';
import { importarInvitados } from '@/app/panel/actions';

type Fila = { nombre: string; idioma: string; telefono: string };
const EJEMPLOS = [
  'Juan Pérez\nMaría Rodríguez, en\nCarlos Gómez, es, +506 8888 8888',
  'Ana López\nLuis Hernández, es\nSofía Martínez, en, +506 7777 7777',
  'Pedro Ramírez\nLucía Fernández, es, +506 8333 3333\nDiego Castro, en',
  'Camila Vargas\nAndrés Morales\nValeria Jiménez, en, +506 8444 4444',
];
type Tab = 'escribir' | 'importar';

const pick = (r: Record<string, any>, keys: string[]) => {
  for (const k of Object.keys(r)) if (keys.includes(k.trim().toLowerCase())) return String(r[k] ?? '').trim();
  return '';
};
const esIdioma = (s: string) => /^(es|en|español|espanol|spanish|english|ingl)/i.test(s.trim());

// "Nombre, idioma, teléfono" por línea. Solo el nombre es obligatorio; el idioma y el teléfono se reconocen aunque vengan en otro orden.
function lineas(texto: string, idiomaBase: string): Fila[] {
  return texto.split('\n').map((l) => {
    const [nombre = '', ...resto] = l.split(',').map((x) => x.trim());
    let idioma = '', telefono = '';
    for (const x of resto) { if (esIdioma(x)) idioma = x; else if (/\d{6,}/.test(x.replace(/\D/g, '')) || /^\+?[\d\s()-]+$/.test(x)) telefono = x; }
    return { nombre, idioma: idioma || idiomaBase, telefono };
  }).filter((f) => f.nombre);
}

export default function AgregarInvitados({ usuario }: { usuario: string }) {
  const router = useRouter();
  const [abierto, setAbierto] = useState(false);
  const [tab, setTab] = useState<Tab>('escribir');
  const [texto, setTexto] = useState('');
  const [idioma, setIdioma] = useState('es');
  const [archivo, setArchivo] = useState<Fila[]>([]);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [arrastrando, setArrastrando] = useState(false);
  const ej = useRotar(EJEMPLOS, 3500, abierto && tab === 'escribir' && !texto);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!abierto) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setAbierto(false);
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, [abierto]);

  const escritos = lineas(texto, idioma);
  const lista = tab === 'escribir' ? escritos : archivo;

  async function leer(file: File) {
    setMsg('');
    const XLSX = await import('xlsx');
    const wb = XLSX.read(await file.arrayBuffer());
    const rows = XLSX.utils.sheet_to_json<Record<string, any>>(wb.Sheets[wb.SheetNames[0]], { defval: '' });
    const out = rows.map((r) => ({
      nombre: pick(r, ['nombre', 'name', 'invitado']),
      idioma: pick(r, ['idioma', 'language', 'lang']) || idioma,
      telefono: pick(r, ['telefono', 'teléfono', 'phone', 'tel', 'whatsapp', 'celular']),
    })).filter((r) => r.nombre);
    setArchivo(out);
    if (!out.length) setMsg('No encontré la columna "nombre". La primera fila debe tener: nombre, idioma, telefono.');
  }

  async function agregar() {
    setBusy(true); setMsg('');
    const r = await importarInvitados(usuario, lista);
    setBusy(false);
    if (!r.ok) return setMsg('No se pudo agregar. Revisa los datos e inténtalo de nuevo.');
    setTexto(''); setArchivo([]); if (fileRef.current) fileRef.current.value = '';
    setAbierto(false);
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
              <>
                <label>Un invitado por línea
                  <textarea value={texto} onChange={(e) => setTexto(e.target.value)} rows={8}
                    placeholder={ej} />
                </label>
                <p className="hint">Solo el nombre es obligatorio. Idioma: es o en. El teléfono es para el botón de mensaje.</p>
              </>
            ) : (
              <>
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
              </>
            )}

            <label>Idioma por defecto
              <select value={idioma} onChange={(e) => setIdioma(e.target.value)}><option value="es">Español</option><option value="en">English</option></select>
            </label>
            {lista.length > 0 && tab === 'escribir' && <p className="ok">{lista.length} {lista.length === 1 ? 'invitado listo' : 'invitados listos'}</p>}
            {msg && <p className="aviso err">{msg}</p>}
            <div className="dfoot">
              <button type="button" className="btn" disabled={busy || !lista.length} onClick={agregar}>
                {busy ? 'Agregando…' : lista.length ? `Agregar ${lista.length} ${lista.length === 1 ? 'invitado' : 'invitados'}` : 'Agregar invitados'}
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
