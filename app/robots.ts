import type { MetadataRoute } from 'next'
import { routing } from '@/i18n/routing'
import { SITE_URL } from '@/lib/seo'

export default function robots(): MetadataRoute.Robots {
  const privatePaths = routing.locales.flatMap((l) => [`/${l}/admin`, `/${l}/auth`])
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', ...privatePaths],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
