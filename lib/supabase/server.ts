import { createServerClient } from '@supabase/ssr';
import { createClient as createJs } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { SUPABASE_ANON, SUPABASE_URL } from './env';

// Cliente con la sesión del dueño del panel (respeta RLS).
export async function createClient() {
  const store = await cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_ANON, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try { list.forEach(({ name, value, options }) => store.set(name, value, options)); } catch { /* server component: lo refresca el middleware */ }
      },
    },
  });
}

// Cliente anónimo sin sesión: solo para las funciones públicas (invitación, visita, calendario).
export function createPublic() {
  return createJs(SUPABASE_URL, SUPABASE_ANON, { auth: { persistSession: false, autoRefreshToken: false } });
}
