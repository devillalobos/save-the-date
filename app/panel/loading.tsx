// Esqueleto solo donde cambian los datos: el encabezado, el título y el botón ya están.
export default function Cargando() {
  return (
    <main aria-busy="true" aria-label="Cargando">
      <header className="top"><span className="marca">saveourdate</span><span className="lnk">Salir</span></header>
      <div className="hrow">
        <h1>Tus eventos</h1>
        <span className="btn"><span className="solo-pc">+ Nuevo evento</span><span className="solo-movil">+ Nuevo</span></span>
      </div>
      <div className="sk-lista">
        {[0, 1, 2].map((i) => (<div key={i} className="sk-fila"><div className="sk sk-t" /><div className="sk sk-l" /><div className="sk sk-l corto" /></div>))}
      </div>
    </main>
  );
}
