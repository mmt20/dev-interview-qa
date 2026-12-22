import type { MetadataRoute } from 'next';
import { LOCALES } from '@/config/locales';
import { SITE_CONFIG } from '@/config/site';

export default function sitemap(): MetadataRoute.Sitemap {
  return LOCALES.map((locale) => ({
    url: `${SITE_CONFIG.baseUrl}/${locale}`,
    alternates: {
      languages: {
        en: `${SITE_CONFIG.baseUrl}/en`,
        ar: `${SITE_CONFIG.baseUrl}/ar`,
        'x-default': `${SITE_CONFIG.baseUrl}/en`,
      },
    },
  }));
}
