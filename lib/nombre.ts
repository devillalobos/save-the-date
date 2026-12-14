// "maria-jose" -> "María José" no es posible sin acentos; se respeta lo que venga en la URL.
export function formatNombre(slug?: string) {
  if (!slug) return '';
  return decodeURIComponent(slug)
    .replace(/[-_+]+/g, ' ')
    .trim()
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}
