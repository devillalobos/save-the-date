'use client';
// Botón de texto que cambia de pestaña desde dentro de una sección renderizada en el servidor.
export default function IrATab({ tab, children }: { tab: string; children: React.ReactNode }) {
  return <button type="button" className="lk" onClick={() => dispatchEvent(new CustomEvent('evtab', { detail: tab }))}>{children}</button>;
}
