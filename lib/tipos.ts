// Tipos de evento: lo comparten el panel (etiquetas) y la experiencia (textos, en i18n.ts).
export const TIPOS = ['boda', 'cumpleanos', 'quince', 'bautizo', 'baby_shower', 'graduacion', 'corporativo', 'otro'] as const;
export type Tipo = (typeof TIPOS)[number];
export const esTipo = (s: unknown): s is Tipo => (TIPOS as readonly string[]).includes(String(s));

// Cómo se llama en el panel cada tipo y qué se le pide como "quién invita".
export const TIPO_INFO: Record<Tipo, { nombre: string; anfitriones: string; ejemplos: string[]; titulo: string }> = {
  boda:        { nombre: 'Boda',            anfitriones: 'Los novios',         ejemplos: ['Juan & María Pérez', 'Carlos & Ana López', 'Luis & Sofía Mora'], titulo: 'Frase de la tarjeta (opcional)' },
  cumpleanos:  { nombre: 'Cumpleaños',      anfitriones: 'Festejado/a',        ejemplos: ['María Pérez', 'Juan Rodríguez', 'Ana López'],        titulo: 'Frase de la tarjeta (opcional)' },
  quince:      { nombre: 'Quinceaños',      anfitriones: 'Quinceañera',        ejemplos: ['María Fernanda Pérez', 'Valentina López', 'Camila Rojas'],           titulo: 'Frase de la tarjeta (opcional)' },
  bautizo:     { nombre: 'Bautizo',         anfitriones: 'Bautizado/a o familia', ejemplos: ['Mateo Pérez', 'Sofía López', 'Familia Rodríguez'],        titulo: 'Frase de la tarjeta (opcional)' },
  baby_shower: { nombre: 'Baby shower',     anfitriones: 'Los papás',          ejemplos: ['Juan & María Pérez', 'Carlos & Ana López'],   titulo: 'Frase de la tarjeta (opcional)' },
  graduacion:  { nombre: 'Graduación',      anfitriones: 'Graduado/a',         ejemplos: ['Juan Pérez', 'María Rodríguez', 'Carlos López'],         titulo: 'Frase de la tarjeta (opcional)' },
  corporativo: { nombre: 'Evento corporativo', anfitriones: 'Empresa u organizador', ejemplos: ['Empresa Ejemplo S.A.', 'Grupo Ejemplo', 'Fundación Ejemplo'],     titulo: 'Título del evento (opcional)' },
  otro:        { nombre: 'Otro',            anfitriones: 'Quién invita',       ejemplos: ['Familia Pérez', 'Los López', 'Familia Rodríguez'],   titulo: 'Frase de la tarjeta (opcional)' },
};

// Si quien invita es más de una persona (cambia "tienen" / "tiene", "te esperamos" / "te espero").
export const esPlural = (anfitriones: string, tipo: Tipo) => tipo === 'boda' || /(&|,|\sy\s|\sand\s)/i.test(anfitriones);

// Iniciales para el monograma: "Andrea & Steven" → ['A','S']; "Sofía" → ['S'].
export function iniciales(anfitriones: string): string[] {
  return anfitriones.split(/\s*(?:&|,|\sy\s|\sand\s)\s*/i).map((s) => s.trim()[0]?.toUpperCase()).filter(Boolean) as string[];
}
