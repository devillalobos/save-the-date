'use client';
import { useState } from 'react';

// Datos del evento: se ven como texto y solo se editan al tocar "Editar". Cancelar devuelve los valores guardados.
export default function DatosEditable({ children, peligro }: { children: React.ReactNode; peligro?: React.ReactNode }) {
  const [ed, setEd] = useState(false);
  const [k, setK] = useState(0);
  return (
    <div data-pn="dat">
      <div className="evtop">
        <h2 className="evtit">Datos</h2>
        {ed
          ? <button type="button" className="btn addtop" onClick={() => { setEd(false); setK((n) => n + 1); }}>Cancelar</button>
          : <button type="button" className="btn addtop" onClick={() => setEd(true)}>Editar</button>}
      </div>
      <fieldset key={k} className="datosfs" disabled={!ed}>{children}</fieldset>
      {peligro}
      {ed && (
        // El form se envía con los campos aún activos; después se vuelve a bloquear.
        <div className="guardar-bar">
          <button className="btn guardar" name="t" value="dat" onClick={() => setTimeout(() => setEd(false), 600)}>Guardar cambios</button>
        </div>
      )}
    </div>
  );
}
