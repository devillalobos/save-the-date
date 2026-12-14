// Cambia SITE_URL (o la variable NEXT_PUBLIC_SITE_URL en Vercel) cuando tengas el dominio propio.
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'https://save-the-date-hazel.vercel.app');

export const TITLE = 'Andrea & Steven tienen algo que contarte';
export const DESC = 'Andrea & Steven tienen algo que contarte. 1 de mayo de 2027 · Grecia, Alajuela, Costa Rica.';
