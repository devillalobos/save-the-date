'use client';
import { useState } from 'react';
import BotonGuardar from './BotonGuardar';
import ColoresEvento from './ColoresEvento';

// Personalización: se ve el sobre y los colores elegidos; al tocar "Editar" aparecen los colores para cambiarlos.
export default function PersonalizacionEditable({ sobre, sello, tipo }: { sobre: string | null; sello: string | null; tipo: string }) {
  const [ed, setEd] = useState(false);
  const [k, setK] = useState(0);
  return (
    <div data-pn="sob">
      <div className="evtop">
        <h2 className="evtit">Personalización</h2>
        {ed
          ? <button type="button" className="btn addtop" onClick={() => { setEd(false); setK((n) => n + 1); }}>Cancelar</button>
          : <button type="button" className="btn addtop" onClick={() => setEd(true)}>Editar</button>}
      </div>
      <div className="pers-cuerpo">
        <ColoresEvento key={k} sobre={sobre} sello={sello} editando={ed} />
      </div>
      {ed && (
        <div className="guardar-bar">
          <BotonGuardar valor="sob" tipo={tipo} titulo="Guardando la personalización" listo="Listo, personalización guardada" alTerminar={() => setEd(false)} />
        </div>
      )}
    </div>
  );
}
