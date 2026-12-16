import { useEffect, type FormEvent } from 'react'
import { Head, useForm } from '@inertiajs/react'
import AppLayout from '~/layouts/app'
import Button from '~/ui/components/button'
import Input from '~/ui/components/input'
import PackageJsonField, { PENDING_PACKAGE_JSON_KEY } from '~/ui/components/package_json_field'
import useTranslation from '~/hooks/use_translation'

const LIMITS = { name: 100 }

export default function ProjectCreate() {
  const { t } = useTranslation()
  const { data, setData, post, processing, errors, setError, clearErrors } = useForm({
    name: '',
    content: '',
  })

  useEffect(() => {
    try {
      const pending = sessionStorage.getItem(PENDING_PACKAGE_JSON_KEY)
      if (!pending) return
      sessionStorage.removeItem(PENDING_PACKAGE_JSON_KEY)
      setData('content', pending)
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    post('/projects/create', { preserveScroll: 'errors' })
  }

  return (
    <>
      <Head title={t('common.new_project')} />

      <div className="flex max-w-3xl flex-col gap-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-extrabold tracking-tight text-ink dark:text-white">
            {t('common.new_project')}
          </h1>
          <p className="text-muted dark:text-stone-400">{t('projects.create.intro')}</p>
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
            labelPlaceholder={t('projects.create.name_label')}
            placeholder={t('projects.create.name_placeholder')}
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
            disabled={processing}
          />

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
            {processing && (
              <p role="status" className="text-sm text-muted sm:mr-auto dark:text-stone-400">
                {t('projects.create.scanning')}
              </p>
            )}
            <Button route="projects.index" variant="secondary">
              {t('common.cancel')}
            </Button>
            <Button
              type="submit"
              disabled={processing || !data.name.trim() || !data.content.trim()}
            >
              {processing ? t('analyze.submitting') : t('projects.create.submit')}
            </Button>
          </div>
        </form>
      </div>
    </>
  )
}

ProjectCreate.layout = [AppLayout]
