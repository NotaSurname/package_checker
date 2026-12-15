import { Head } from '@inertiajs/react'
import Button from '~/ui/components/button'

export default function ServerError() {
  return (
    <main className="flex min-h-full flex-col items-center justify-center gap-3 px-4 text-center">
      <Head title="Erreur serveur" />
      <p className="font-mono text-6xl font-medium text-line dark:text-white/15">500</p>
      <h1 className="text-3xl font-extrabold tracking-tight text-ink dark:text-white">
        Une erreur est survenue
      </h1>
      <p className="max-w-md text-muted dark:text-stone-400">
        Le serveur n’a pas pu traiter ta demande. Recharge la page dans quelques instants.
      </p>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row">
        <Button onClick={() => window.location.reload()}>Réessayer</Button>
        <Button route="home" variant="secondary">
          Retour à l’accueil
        </Button>
      </div>
    </main>
  )
}
