import { getLocale, getTranslations } from 'next-intl/server'
import EventListSection from '@/components/features/events/EventListSection'
import { EVENT_CONFIG, getPublicEventList } from '@/lib/events'
import type { Metadata } from 'next'
import { sectionPageMetadata } from '@/lib/seo'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  return sectionPageMetadata(locale, 'weekend', 'weekend')
}
export const revalidate = 60

export default async function WeekendPage() {
  const locale = await getLocale()
  const t = await getTranslations('weekend')
  const items = await getPublicEventList(EVENT_CONFIG.weekend, locale)

  return (
    <EventListSection
      items={items}
      basePath="weekend"
      label={t('label')}
      title={t('page_title')}
      subtitle={t('page_subtitle')}
      emptyText={t('empty')}
      locale={locale}
      fallbackEmoji="🗓️"
    />
  )
}
