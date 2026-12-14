'use client';
// Botón de texto que cambia de pestaña desde dentro de una sección renderizada en el servidor.
export default function IrATab({ tab, children }: { tab: string; children: React.ReactNode }) {
  return <button type="button" className="lk" onClick={() => dispatchEvent(new CustomEvent('evtab', { detail: tab }))}>{children}</button>;
}

// Número del resumen que filtra la lista de invitados al tocarlo.
export function Cifra({ filtro, n, children }: { filtro: 'todos' | 'abiertos' | 'cal'; n: number; children: React.ReactNode }) {
  return <button type="button" className="cifra" onClick={() => dispatchEvent(new CustomEvent('evpedir', { detail: filtro }))}><b>{n}</b><span>{children}</span></button>;
}
