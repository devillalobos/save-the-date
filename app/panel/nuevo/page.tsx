import Link from 'next/link';
import NuevoEvento from '@/components/panel/NuevoEvento';
import { salir } from '../actions';

export default async function Nuevo({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  const { e } = await searchParams;
  return (
    <main>
      <header className="top"><span className="marca">saveourdate</span><form action={salir}><button className="lnk">Salir</button></form></header>
      <h1>Nuevo evento</h1>
      {e && <p className="aviso err">{e}</p>}
      <NuevoEvento volver="/panel/nuevo" />
      <p style={{ marginTop: 40 }}><Link href="/panel" className="lnk">← Volver a tus eventos</Link></p>
    </main>
  );
}
