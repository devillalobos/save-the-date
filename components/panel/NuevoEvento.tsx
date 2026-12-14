import TipoCampos from '@/components/panel/TipoCampos';
import { mananaCR } from '@/lib/fechas';
import { crearEvento } from '@/app/panel/actions';

// Formulario de evento nuevo. `volver` es la pantalla a la que regresa si algo falla.
export default function NuevoEvento({ volver }: { volver: '/panel' | '/panel/nuevo' }) {
  return (
    <form action={crearEvento} className="grid2">
      <input type="hidden" name="volver" value={volver} />
      <TipoCampos />
      <label>Usuario en el link<input name="username" required pattern="[a-z0-9_]{3,30}" placeholder="juanperez" /></label>
      <label>Fecha
        <input name="fecha" type="date" required min={mananaCR()} />
        <span className="hint">Solo desde mañana en adelante</span>
      </label>
      <label className="w2">Lugar<input name="lugar" required placeholder="Nombre del lugar, Ciudad" /></label>
      <button className="btn">Crear evento</button>
    </form>
  );
}
