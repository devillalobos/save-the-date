'use client';
import Link from 'next/link';
import { iniciarVuelo } from '@/lib/vuelo';

// Enlace a un evento: al tocarlo, el nombre se despega de la lista y viaja al título de la página.
export default function EventoLink({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) {
  return (
    <Link href={href} className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        const n = e.currentTarget.querySelector('b');
        if (n) iniciarVuelo(n as HTMLElement);
      }}>
      {children}
    </Link>
  );
}
