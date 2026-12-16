import { Head } from '@inertiajs/react'
import useTranslation from '~/hooks/use_translation'
import FlashToasts from '~/ui/components/flash_toasts'
import Navbar from '~/ui/components/section/landing/navbar'
import Hero from '~/ui/components/section/landing/hero'
import Problem from '~/ui/components/section/landing/problem'
import HowItWorks from '~/ui/components/section/landing/how_it_works'
import Features from '~/ui/components/section/landing/features'
import Preview from '~/ui/components/section/landing/preview'
import Cta from '~/ui/components/section/landing/cta'
import Footer from '~/ui/components/section/landing/footer'

export default function Home() {
  const { t } = useTranslation()

  return (
    <div className="min-h-full">
      <Head title={t('landing.title')} />
      <Navbar />
      <main>
        <Hero />
        <Problem />
        <HowItWorks />
        <Features />
        <Preview />
        <Cta />
      </main>
      <Footer />
      <FlashToasts />
    </div>
  )
}
