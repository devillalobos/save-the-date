'use client';
import { useState } from 'react';
import { useRotar } from '@/lib/useRotar';
import { TIPOS, TIPO_INFO, type Tipo } from '@/lib/tipos';

// Primero el tipo de evento; las etiquetas de lo que sigue se adaptan (Los novios / Festejado/a / Empresa…).
export default function TipoCampos({ tipo, anfitriones, titulo, conTitulo }: { tipo?: Tipo; anfitriones?: string; titulo?: string | null; conTitulo?: boolean }) {
  const [t, setT] = useState<Tipo>(tipo ?? 'boda');
  const i = TIPO_INFO[t];
  const ej = useRotar(i.ejemplos);
  return (
    <>
      <label>Tipo de evento
        <select name="tipo" value={t} onChange={(e) => setT(e.target.value as Tipo)}>
          {TIPOS.map((k) => <option key={k} value={k}>{TIPO_INFO[k].nombre}</option>)}
        </select>
      </label>
      <label>{i.anfitriones}<input name="anfitriones" defaultValue={anfitriones} required placeholder={ej} /></label>
      {conTitulo && <label className="w2">{i.titulo}<input name="titulo" defaultValue={titulo ?? ''} placeholder="Vacío = texto de este tipo de evento" /></label>}
    </>
  );
}
