import { createPublic } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

// Un ping diario (cron de Vercel) para que el plan gratis de Supabase no pause el proyecto por inactividad.
// Consulta anónima y mínima: con RLS no devuelve datos, solo cuenta como actividad.
export async function GET() {
  const { error } = await createPublic().from('events').select('id').limit(1);
  return Response.json({ ok: !error }, { status: error ? 500 : 200, headers: { 'Cache-Control': 'no-store' } });
}
