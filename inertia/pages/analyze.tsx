import { type FormEvent } from 'react'
import { Head, router, useForm, usePage } from '@inertiajs/react'
import DemoLayout from '~/layouts/demo'
import type { AnalysisData, InertiaProps } from '~/types'
import useTranslation from '~/hooks/use_translation'
import Button from '~/ui/components/button'
import PackageJsonField, { PENDING_PACKAGE_JSON_KEY } from '~/ui/components/package_json_field'
import AnalysisResults from '~/ui/components/section/analyze/analysis_results'
import ResultsSkeleton from '~/ui/components/section/analyze/results_skeleton'

type Props = InertiaProps<{ result: AnalysisData | null }>

/**
 * Exemple choisi pour montrer chaque statut : une faille, un package déprécié,
 * une majeure en retard et des dépendances à jour.
 */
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
  const { t } = useTranslation()
  const { data, setData, post, processing, errors, setError, clearErrors } = useForm({
    content: '',
  })

  const saveAsProject = () => {
    try {
      sessionStorage.setItem(PENDING_PACKAGE_JSON_KEY, data.content)
    } catch {}
    router.visit('/projects/create')
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    post('/analyze', { preserveScroll: 'errors' })
  }

  return (
    <>
      <Head title={t('analyze.title')} />

      <div className="flex flex-col gap-10">
        <div className="flex max-w-2xl flex-col gap-2">
          <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl dark:text-white">
            {t('analyze.title')}
          </h1>
          <p className="text-muted dark:text-stone-400">{t('analyze.intro')}</p>
        </div>

        {props.user && (
          <div
            role="status"
            className="flex flex-col items-start gap-3 rounded-xl border border-line bg-white p-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/10 dark:bg-white/5"
          >
            <p className="text-sm text-ink dark:text-stone-200">{t('analyze.logged_in_note')}</p>
            <Button route="projects.create" variant="secondary" size="sm">
              {t('common.new_project')}
            </Button>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          noValidate
          aria-busy={processing}
          className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-4 sm:p-6 dark:border-white/10 dark:bg-white/3"
        >
          <PackageJsonField
            value={data.content}
            onChange={(value) => {
              setData('content', value)
              clearErrors('content')
            }}
            onError={(message) => setError('content', message)}
            error={errors.content}
            rows={result ? 6 : 12}
            disabled={processing}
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
              {t('analyze.use_sample')}
            </Button>

            <Button type="submit" disabled={processing || !data.content.trim()}>
              {processing ? t('analyze.submitting') : t('analyze.submit')}
            </Button>
          </div>
        </form>

        {processing ? (
          <ResultsSkeleton />
        ) : result ? (
          <>
            <AnalysisResults result={result} />

            <div className="flex flex-col items-start gap-4 rounded-2xl bg-ink p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8 dark:bg-stone-100 dark:text-neutral-950">
              <div className="flex flex-col gap-1">
                <p className="text-lg font-bold">{t('analyze.cta_title')}</p>
                <p className="text-white/75 dark:text-neutral-950/75">
                  {props.user ? t('analyze.cta_text_user') : t('analyze.cta_text')}
                </p>
              </div>
              {props.user ? (
                <Button variant="inverse" onClick={saveAsProject} disabled={!data.content.trim()}>
                  {t('analyze.save_as_project')}
                </Button>
              ) : (
                <Button route="signup" variant="inverse">
                  {t('common.signup')}
                </Button>
              )}
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-line p-10 text-center dark:border-white/15">
            <p className="font-semibold text-ink dark:text-white">{t('analyze.empty_title')}</p>
            <p className="max-w-sm text-sm text-muted dark:text-stone-400">
              {t('analyze.empty_text')}
            </p>
          </div>
        )}
      </div>
    </>
  )
}

Analyze.layout = [DemoLayout]
