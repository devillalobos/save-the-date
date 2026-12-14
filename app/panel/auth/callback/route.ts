import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// Vuelta del link mágico del correo.
export async function GET(req: Request) {
  const u = new URL(req.url);
  const code = u.searchParams.get('code');
  if (code) {
    const { error } = await (await createClient()).auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL('/panel', u.origin));
  }
  return NextResponse.redirect(new URL('/panel/login?e=' + encodeURIComponent('El link venció. Pide otro.'), u.origin));
}
