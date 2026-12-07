import type { ReactNode } from 'react'
import { Activity, ArrowUpCircle, Newspaper, ShieldAlert, Sparkles } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import SectionTitle from '~/ui/components/section/landing/section_title'
import ScoreRing from '~/ui/components/score_ring'

type Feature = {
  icon: LucideIcon
  title: string
  description: string
  visual: ReactNode
  className: string
}

const FEED = [
  { label: 'Nouvelle CVE', target: 'axios', dot: 'bg-red-500' },
  { label: 'Nouvelle majeure', target: 'vite 7.0.0', dot: 'bg-violet-500' },
  { label: 'Dépréciée', target: 'request', dot: 'bg-orange-500' },
]

const FEATURES: Feature[] = [
  {
    icon: Activity,
    title: 'Score de santé',
    description: 'Une note de 0 à 100 par projet, pour savoir d’un coup d’œil où tu en es.',
    visual: (
      <div className="flex flex-1 items-center justify-center py-4">
        <ScoreRing score={87} size="lg" />
      </div>
    ),
    className: 'md:row-span-2',
  },
  {
    icon: ShieldAlert,
    title: 'Détection de CVE',
    description:
      'Les failles connues qui touchent ta version, avec leur sévérité et la version corrigée.',
    visual: (
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-neutral-200 px-3 py-2 font-mono text-xs dark:border-white/10">
        <span className="rounded bg-red-500/10 px-1.5 py-0.5 text-red-600 dark:text-red-400">
          high
        </span>
        <span className="text-neutral-900 dark:text-stone-200">CVE-2021-3749</span>
        <span className="text-neutral-500 dark:text-stone-200/50">corrigée en 0.21.2</span>
      </div>
    ),
    className: 'md:col-span-2',
  },
  {
    icon: ArrowUpCircle,
    title: 'Versions majeures',
    description: 'Repère les dépendances en retard d’une ou plusieurs versions majeures.',
    visual: (
      <p className="font-mono text-sm">
        <span className="text-neutral-500 dark:text-stone-200/50">5.3.4</span>
        <span className="text-neutral-400 dark:text-stone-200/40"> → </span>
        <span className="text-violet-600 dark:text-violet-400">7.1.1</span>
      </p>
    ),
    className: '',
  },
  {
    icon: Sparkles,
    title: 'Résumés IA',
    description: 'Les changelogs résumés : breaking changes, action recommandée et effort estimé.',
    visual: (
      <p className="rounded-lg bg-neutral-50 px-3 py-2 text-xs text-neutral-600 dark:bg-white/5 dark:text-stone-200/60">
        Mettre à jour vers <span className="font-mono">1.7.9</span>, effort{' '}
        <span className="font-medium text-emerald-600 dark:text-emerald-400">faible</span>
      </p>
    ),
    className: '',
  },
  {
    icon: Newspaper,
    title: 'Feed « Ce qui a changé »',
    description: 'Un fil chronologique des événements de tous tes projets, avec lu / non lu.',
    visual: (
      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {FEED.map(({ label, target, dot }) => (
          <li
            key={target}
            className="flex items-center gap-2 rounded-lg border border-neutral-200 px-3 py-2 text-xs dark:border-white/10"
          >
            <span className={`size-2 shrink-0 rounded-full ${dot}`} />
            <span className="text-neutral-600 dark:text-stone-200/60">{label}</span>
            <span className="truncate font-mono text-neutral-900 dark:text-stone-200">
              {target}
            </span>
          </li>
        ))}
      </ul>
    ),
    className: 'md:col-span-3',
  },
]

export default function Features() {
  return (
    <section id="fonctionnalites" className="scroll-mt-20 px-4 py-20 sm:px-6 md:py-28">
      <div className="mx-auto flex max-w-6xl flex-col gap-12">
        <SectionTitle
          eyebrow="fonctionnalités"
          title="Tout ce qu’il faut pour garder des projets sains"
          description="Les données viennent de sources fiables (npm, OSV, GitHub). L’IA ne sert qu’à résumer, jamais à décider."
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, description, visual, className }) => (
            <article
              key={title}
              className={`flex flex-col gap-4 rounded-2xl border border-neutral-200 bg-white p-6 transition-colors hover:border-neutral-300 dark:border-white/10 dark:bg-white/3 dark:hover:border-white/20 ${className}`}
            >
              <div className="flex flex-col gap-2">
                <h3 className="flex items-center gap-2 font-semibold text-neutral-900 dark:text-white">
                  <Icon className="size-4 text-emerald-600 dark:text-emerald-400" />
                  {title}
                </h3>
                <p className="text-sm text-neutral-600 dark:text-stone-200/60">{description}</p>
              </div>
              {visual}
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
