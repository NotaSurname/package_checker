import { useRef, type ChangeEvent, type FormEvent } from 'react'
import { Head, useForm, usePage } from '@inertiajs/react'
import { FileJson, ScanSearch, Upload } from 'lucide-react'
import DemoLayout from '~/layouts/demo'
import type { AnalysisData, InertiaProps } from '~/types'
import Button from '~/ui/components/button'
import Textarea from '~/ui/components/textarea'
import AnalysisResults from '~/ui/components/section/analyze/analysis_results'
import ResultsSkeleton from '~/ui/components/section/analyze/results_skeleton'

type Props = InertiaProps<{ result: AnalysisData | null }>

const LIMITS = { contentBytes: 100_000 }

const PLACEHOLDER = `{
  "dependencies": {
    "react": "^19.0.0"
  },
  "devDependencies": {
    "typescript": "^5.6.0"
  }
}`

export default function Analyze({ result }: Props) {
  const { props } = usePage()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const { data, setData, post, processing, errors, setError, clearErrors } = useForm({
    content: '',
  })

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    if (file.size > LIMITS.contentBytes) {
      setError('content', 'Le package.json ne doit pas dépasser 100 Ko.')
      return
    }

    setData('content', await file.text())
    clearErrors('content')
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    post('/analyze', { preserveScroll: 'errors' })
  }

  return (
    <>
      <Head title="Analyser un package.json" />

      <div className="flex flex-col gap-8">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900 sm:text-3xl dark:text-white">
            Analyser un package.json
          </h1>
          <p className="mt-2 text-sm text-neutral-500 sm:text-base dark:text-stone-400">
            Colle ton package.json ou importe le fichier. Rien n’est sauvegardé, aucun compte n’est
            nécessaire.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-col gap-4 rounded-2xl border border-neutral-200 bg-white p-4 sm:p-6 dark:border-white/10 dark:bg-white/5"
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
            required
            rows={result ? 6 : 12}
            className="font-mono text-sm"
          />

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
            aria-hidden
            tabIndex={-1}
          />

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button
              variant="secondary"
              onClick={() => fileInputRef.current?.click()}
              disabled={processing}
            >
              <Upload />
              Importer un fichier
            </Button>
            <Button type="submit" disabled={processing || !data.content.trim()}>
              <ScanSearch />
              {processing ? 'Analyse…' : 'Analyser'}
            </Button>
          </div>
        </form>

        {processing ? (
          <ResultsSkeleton />
        ) : result ? (
          <>
            <AnalysisResults result={result} />

            {!props.user && (
              <div className="flex flex-col items-start gap-4 rounded-2xl border border-neutral-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6 dark:border-white/10 dark:bg-white/5">
                <p className="text-neutral-700 dark:text-stone-200">
                  Crée un compte pour suivre ce projet et être alerté des nouvelles failles.
                </p>
                <Button route="signup">Créer un compte</Button>
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-neutral-300 p-10 text-center dark:border-white/10">
            <FileJson className="size-8 text-neutral-400 dark:text-stone-500" />
            <p className="font-medium text-neutral-900 dark:text-white">
              Aucune analyse pour l’instant
            </p>
            <p className="text-sm text-neutral-500 dark:text-stone-400">
              Le score de santé et la liste de tes dépendances s’afficheront ici.
            </p>
          </div>
        )}
      </div>
    </>
  )
}

Analyze.layout = [DemoLayout]
