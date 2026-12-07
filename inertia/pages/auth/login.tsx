import { type FormEvent } from 'react'
import { Link } from '@adonisjs/inertia/react'
import { Head, useForm, usePage } from '@inertiajs/react'
import AuthLayout from '~/layouts/auth'
import Input from '~/ui/components/input'
import Button from '~/ui/components/button'
import FormAlert from '~/ui/components/form_alert'

export default function Login() {
  const { flash } = usePage()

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
      <Head title="Connexion" />

      <div className="mb-6 text-center">
        <h1 className="text-2xl font-semibold text-neutral-900 sm:text-3xl dark:text-white">
          Connexion
        </h1>
        <p className="mt-2 text-sm text-neutral-500 dark:text-stone-400">
          Retrouve le suivi de tes projets.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <FormAlert message={flash.error} />

        <Input
          id="email"
          type="email"
          labelPlaceholder="Email"
          placeholder="toi@exemple.com"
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
          labelPlaceholder="Mot de passe"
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
          {processing ? 'Connexion...' : 'Se connecter'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-neutral-500 dark:text-stone-400">
        Pas encore de compte ?{' '}
        <Link
          route="signup"
          className="font-medium text-neutral-900 underline underline-offset-4 dark:text-white"
        >
          Créer un compte
        </Link>
      </p>
    </>
  )
}

Login.layout = [AuthLayout]
