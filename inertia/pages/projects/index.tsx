import { Head } from '@inertiajs/react'
import { FolderPlus } from 'lucide-react'
import AppLayout from '~/layouts/app'

export default function ProjectsIndex() {
  return (
    <>
      <Head title="Mes projets" />

      <h1 className="text-2xl font-semibold text-neutral-900 sm:text-3xl dark:text-white">
        Mes projets
      </h1>

      <div className="mt-8 flex flex-col items-center gap-3 rounded-lg border border-dashed border-neutral-300 p-10 text-center dark:border-white/10">
        <FolderPlus className="size-8 text-neutral-400 dark:text-stone-500" />
        <p className="font-medium text-neutral-900 dark:text-white">Aucun projet pour le moment</p>
        <p className="text-sm text-neutral-500 dark:text-stone-400">
          La création de projet arrive bientôt.
        </p>
      </div>
    </>
  )
}

ProjectsIndex.layout = [AppLayout]
