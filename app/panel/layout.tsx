import type { Metadata } from 'next';
import './panel.css';
import PanelShell from '@/components/panel/PanelShell';

export const metadata: Metadata = { title: 'Panel · saveourdate', robots: { index: false, follow: false } };

// globals.css bloquea el scroll de la página (la invitación es de pantalla fija): el panel scrollea dentro de su propio contenedor.
export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return <PanelShell>{children}</PanelShell>;
}
