import { hasSupabase } from '@/lib/supabase/env';
import { createPublic } from '@/lib/supabase/server';

// Lo llama el navegador del invitado con sendBeacon. Sin Supabase no hace nada.
export async function POST(req: Request) {
  if (!hasSupabase) return new Response(null, { status: 204 });
  try {
    const { u, c } = await req.json();
    if (typeof u === 'string' && typeof c === 'string' && c.length <= 16)
      await createPublic().rpc('register_visit', { p_username: u, p_code: c, p_ua: req.headers.get('user-agent') ?? '' });
  } catch { /* nunca debe romper la experiencia */ }
  return new Response(null, { status: 204 });
}
