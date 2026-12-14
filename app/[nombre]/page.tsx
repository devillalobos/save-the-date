import Experience from '@/components/Experience';
import { formatNombre } from '@/lib/nombre';
import { nameSvg } from '@/lib/nameSvg';

export default async function Invitado({ params }: { params: Promise<{ nombre: string }> }) {
  const { nombre } = await params;
  const n = formatNombre(nombre);
  return <Experience nombre={n} svg={nameSvg(n)} />;
}
