import { Head, usePage } from '@inertiajs/react'
import { Link } from '@adonisjs/inertia/react'
import { FolderPlus, Plus } from 'lucide-react'
import AppLayout from '~/layouts/app'
import Button from '~/ui/components/button'
import ScoreRing from '~/ui/components/score_ring'

export default function ProjectsIndex() {
  const { props } = usePage()
  const projects = props.projects ?? []

  return (
    <>
      <Head title="Mes projets" />

      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-extrabold tracking-tight text-ink dark:text-white">
          Mes projets
        </h1>
        {projects.length > 0 && (
          <Button route="projects.create" size="sm">
            <Plus />
            Nouveau projet
          </Button>
        )}
      </div>

      {projects.length === 0 ? (
        <div className="mt-8 flex flex-col items-center gap-3 rounded-lg border border-dashed border-line p-10 text-center dark:border-white/15">
          <FolderPlus aria-hidden className="size-8 text-muted dark:text-stone-500" />
          <p className="font-semibold text-ink dark:text-white">Aucun projet pour l’instant</p>
          <p className="max-w-sm text-sm text-muted dark:text-stone-400">
            Crée ton premier projet en important son package.json. Tu verras son score de santé et
            ses dépendances triées par urgence.
          </p>
          <Button route="projects.create" className="mt-2">
            Créer mon premier projet
          </Button>
        </div>
      ) : (
        <ul className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {projects.map(({ uuid, name, healthScore }) => (
            <li key={uuid}>
              <Link
                route="projects.show"
                routeParams={{ uuid }}
                className="flex items-center gap-4 rounded-2xl border border-line bg-white p-4 transition-colors hover:border-ink/30 dark:border-white/10 dark:bg-white/3 dark:hover:border-white/25"
              >
                {healthScore !== null && <ScoreRing score={healthScore} size="sm" />}
                <span className="min-w-0 truncate font-mono text-ink dark:text-white">{name}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

ProjectsIndex.layout = [AppLayout]
