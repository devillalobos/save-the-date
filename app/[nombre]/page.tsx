import Experience from '@/components/Experience';
import { formatNombre } from '@/lib/nombre';

export default async function Invitado({ params }: { params: Promise<{ nombre: string }> }) {
  const { nombre } = await params;
  return <Experience nombre={formatNombre(nombre)} />;
}
