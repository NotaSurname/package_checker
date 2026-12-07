import { Head } from '@inertiajs/react'
import Button from '~/ui/components/button'

export default function ServerError() {
  return (
    <main className="flex min-h-full flex-col items-center justify-center gap-3 bg-white px-4 text-center dark:bg-neutral-950">
      <Head title="Erreur serveur" />
      <p className="font-mono text-sm text-red-500">500</p>
      <h1 className="text-2xl font-semibold text-neutral-900 sm:text-3xl dark:text-white">
        Une erreur est survenue
      </h1>
      <p className="text-neutral-600 dark:text-stone-400">
        Réessaie dans quelques instants. Si le problème persiste, reviens plus tard.
      </p>
      <Button route="home" className="mt-3">
        Retour à l’accueil
      </Button>
    </main>
  )
}
