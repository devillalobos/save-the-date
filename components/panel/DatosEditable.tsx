'use client';
import { useState } from 'react';
import BotonGuardar from './BotonGuardar';

// Datos del evento: se ven como texto y solo se editan al tocar "Editar". Cancelar devuelve los valores guardados.
export default function DatosEditable({ children, peligro, tipo }: { children: React.ReactNode; peligro?: React.ReactNode; tipo: string }) {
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
      {ed && peligro}
      {ed && (
        <div className="guardar-bar">
          <BotonGuardar valor="dat" tipo={tipo} titulo="Guardando los datos" listo="Listo, datos guardados" alTerminar={() => setEd(false)} />
        </div>
      )}
    </div>
  );
}
