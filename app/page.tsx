import type { Metadata } from 'next';
import Link from 'next/link';
import Colors from '@/components/landing/Colors';
import './landing.css';

const TITULO = 'saveourdate · Invitaciones digitales para bodas, cumpleaños y quinceaños';
const DESC = 'Antes de leer la fecha, cada invitado ya sabe que lo estabas esperando. Un enlace con su nombre para cada persona, y tú ves quién ya abrió su sobre.';

export const metadata: Metadata = {
  title: TITULO,
  description: DESC,
  openGraph: { title: TITULO, description: DESC, siteName: 'saveourdate', type: 'website' },
  robots: { index: true, follow: true },
};

const INVITADOS = [
  ['María José Vargas', 'ES', 'Abrió hoy, 9:14', true],
  ['Carlos Jiménez', 'ES', 'Abrió ayer', true],
  ['Emily Johnson', 'EN', 'Abrió hoy, 8:02', true],
  ['Tía Rocío', 'ES', 'Sin abrir', false],
  ['Daniel Solano', 'ES', 'Abrió el lunes', true],
  ['Sofía Araya', 'ES', 'Sin abrir', false],
  ['Mark Thompson', 'EN', 'Abrió el domingo', true],
] as const;

export default function Landing() {
  return (
    <div className="lp">
      <div className="wrap">
        <nav>
          <b>saveourdate</b>
          <Link href="/panel">Entrar</Link>
        </nav>
      </div>

      <header className="hero">
        <div className="wrap">
          <h1>
            Invitar también es hacer{' '}
            <br />
            sentir <em>especial a alguien</em>
          </h1>
          <p>Invitaciones digitales para bodas, cumpleaños y quinceaños. Antes de leer la fecha, cada invitado ya sabe que lo estabas esperando.</p>
          <div className="cta">
            <Link className="btn" href="/panel">Crear mi evento</Link>
            <Link className="lnk" href="/maria-jose">Ver invitación de ejemplo</Link>
          </div>
        </div>
        <div className="envwrap">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/closed.webp" alt="Sobre verde olivo cerrado" />
        </div>
      </header>

      <section className="s see">
        <div className="wrap">
          <div>
            <h2>El momento en que ven su nombre <em>y abren el sobre</em></h2>
            <p className="lead">Cada invitado entra a su propio enlace, ve su nombre trazarse letra por letra y mantiene presionado el sello de cera hasta que la carta se despliega.</p>
          </div>
          <div className="two">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/landing/shot-hola.webp" alt="Pantalla de saludo con el nombre del invitado escrito a mano" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/landing/shot-sobre.webp" alt="Sobre con sello de cera dorado" />
          </div>
        </div>
      </section>

      <section className="s">
        <div className="wrap">
          <div>
            <h2>La calma de saber quién <em>ya recibió tu invitación</em></h2>
            <p className="lead">Importa tu lista desde Excel o CSV y obtén un enlace por persona. Revisa en tu panel quién abrió su sobre y quién ya guardó la fecha.</p>
          </div>
          <ul className="list" aria-label="Ejemplo de lista de invitados">
            {INVITADOS.map(([n, l, e, ok]) => (
              <li key={n}>
                {n}
                <small>{l}</small>
                <span className={ok ? undefined : 'no'}>{e}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="s">
        <div className="wrap">
          <Colors>
            <h2>El color del sobre habla <em>de tu celebración</em></h2>
            <p className="lead">Elige el tono del sobre, los acentos de la carta y el sello en dorado, plata u oro rosa. Tu evento vive en una dirección corta propia.</p>
          </Colors>
        </div>
      </section>

      <section className="close">
        <div className="wrap">
          <h2 className="cl">Cada nombre de tu lista es alguien que quieres <em>a tu lado</em></h2>
          <p>Dale a cada uno su propio enlace y mándalo por mensaje, correo o redes. Se abre en el navegador, en español o inglés, sin instalar nada.</p>
          <div className="cta">
            <Link className="btn" href="/panel">Crear mi evento</Link>
            <Link className="lnk" href="/maria-jose">Ver invitación de ejemplo</Link>
          </div>
          <div className="url2">saveourdate.io/<span>@ustedes</span></div>
        </div>
      </section>

      <footer>
        <div className="wrap">
          <span>saveourdate</span>
          <span>Hecho en Costa Rica</span>
        </div>
      </footer>
    </div>
  );
}
