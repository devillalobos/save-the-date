import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';
export default function robots(): MetadataRoute.Robots {
  // Todo el sitio público es indexable; solo se deja fuera el panel privado.
  return { rules: { userAgent: '*', allow: '/', disallow: '/panel' }, sitemap: `${SITE_URL}/sitemap.xml` };
}
