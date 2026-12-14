// Recolorea una foto del sobre o del sello a otro color conservando luces y sombras:
// pixel_nuevo = color_destino × (luminancia_pixel / luminancia_media_de_la_foto). El alfa no cambia.
// Si hex es null no se llama: se usa la foto original (olivo / dorado).
export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

export function recolorCanvas(img: CanvasImageSource & { width: number; height: number }, hex: string) {
  const c = document.createElement('canvas');
  c.width = img.width; c.height = img.height;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height);
  const px = d.data, [tr, tg, tb] = hexToRgb(hex);
  const lum = (i: number) => 0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2];
  let sum = 0, n = 0;
  for (let i = 0; i < px.length; i += 4) if (px[i + 3] > 128) { sum += lum(i); n++; }
  const base = (sum / Math.max(1, n)) || 1;
  for (let i = 0; i < px.length; i += 4) {
    const k = lum(i) / base;
    px[i] = Math.min(255, tr * k); px[i + 1] = Math.min(255, tg * k); px[i + 2] = Math.min(255, tb * k);
  }
  g.putImageData(d, 0, 0);
  return c;
}

// Textura de three.js recoloreada (misma orientación y codificación que TextureLoader).
export function recolorTexture(THREE: any, url: string, hex: string): Promise<any> {
  return new Promise((ok) => {
    const im = new Image();
    im.onload = () => {
      const t = new THREE.CanvasTexture(recolorCanvas(im, hex));
      t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; t.needsUpdate = true;
      ok(t);
    };
    im.onerror = () => ok(new THREE.TextureLoader().load(url)); // si falla, foto original
    im.src = url;
  });
}
