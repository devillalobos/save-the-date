import type { Tipo } from './tipos';

// Datos del evento. Es también el respaldo cuando Supabase no está configurado.
export type Evento = {
  slug: string;
  tipo: Tipo;
  anfitriones: string; // texto libre: "Andrea & Steven", "Sofía", "Acme"
  titulo?: string | null; // frase opcional de la tarjeta (reemplaza el "Nos casamos" del tipo)
  fecha: string; // ISO con zona, p. ej. 2027-05-01T00:00:00-06:00
  lugar: string;
  pais: string;
  musica: string;
  sobre?: string | null;  // color del sobre (hex); null = olivo original
  sello?: string | null;  // color del sello (hex); null = dorado original
  acento?: string | null; // reservado
  icsBase?: string;       // ruta del archivo de calendario
  idioma?: 'es' | 'en';
};

export const evento: Evento = {
  slug: 'andreasteven',
  tipo: 'boda',
  anfitriones: 'Andrea & Steven',
  fecha: '2027-05-01T00:00:00-06:00',
  lugar: 'Grecia, Alajuela',
  pais: 'Costa Rica',
  musica: '/music.mp3',
};
