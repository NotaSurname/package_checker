import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { usePage } from '@inertiajs/react'
import Logo from '~/ui/components/logo'
import Button from '~/ui/components/button'
import ThemeToggle from '~/ui/components/theme_toggle'

const ANCHORS = [
  { href: '#probleme', label: 'Le problème' },
  { href: '#fonctionnement', label: 'Comment ça marche' },
  { href: '#fonctionnalites', label: 'Fonctionnalités' },
  { href: '#apercu', label: 'Aperçu' },
]

const ANCHOR_STYLES =
  'text-sm text-neutral-600 transition-colors hover:text-neutral-900 dark:text-stone-200/60 dark:hover:text-white'

export default function Navbar() {
  const { props } = usePage()
  const [isOpen, setIsOpen] = useState(false)

  const actions = props.user ? (
    <Button route="projects.index" size="sm">
      Mon dashboard
    </Button>
  ) : (
    <>
      <Button route="login" variant="ghost" size="sm">
        Se connecter
      </Button>
      <Button route="signup" size="sm">
        Créer un compte
      </Button>
    </>
  )

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200/70 bg-white/80 backdrop-blur-md dark:border-white/10 dark:bg-neutral-950/80">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Logo />

        <nav aria-label="Sections" className="hidden items-center gap-6 lg:flex">
          {ANCHORS.map(({ href, label }) => (
            <a key={href} href={href} className={ANCHOR_STYLES}>
              {label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <div className="hidden items-center gap-2 sm:flex">{actions}</div>
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-label={isOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={isOpen}
            className="cursor-pointer rounded-lg p-2 text-neutral-600 transition-colors hover:bg-neutral-100 sm:hidden dark:text-stone-200 dark:hover:bg-white/10"
          >
            {isOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="flex flex-col gap-4 border-t border-neutral-200 px-4 py-4 sm:hidden dark:border-white/10">
          {ANCHORS.map(({ href, label }) => (
            <a key={href} href={href} className={ANCHOR_STYLES} onClick={() => setIsOpen(false)}>
              {label}
            </a>
          ))}
          <div className="flex flex-col gap-2 [&>a]:w-full">{actions}</div>
        </div>
      )}
    </header>
  )
}
