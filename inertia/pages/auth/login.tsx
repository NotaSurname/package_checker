import { type FormEvent } from 'react'
import { Link } from '@adonisjs/inertia/react'
import { Head, useForm, usePage } from '@inertiajs/react'
import AuthLayout from '~/layouts/auth'
import Input from '~/ui/components/input'
import Button from '~/ui/components/button'
import FormAlert from '~/ui/components/form_alert'
import useTranslation from '~/hooks/use_translation'

export default function Login() {
  const { flash } = usePage()
  const { t } = useTranslation()

  const { data, setData, post, processing, errors, clearErrors } = useForm({
    email: '',
    password: '',
  })

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    post('/login', { onFinish: () => setData('password', '') })
  }

  return (
    <>
      <Head title={t('login.title')} />

      <div className="mb-8 flex flex-col gap-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-ink dark:text-white">
          {t('login.title')}
        </h1>
        <p className="text-muted dark:text-stone-400">{t('login.subtitle')}</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <FormAlert message={flash.error} />

        <Input
          id="email"
          type="email"
          labelPlaceholder={t('login.email')}
          placeholder={t('login.email_placeholder')}
          autoComplete="email"
          value={data.email}
          onChange={(e) => {
            setData('email', e.target.value)
            clearErrors('email')
          }}
          error={errors.email}
        />

        <Input
          id="password"
          type="password"
          labelPlaceholder={t('login.password')}
          placeholder="••••••••"
          autoComplete="current-password"
          value={data.password}
          onChange={(e) => {
            setData('password', e.target.value)
            clearErrors('password')
          }}
          error={errors.password}
        />

        <Button type="submit" fullWidth disabled={processing} className="mt-2">
          {processing ? t('login.submitting') : t('common.login')}
        </Button>
      </form>

      <p className="mt-8 text-sm text-muted dark:text-stone-400">
        {t('login.no_account')}{' '}
        <Link
          route="signup"
          className="rounded font-semibold text-ink underline underline-offset-4 dark:text-white"
        >
          {t('common.signup')}
        </Link>
      </p>
    </>
  )
}

Login.layout = [AuthLayout]
