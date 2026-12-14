import { hasSupabase } from '@/lib/supabase/env';
import { enviarLink, entrar } from '../actions';

export default async function Login({ searchParams }: { searchParams: Promise<{ e?: string; ok?: string }> }) {
  const { e, ok } = await searchParams;
  return (
    <main className="narrow">
      <p className="marca">saveourdate</p>
      <h1>Entrar al panel</h1>
      {!hasSupabase ? (
        <p className="aviso">Falta conectar Supabase. Los pasos están en SETUP.md: crear el proyecto, correr la migración y poner las tres variables de entorno.</p>
      ) : (
        <>
          {e && <p className="aviso err">{e}</p>}
          {ok && <p className="aviso">Te enviamos un link al correo. Ábrelo en este mismo navegador.</p>}
          <form action={entrar} className="stack">
            <label>Correo<input name="email" type="email" required autoComplete="email" /></label>
            <label>Contraseña<input name="password" type="password" required autoComplete="current-password" /></label>
            <button className="btn">Entrar</button>
          </form>
          <form action={enviarLink} className="stack o">
            <label>O recibe un link por correo<input name="email" type="email" required placeholder="tu@correo.com" /></label>
            <button className="lnk">Enviarme el link</button>
          </form>
        </>
      )}
    </main>
  );
}
