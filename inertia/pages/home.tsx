import { Head } from '@inertiajs/react'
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
  return (
    <div className="min-h-full bg-white dark:bg-neutral-950">
      <Head title="Veille de dépendances npm" />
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
