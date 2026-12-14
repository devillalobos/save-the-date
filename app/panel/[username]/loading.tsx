// Se muestra al instante al abrir un evento, con la forma de la página real.
export default function Cargando() {
  return (
    <main aria-busy="true" aria-label="Cargando">
      <header className="top"><span className="marca">saveourdate</span></header>
      <div className="sk sk-h1" />
      <div className="sk sk-l corto" />
      <div className="sk-cifras">{[0, 1, 2].map((i) => <div key={i} className="sk sk-n" />)}</div>
      <div className="sk-lista">
        {[0, 1, 2].map((i) => (<div key={i} className="sk-fila"><div className="sk sk-t" /><div className="sk sk-l" /></div>))}
      </div>
    </main>
  );
}
