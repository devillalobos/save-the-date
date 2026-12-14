// Esqueleto solo donde cambian los datos; títulos, etiquetas y encabezado ya están en su lugar.
export default function Cargando() {
  return (
    <main aria-busy="true" aria-label="Cargando">
      <header className="top"><span className="lnk">← Eventos</span><span className="sk sk-u" /></header>
      <div className="sk sk-h1" />
      <div className="sk sk-l corto" />

      <section className="cifras">
        <div><div className="sk sk-n" /><span>invitados</span></div>
        <div><div className="sk sk-n" /><span>abrieron su sobre</span></div>
        <div><div className="sk sk-n" /><span>agregaron al calendario</span></div>
      </section>

      <h2>Datos del evento</h2>
      <div className="stack">
        <div className="grid2">
          <label>Tipo de evento<div className="sk sk-in" /></label>
          <label><div className="sk sk-et" /><div className="sk sk-in" /></label>
          <label>Fecha<div className="sk sk-in" /></label>
          <label>Idioma por defecto<div className="sk sk-in" /></label>
          <label>Lugar<div className="sk sk-in" /></label>
          <label>País<div className="sk sk-in" /></label>
        </div>
      </div>

      <div className="hrow h2row"><h2>Invitados</h2><span className="sk sk-btn" /></div>
      <div className="sk-lista">
        {[0, 1, 2].map((i) => (<div key={i} className="sk-fila"><div className="sk sk-t" /><div className="sk sk-l corto" /></div>))}
      </div>
    </main>
  );
}
