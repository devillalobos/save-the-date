import { NextResponse, type NextRequest } from 'next/server';
import { hasSupabase } from '@/lib/supabase/env';
import { sesion } from '@/lib/supabase/middleware';

const ABIERTAS = ['/panel/login', '/panel/auth'];

export async function middleware(req: NextRequest) {
  const p = req.nextUrl.pathname;
  let res: NextResponse | undefined;

  // /@usuario/código y /@usuario/evento.ics → rutas internas (la carpeta "@" de Next es un slot, no se puede usar como ruta)
  const m = p.match(/^\/@([a-zA-Z0-9_]{3,30})\/([^/]+)$/);
  if (m) {
    const url = req.nextUrl.clone();
    url.pathname = `/e/${m[1].toLowerCase()}/${m[2]}`;
    res = NextResponse.rewrite(url);
  } else if (p === '/panel' || p.startsWith('/panel/')) {
    const abierta = ABIERTAS.some((a) => p === a || p.startsWith(a + '/'));
    const aLogin = () => NextResponse.redirect(new URL('/panel/login', req.url));
    if (!hasSupabase) {
      if (!abierta) return aLogin(); // sin Supabase el panel solo muestra cómo configurarlo
    } else {
      const s = await sesion(req);
      if (!s.user && !abierta) return aLogin();
      if (s.user && p === '/panel/login') return NextResponse.redirect(new URL('/panel', req.url));
      res = s.res();
    }
  }
  res ??= NextResponse.next();

  // Si el link trae ?lang=en o ?lang=es, se recuerda en una cookie.
  const l = req.nextUrl.searchParams.get('lang');
  if (l === 'en' || l === 'es') res.cookies.set('lang', l, { path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' });
  return res;
}

export const config = { matcher: ['/((?!_next/|api/|.*\\.(?:png|jpe?g|webp|mp3|svg|ico|txt|xml|woff2?|js|css|json|map)$).*)'] };
