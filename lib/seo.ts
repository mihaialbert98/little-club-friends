import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { routing } from '@/i18n/routing'

/** Public origin used for metadataBase, sitemap and robots. No trailing slash. */
export const SITE_URL = (process.env.NEXT_PUBLIC_APP_URL || 'https://www.littleclubfriends.ro').replace(/\/+$/, '')

const OG_LOCALE: Record<string, string> = { ro: 'ro_RO', en: 'en_US' }

/** '' → '', 'tabere/x' or '/tabere/x' → '/tabere/x' */
function normalizePath(path = ''): string {
  const trimmed = path.replace(/^\/+|\/+$/g, '')
  return trimmed ? `/${trimmed}` : ''
}

/** Absolute-path URL of a page in a given locale, e.g. ('en', 'tabere') → '/en/tabere'. */
export function localizedPath(locale: string, path = ''): string {
  return `/${locale}${normalizePath(path)}`
}

/** hreflang map for one page: every locale + x-default (the default locale). */
export function languageAlternates(path = ''): Record<string, string> {
  const languages: Record<string, string> = {}
  for (const l of routing.locales) languages[l] = localizedPath(l, path)
  languages['x-default'] = localizedPath(routing.defaultLocale, path)
  return languages
}

interface PageMetadataInput {
  locale: string
  /** Path after the locale segment ('' for home). */
  path?: string
  title?: string
  description?: string
  image?: string
}

/**
 * Canonical + hreflang + Open Graph for a public page.
 * Relative URLs resolve against `metadataBase` (set in the root layout).
 */
export function pageMetadata({ locale, path = '', title, description, image }: PageMetadataInput): Metadata {
  return {
    ...(title && { title }),
    ...(description && { description }),
    alternates: {
      canonical: localizedPath(locale, path),
      languages: languageAlternates(path),
    },
    openGraph: {
      type: 'website',
      siteName: 'Little Club Friends',
      locale: OG_LOCALE[locale] ?? OG_LOCALE[routing.defaultLocale],
      url: localizedPath(locale, path),
      ...(title && { title }),
      ...(description && { description }),
      ...(image && { images: [image] }),
    },
  }
}

/** Metadata for a static section page whose messages namespace has `page_title` + `page_subtitle`. */
export async function sectionPageMetadata(locale: string, namespace: string, path: string): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace })
  return pageMetadata({ locale, path, title: t('page_title'), description: t('page_subtitle') })
}
