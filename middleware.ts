import { NextResponse, type NextRequest } from 'next/server';

// Si el link trae ?lang=en o ?lang=es, se recuerda en una cookie.
export function middleware(req: NextRequest) {
  const l = req.nextUrl.searchParams.get('lang');
  const res = NextResponse.next();
  if (l === 'en' || l === 'es') res.cookies.set('lang', l, { path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' });
  return res;
}
export const config = { matcher: ['/((?!_next|.*\\..*).*)'] };
