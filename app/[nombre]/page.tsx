import { Pagina, meta, type SP } from '@/lib/page';

type P = { params: Promise<{ nombre: string }>; searchParams: SP };

// La vista previa no muestra el nombre del invitado; estas páginas no se indexan en Google.
export const generateMetadata = ({ searchParams }: P) => meta(searchParams, true);
export default async function Invitado({ params, searchParams }: P) {
  return <Pagina sp={searchParams} slug={(await params).nombre} />;
}
