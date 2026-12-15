import { useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from 'react'
import { Head, useForm, usePage } from '@inertiajs/react'
import { FileJson, Upload } from 'lucide-react'
import DemoLayout from '~/layouts/demo'
import type { AnalysisData, InertiaProps } from '~/types'
import Button from '~/ui/components/button'
import Textarea from '~/ui/components/textarea'
import AnalysisResults from '~/ui/components/section/analyze/analysis_results'
import ResultsSkeleton from '~/ui/components/section/analyze/results_skeleton'

type Props = InertiaProps<{ result: AnalysisData | null }>

/**
 * Exemple choisi pour montrer chaque statut : une faille, un package déprécié,
 * une majeure en retard et des dépendances à jour.
 */
const LIMITS = { contentBytes: 100_000 }

const PLACEHOLDER = `{
  "dependencies": {
    "react": "^19.0.0"
  }
}`

const SAMPLE = `{
  "dependencies": {
    "axios": "^0.21.1",
    "express": "^4.17.1",
    "request": "^2.88.2",
    "react-router-dom": "^5.3.4",
    "zod": "^3.24.1"
  },
  "devDependencies": {
    "typescript": "^5.6.0",
    "eslint": "^8.57.0"
  }
}`

export default function Analyze({ result }: Props) {
  const { props } = usePage()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)

  const { data, setData, post, processing, errors, setError, clearErrors } = useForm({
    content: '',
  })

  const loadFile = async (file: File | undefined) => {
    if (!file) return

    if (file.size > LIMITS.contentBytes) {
      setError('content', 'Ce fichier dépasse 100 Ko. Vérifie qu’il s’agit bien d’un package.json.')
      return
    }

    setData('content', await file.text())
    clearErrors('content')
  }

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    loadFile(file)
  }

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
    loadFile(e.dataTransfer.files[0])
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    post('/analyze', { preserveScroll: 'errors' })
  }

  return (
    <>
      <Head title="Analyser un package.json" />

      <div className="flex flex-col gap-10">
        <div className="flex max-w-2xl flex-col gap-2">
          <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl dark:text-white">
            Analyser un package.json
          </h1>
          <p className="text-muted dark:text-stone-400">
            Colle le contenu de ton package.json ou dépose le fichier. Rien n’est enregistré et
            aucun compte n’est nécessaire.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          aria-busy={processing}
          className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-4 sm:p-6 dark:border-white/10 dark:bg-white/3"
        >
          <div
            onDragOver={(e) => {
              e.preventDefault()
              setIsDragging(true)
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`relative rounded-xl transition-colors ${isDragging ? 'bg-paper ring-2 ring-ink ring-offset-4 ring-offset-white dark:bg-white/5 dark:ring-stone-200 dark:ring-offset-neutral-950' : ''}`}
          >
            <Textarea
              id="content"
              labelPlaceholder="Contenu du package.json"
              placeholder={PLACEHOLDER}
              value={data.content}
              onChange={(e) => {
                setData('content', e.target.value)
                clearErrors('content')
              }}
              error={errors.content}
              hint="Tu peux aussi déposer le fichier ici. 100 Ko et 200 dépendances au maximum."
              required
              rows={result ? 6 : 12}
              className="font-mono text-sm leading-6"
            />
            {isDragging && (
              <p
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-1/2 flex -translate-y-1/2 items-center justify-center gap-2 font-semibold text-ink dark:text-white"
              >
                <FileJson className="size-5" />
                Dépose ton package.json
              </p>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
            aria-hidden
            tabIndex={-1}
          />

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Button
              variant="ghost"
              onClick={() => {
                setData('content', SAMPLE)
                clearErrors('content')
              }}
              disabled={processing}
            >
              Utiliser un exemple
            </Button>

            <div className="flex flex-col-reverse gap-3 sm:flex-row">
              <Button
                variant="secondary"
                onClick={() => fileInputRef.current?.click()}
                disabled={processing}
              >
                <Upload />
                Importer un fichier
              </Button>
              <Button type="submit" disabled={processing || !data.content.trim()}>
                {processing ? 'Analyse en cours…' : 'Analyser'}
              </Button>
            </div>
          </div>
        </form>

        {processing ? (
          <ResultsSkeleton />
        ) : result ? (
          <>
            <AnalysisResults result={result} />

            {!props.user && (
              <div className="flex flex-col items-start gap-4 rounded-2xl bg-ink p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8 dark:bg-stone-100 dark:text-neutral-950">
                <div className="flex flex-col gap-1">
                  <p className="text-lg font-bold">Suis ce projet dans le temps</p>
                  <p className="text-white/75 dark:text-neutral-950/75">
                    Crée un compte pour enregistrer ce projet et être alerté des nouvelles failles.
                  </p>
                </div>
                <Button route="signup" variant="inverse">
                  Créer un compte
                </Button>
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-line p-10 text-center dark:border-white/15">
            <p className="font-semibold text-ink dark:text-white">Aucune analyse pour l’instant</p>
            <p className="max-w-sm text-sm text-muted dark:text-stone-400">
              Lance une analyse pour voir le score de santé et la liste de tes dépendances, triée
              par urgence.
            </p>
          </div>
        )}
      </div>
    </>
  )
}

Analyze.layout = [DemoLayout]
