import { NextIntlClientProvider } from 'next-intl'
import { getMessages, getTranslations } from 'next-intl/server'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { routing } from '@/i18n/routing'
import { getActiveTheme } from '@/lib/theme'
import { ThemeProvider } from '@/components/features/theme/ThemeProvider'
import { Toaster } from '@/components/ui/sonner'
import SeasonalOverlay from '@/components/features/effects/SeasonalOverlay'

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'meta' })
  return {
    title: { template: '%s | Little Club Friends', default: t('title') },
    description: t('description'),
  }
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params

  if (!routing.locales.includes(locale as 'ro' | 'en')) {
    notFound()
  }

  const messages = await getMessages()
  const activeTheme = await getActiveTheme()

  return (
    <NextIntlClientProvider messages={messages}>
      <ThemeProvider initialTheme={activeTheme}>
        {children}
        <SeasonalOverlay />
        <Toaster richColors position="top-right" />
      </ThemeProvider>
    </NextIntlClientProvider>
  )
}
