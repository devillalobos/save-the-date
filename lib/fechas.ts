// Fechas "de calendario" en hora de Costa Rica (UTC-6, sin horario de verano).
const CR = 'America/Costa_Rica';
const fmt = new Intl.DateTimeFormat('en-CA', { timeZone: CR, year: 'numeric', month: '2-digit', day: '2-digit' });

/** Hoy en Costa Rica, como YYYY-MM-DD. */
export const hoyCR = (): string => fmt.format(new Date());

/** Mañana en Costa Rica, como YYYY-MM-DD: la primera fecha permitida para crear un evento. */
export const mananaCR = (): string => fmt.format(new Date(Date.now() + 24 * 60 * 60 * 1000));

/** true si la fecha (YYYY-MM-DD) es posterior a hoy. */
export const esFutura = (fecha: string): boolean => /^\d{4}-\d{2}-\d{2}$/.test(fecha) && fecha > hoyCR();
