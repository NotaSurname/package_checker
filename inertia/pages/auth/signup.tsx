import { type FormEvent } from 'react'
import { Link } from '@adonisjs/inertia/react'
import { Head, useForm, usePage } from '@inertiajs/react'
import AuthLayout from '~/layouts/auth'
import Input from '~/ui/components/input'
import Button from '~/ui/components/button'
import FormAlert from '~/ui/components/form_alert'

const FIELDS = [
  {
    name: 'fullName',
    label: 'Nom (facultatif)',
    type: 'text',
    placeholder: 'Ada Lovelace',
    autoComplete: 'name',
    required: false,
  },
  {
    name: 'email',
    label: 'Email',
    type: 'email',
    placeholder: 'toi@exemple.com',
    autoComplete: 'email',
    required: true,
  },
  {
    name: 'password',
    label: 'Mot de passe',
    type: 'password',
    placeholder: '8 caractères minimum',
    autoComplete: 'new-password',
    required: true,
  },
  {
    name: 'passwordConfirmation',
    label: 'Confirme le mot de passe',
    type: 'password',
    placeholder: '••••••••',
    autoComplete: 'new-password',
    required: true,
  },
] as const

export default function Signup() {
  const { flash } = usePage()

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
      <Head title="Créer un compte" />

      <div className="mb-8 flex flex-col gap-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-ink dark:text-white">
          Créer un compte
        </h1>
        <p className="text-muted dark:text-stone-400">
          Suis tes projets et sois alerté des nouvelles failles.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <FormAlert message={flash.error} />

        {FIELDS.map(({ name, label, type, placeholder, autoComplete, required }) => (
          <Input
            key={name}
            id={name}
            type={type}
            labelPlaceholder={label}
            placeholder={placeholder}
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
          {processing ? 'Création…' : 'Créer mon compte'}
        </Button>
      </form>

      <p className="mt-8 text-sm text-muted dark:text-stone-400">
        Déjà un compte ?{' '}
        <Link
          route="login"
          className="rounded font-semibold text-ink underline underline-offset-4 dark:text-white"
        >
          Se connecter
        </Link>
      </p>
    </>
  )
}

Signup.layout = [AuthLayout]
