// Normaliza un teléfono para wa.me. 8 dígitos = Costa Rica (+506). Devuelve null si no parece válido.
export function normalizarTel(raw: string | null | undefined): string | null {
  const d = (raw ?? '').replace(/\D/g, '');
  if (!d) return null;
  if (d.length === 8) return '506' + d;
  if (d.length >= 10 && d.length <= 15) return d;
  return null;
}
export const tieneTel = (raw: string | null | undefined) => !!(raw ?? '').replace(/\D/g, '');
