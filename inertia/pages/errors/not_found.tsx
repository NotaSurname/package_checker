import { Head } from '@inertiajs/react'
import Button from '~/ui/components/button'

export default function NotFound() {
  return (
    <main className="flex min-h-full flex-col items-center justify-center gap-3 bg-white px-4 text-center dark:bg-neutral-950">
      <Head title="Page introuvable" />
      <p className="font-mono text-sm text-neutral-500 dark:text-stone-500">404</p>
      <h1 className="text-2xl font-semibold text-neutral-900 sm:text-3xl dark:text-white">
        Page introuvable
      </h1>
      <p className="text-neutral-600 dark:text-stone-400">
        La page que tu cherches n’existe pas ou a été déplacée.
      </p>
      <Button route="home" className="mt-3">
        Retour à l’accueil
      </Button>
    </main>
  )
}
