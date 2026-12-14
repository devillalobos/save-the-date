import glyphs from './glyphs.json';

const G = glyphs as unknown as Record<string, [number, string]>;

// Convierte el nombre en trazos de Great Vibes (SVG) para animarlo como escritura a mano.
export function hwSvg(name: string, cls = 'hw', style = '') {
  if (!name) return '';
  let x = 0;
  const paths: string[] = [];
  for (const ch of name) {
    const g = G[ch] ?? G[ch.normalize('NFD').replace(/[̀-ͯ]/g, '')] ?? G[' '];
    if (!g) continue;
    if (g[1]) paths.push(`<path transform="translate(${x} 0)" d="${g[1]}"/>`);
    x += g[0];
  }
  const vw = x + 80;
  const esc = name.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  return `<svg class="${cls}" style="--ar:${(vw / 1332).toFixed(3)};${style}" viewBox="-40 -891 ${vw} 1332" role="img" aria-label="${esc}"><g transform="scale(1,-1)">${paths.join('')}</g></svg>`;
}

export const nameSvg = (n: string) => hwSvg(n, 'hw hwname');
