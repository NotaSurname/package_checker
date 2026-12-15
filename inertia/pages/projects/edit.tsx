import { type FormEvent } from 'react'
import { Head, useForm } from '@inertiajs/react'
import AppLayout from '~/layouts/app'
import type { InertiaProps } from '~/types'
import Button from '~/ui/components/button'
import Input from '~/ui/components/input'
import PackageJsonField from '~/ui/components/package_json_field'

type Props = InertiaProps<{ project: { uuid: string; name: string } }>

const LIMITS = { name: 100 }

export default function ProjectEdit({ project }: Props) {
  const { data, setData, post, processing, errors, setError, clearErrors } = useForm({
    name: project.name,
    content: '',
  })

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    post(`/projects/${project.uuid}/edit`, { preserveScroll: 'errors' })
  }

  return (
    <>
      <Head title={`Modifier ${project.name}`} />

      <div className="flex max-w-3xl flex-col gap-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-extrabold tracking-tight text-ink dark:text-white">
            Modifier le projet
          </h1>
          <p className="text-muted dark:text-stone-400">
            Importe un nouveau package.json pour remplacer la liste des dépendances et relancer
            l’analyse. Laisse le champ vide pour seulement renommer le projet.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          aria-busy={processing}
          className="flex flex-col gap-5 rounded-2xl border border-line bg-white p-4 sm:p-6 dark:border-white/10 dark:bg-white/3"
        >
          <Input
            id="name"
            type="text"
            labelPlaceholder="Nom du projet"
            autoComplete="off"
            value={data.name}
            onChange={(e) => {
              setData('name', e.target.value.slice(0, LIMITS.name))
              clearErrors('name')
            }}
            error={errors.name}
            required
          />

          <PackageJsonField
            value={data.content}
            onChange={(value) => {
              setData('content', value)
              clearErrors('content')
            }}
            onError={(message) => setError('content', message)}
            error={errors.content}
            required={false}
            disabled={processing}
          />

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
            {processing && data.content.trim() && (
              <p role="status" className="text-sm text-muted sm:mr-auto dark:text-stone-400">
                On interroge npm et OSV.dev pour chaque dépendance, cela prend quelques secondes.
              </p>
            )}
            <Button variant="secondary" route="projects.show" routeParams={{ uuid: project.uuid }}>
              Annuler
            </Button>
            <Button type="submit" disabled={processing || !data.name.trim()}>
              {processing
                ? 'Enregistrement…'
                : data.content.trim()
                  ? 'Remplacer et analyser'
                  : 'Enregistrer'}
            </Button>
          </div>
        </form>
      </div>
    </>
  )
}

ProjectEdit.layout = [AppLayout]
