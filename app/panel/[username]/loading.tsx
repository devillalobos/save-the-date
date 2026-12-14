import { CifrasSk, FormSk, ListaSk, TituloSk } from '@/components/panel/Sk';

// Igual que la página real: solo los datos son esqueleto.
export default function Cargando() {
  return (
    <main aria-busy="true" aria-label="Cargando">
      <header className="top"><span className="lnk">← Eventos</span><span className="sk sk-u" /></header>
      <TituloSk />
      <CifrasSk />
      <h2>Datos del evento</h2>
      <FormSk />
      <div className="hrow h2row"><h2>Invitados</h2><span className="btn">+ Agregar invitados</span></div>
      <ListaSk />
    </main>
  );
}
