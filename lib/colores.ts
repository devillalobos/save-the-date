// Colores disponibles para el sobre y el sello (null = foto original: olivo / dorado).
export const SOBRES: { n: string; hex: string | null }[] = [
  { n: 'Olivo', hex: null },
  { n: 'Arena', hex: '#cdbb98' },
  { n: 'Burdeos', hex: '#6b2b35' },
  { n: 'Azul', hex: '#3d5272' },
  { n: 'Terracota', hex: '#b4694b' },
];
export const SELLOS: { n: string; hex: string | null }[] = [
  { n: 'Dorado', hex: null },
  { n: 'Plata', hex: '#b8bbc0' },
  { n: 'Oro rosa', hex: '#c9917f' },
  { n: 'Bronce', hex: '#8d6a3b' },
];
export const esHex = (s: unknown): s is string => typeof s === 'string' && /^#[0-9a-fA-F]{6}$/.test(s);
