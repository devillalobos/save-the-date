import { Pagina, meta, type SP } from '@/lib/page';

export const generateMetadata = ({ searchParams }: { searchParams: SP }) => meta(searchParams, false);
export default function Home({ searchParams }: { searchParams: SP }) {
  return <Pagina sp={searchParams} />;
}
