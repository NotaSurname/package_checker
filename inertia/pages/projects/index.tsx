import { Head } from '@inertiajs/react'
import { FolderPlus } from 'lucide-react'
import AppLayout from '~/layouts/app'
import Button from '~/ui/components/button'

export default function ProjectsIndex() {
  return (
    <>
      <Head title="Mes projets" />

      <h1 className="text-3xl font-extrabold tracking-tight text-ink dark:text-white">
        Mes projets
      </h1>

      <div className="mt-8 flex flex-col items-center gap-3 rounded-lg border border-dashed border-line p-10 text-center dark:border-white/15">
        <FolderPlus aria-hidden className="size-8 text-muted dark:text-stone-500" />
        <p className="font-semibold text-ink dark:text-white">Aucun projet pour l’instant</p>
        <p className="max-w-sm text-sm text-muted dark:text-stone-400">
          L’enregistrement de projets arrive bientôt. En attendant, tu peux analyser un package.json
          ponctuellement.
        </p>
        <Button route="analyze" variant="secondary" className="mt-2">
          Analyser un package.json
        </Button>
      </div>
    </>
  )
}

ProjectsIndex.layout = [AppLayout]
