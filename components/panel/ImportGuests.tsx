'use client';
import { useRef, useState } from 'react';
import { importarInvitados } from '@/app/panel/actions';

type Fila = { nombre: string; idioma: string; telefono: string };
const pick = (r: Record<string, any>, keys: string[]) => {
  for (const k of Object.keys(r)) if (keys.includes(k.trim().toLowerCase())) return String(r[k] ?? '').trim();
  return '';
};

export default function ImportGuests({ usuario }: { usuario: string }) {
  const [filas, setFilas] = useState<Fila[]>([]);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLInputElement>(null);

  async function leer(file: File) {
    setMsg('');
    const XLSX = await import('xlsx');
    const wb = XLSX.read(await file.arrayBuffer());
    const rows = XLSX.utils.sheet_to_json<Record<string, any>>(wb.Sheets[wb.SheetNames[0]], { defval: '' });
    const out = rows.map((r) => ({
      nombre: pick(r, ['nombre', 'name', 'invitado']),
      idioma: pick(r, ['idioma', 'language', 'lang']),
      telefono: pick(r, ['telefono', 'teléfono', 'phone', 'tel', 'whatsapp', 'celular']),
    })).filter((r) => r.nombre);
    setFilas(out);
    if (!out.length) setMsg('No encontré la columna "nombre". La primera fila debe tener: nombre, idioma, telefono.');
  }

  async function enviar() {
    setBusy(true);
    const r = await importarInvitados(usuario, filas);
    setBusy(false);
    if (r.ok) { setMsg(`Se importaron ${r.n} invitados.`); setFilas([]); if (ref.current) ref.current.value = ''; location.reload(); }
    else setMsg('No se pudo importar. Revisa el archivo.');
  }

  return (
    <div className="stack">
      <h3>Importar Excel o CSV</h3>
      <p className="mut s">Columnas: <i>nombre</i>, <i>idioma</i> (es o en) y <i>telefono</i> (opcional).</p>
      <input ref={ref} type="file" accept=".xlsx,.xls,.csv" onChange={(e) => e.target.files?.[0] && leer(e.target.files[0])} />
      {filas.length > 0 && (
        <>
          <p className="s">{filas.length} invitados listos: {filas.slice(0, 3).map((f) => f.nombre).join(', ')}{filas.length > 3 ? '…' : ''}</p>
          <button className="btn" disabled={busy} onClick={enviar}>{busy ? 'Importando…' : `Importar ${filas.length}`}</button>
        </>
      )}
      {msg && <p className="aviso">{msg}</p>}
    </div>
  );
}
