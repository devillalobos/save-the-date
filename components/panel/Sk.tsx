// Esqueletos de las partes que cambian con los datos. La página y loading.tsx usan los mismos, así el cambio no se nota.
export const TituloSk = () => (
  <>
    <h1><span className="sk sk-w">&nbsp;</span></h1>
    <p className="mut"><span className="sk sk-wc">&nbsp;</span></p>
  </>
);

export const CifrasSk = () => (
  <section className="cifras">
    {['invitados', 'abrieron su sobre', 'agregaron al calendario'].map((t) => (
      <div key={t}><b><span className="sk sk-nb">00</span></b><span>{t}</span></div>
    ))}
  </section>
);

export const FormSk = () => (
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
);

export const ListaSk = () => (
  <div className="sk-lista">
    {[0, 1, 2].map((i) => (<div key={i} className="sk-fila"><div className="sk sk-t" /><div className="sk sk-l corto" /></div>))}
  </div>
);
