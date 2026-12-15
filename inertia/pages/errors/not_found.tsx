import { Head } from '@inertiajs/react'
import Button from '~/ui/components/button'

export default function NotFound() {
  return (
    <main className="flex min-h-full flex-col items-center justify-center gap-3 px-4 text-center">
      <Head title="Page introuvable" />
      <p className="font-mono text-6xl font-medium text-line dark:text-white/15">404</p>
      <h1 className="text-3xl font-extrabold tracking-tight text-ink dark:text-white">
        Page introuvable
      </h1>
      <p className="max-w-md text-muted dark:text-stone-400">
        Cette adresse ne correspond à aucune page. Vérifie le lien ou repars de l’accueil.
      </p>
      <Button route="home" className="mt-3">
        Retour à l’accueil
      </Button>
    </main>
  )
}
