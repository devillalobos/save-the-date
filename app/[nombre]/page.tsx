import type { Metadata } from 'next';
import Experience from '@/components/Experience';
import { formatNombre } from '@/lib/nombre';
import { nameSvg } from '@/lib/nameSvg';
import { DESC } from '@/lib/site';

type P = { params: Promise<{ nombre: string }> };

// Cada invitado ve su nombre en la vista previa del link; estas páginas no se indexan en Google.
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const n = formatNombre((await params).nombre);
  const title = `${n}, Andrea & Steven tienen algo que contarte`;
  return {
    title,
    description: DESC,
    robots: { index: false, follow: false },
    alternates: { canonical: '/' },
    openGraph: { title, description: DESC, url: '/', images: ['/og.jpg'] },
    twitter: { card: 'summary_large_image', title, description: DESC, images: ['/og.jpg'] },
  };
}

export default async function Invitado({ params }: P) {
  const n = formatNombre((await params).nombre);
  return <Experience nombre={n} svg={nameSvg(n)} />;
}
