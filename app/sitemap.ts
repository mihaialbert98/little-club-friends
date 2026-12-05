import type { MetadataRoute } from 'next'
import { db } from '@/lib/db'
import { EVENT_CONFIG, eventModel } from '@/lib/events'
import { routing } from '@/i18n/routing'
import { SITE_URL, languageAlternates, localizedPath } from '@/lib/seo'

// Rebuilt at most hourly so new activities/camps show up without a deploy.
export const revalidate = 3600

type ChangeFrequency = NonNullable<MetadataRoute.Sitemap[number]['changeFrequency']>

const STATIC_PAGES: { path: string; priority: number; changeFrequency: ChangeFrequency }[] = [
  { path: '', priority: 1, changeFrequency: 'weekly' },
  { path: 'activities', priority: 0.9, changeFrequency: 'weekly' },
  { path: 'tabere', priority: 0.9, changeFrequency: 'weekly' },
  { path: 'weekend', priority: 0.9, changeFrequency: 'weekly' },
  { path: 'instructors', priority: 0.6, changeFrequency: 'monthly' },
  { path: 'gallery', priority: 0.6, changeFrequency: 'monthly' },
  { path: 'about', priority: 0.6, changeFrequency: 'monthly' },
  { path: 'contact', priority: 0.7, changeFrequency: 'yearly' },
]

interface SitemapPage {
  path: string
  lastModified?: Date
  priority: number
  changeFrequency: ChangeFrequency
}

const absolute = (p: string) => `${SITE_URL}${p}`

/** One sitemap entry per locale, each listing every language version (hreflang). */
function toEntries(page: SitemapPage): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(
    Object.entries(languageAlternates(page.path)).map(([lang, p]) => [lang, absolute(p)])
  )
  return routing.locales.map((locale) => ({
    url: absolute(localizedPath(locale, page.path)),
    lastModified: page.lastModified,
    changeFrequency: page.changeFrequency,
    priority: page.priority,
    alternates: { languages },
  }))
}

async function getDynamicPages(): Promise<SitemapPage[]> {
  const select = { slug: true, updatedAt: true }
  const where = { isActive: true }
  const [activities, camps, weekend] = await Promise.all([
    db.activity.findMany({ where, select }),
    eventModel(EVENT_CONFIG.camps).findMany({ where, select }) as Promise<{ slug: string; updatedAt: Date }[]>,
    eventModel(EVENT_CONFIG.weekend).findMany({ where, select }) as Promise<{ slug: string; updatedAt: Date }[]>,
  ])
  const detail = (base: string) => (row: { slug: string; updatedAt: Date }): SitemapPage => ({
    path: `${base}/${row.slug}`,
    lastModified: row.updatedAt,
    priority: 0.8,
    changeFrequency: 'weekly',
  })
  return [
    ...activities.map(detail('activities')),
    ...camps.map(detail('tabere')),
    ...weekend.map(detail('weekend')),
  ]
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let dynamicPages: SitemapPage[] = []
  try {
    dynamicPages = await getDynamicPages()
  } catch (error) {
    // Never fail the sitemap on a DB hiccup — static pages are still worth serving.
    console.error('sitemap: could not load dynamic pages', error)
  }
  return [...STATIC_PAGES, ...dynamicPages].flatMap(toEntries)
}
