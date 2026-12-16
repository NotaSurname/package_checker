import { type FormEvent } from 'react'
import { Link } from '@adonisjs/inertia/react'
import { Head, useForm, usePage } from '@inertiajs/react'
import AuthLayout from '~/layouts/auth'
import Input from '~/ui/components/input'
import Button from '~/ui/components/button'
import FormAlert from '~/ui/components/form_alert'
import useTranslation from '~/hooks/use_translation'

const FIELDS = [
  {
    name: 'fullName',
    label: 'signup.full_name',
    type: 'text',
    placeholder: 'signup.full_name_placeholder',
    autoComplete: 'name',
    required: false,
  },
  {
    name: 'email',
    label: 'signup.email',
    type: 'email',
    placeholder: 'signup.email_placeholder',
    autoComplete: 'email',
    required: true,
  },
  {
    name: 'password',
    label: 'signup.password',
    type: 'password',
    placeholder: 'signup.password_placeholder',
    autoComplete: 'new-password',
    required: true,
  },
  {
    name: 'passwordConfirmation',
    label: 'signup.password_confirmation',
    type: 'password',
    placeholder: null,
    autoComplete: 'new-password',
    required: true,
  },
] as const

export default function Signup() {
  const { flash } = usePage()
  const { t } = useTranslation()

  const { data, setData, post, processing, errors, clearErrors, reset } = useForm({
    fullName: '',
    email: '',
    password: '',
    passwordConfirmation: '',
  })

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    post('/signup', { onError: () => reset('password', 'passwordConfirmation') })
  }

  return (
    <>
      <Head title={t('signup.title')} />

      <div className="mb-8 flex flex-col gap-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-ink dark:text-white">
          {t('signup.title')}
        </h1>
        <p className="text-muted dark:text-stone-400">{t('signup.subtitle')}</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <FormAlert message={flash.error} />

        {FIELDS.map(({ name, label, type, placeholder, autoComplete, required }) => (
          <Input
            key={name}
            id={name}
            type={type}
            labelPlaceholder={t(label)}
            placeholder={placeholder ? t(placeholder) : '••••••••'}
            autoComplete={autoComplete}
            value={data[name]}
            onChange={(e) => {
              setData(name, e.target.value)
              clearErrors(name)
            }}
            error={errors[name]}
            required={required}
          />
        ))}

        <Button type="submit" fullWidth disabled={processing} className="mt-2">
          {processing ? t('signup.submitting') : t('signup.submit')}
        </Button>
      </form>

      <p className="mt-8 text-sm text-muted dark:text-stone-400">
        {t('signup.has_account')}{' '}
        <Link
          route="login"
          className="rounded font-semibold text-ink underline underline-offset-4 dark:text-white"
        >
          {t('common.login')}
        </Link>
      </p>
    </>
  )
}

Signup.layout = [AuthLayout]
