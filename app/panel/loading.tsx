// Se muestra al instante mientras carga la lista de eventos (la página espera a Supabase).
export default function Cargando() {
  return (
    <main aria-busy="true" aria-label="Cargando">
      <header className="top"><span className="marca">saveourdate</span></header>
      <div className="sk sk-h1" />
      <div className="sk-lista">
        {[0, 1, 2].map((i) => (<div key={i} className="sk-fila"><div className="sk sk-t" /><div className="sk sk-l" /><div className="sk sk-l corto" /></div>))}
      </div>
    </main>
  );
}
