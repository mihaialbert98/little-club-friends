import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { pageMetadata } from '@/lib/seo'
import HeroSection from '@/components/features/home/HeroSection'
import FeaturedActivities from '@/components/features/home/FeaturedActivities'
import EventTeaser from '@/components/features/home/EventTeaser'
import AboutTeaser from '@/components/features/home/AboutTeaser'
import GalleryTeaser from '@/components/features/home/GalleryTeaser'
import CTASection from '@/components/features/home/CTASection'

export const revalidate = 60

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'meta' })
  return {
    ...pageMetadata({ locale, title: t('title'), description: t('description') }),
    title: { absolute: t('title') },
  }
}

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <FeaturedActivities />
      <EventTeaser kind="camps" basePath="tabere" ns="tabere" fallbackEmoji="⛺" />
      <EventTeaser kind="weekend" basePath="weekend" ns="weekend" fallbackEmoji="🗓️" />
      <AboutTeaser />
      <GalleryTeaser />
      <CTASection />
    </>
  )
}
