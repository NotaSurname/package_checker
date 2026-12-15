import { useState, type FormEvent } from 'react'
import { Head, useForm, usePage } from '@inertiajs/react'
import AppLayout from '~/layouts/app'
import Button from '~/ui/components/button'
import Input from '~/ui/components/input'
import DeleteModal from '~/ui/components/delete_modal'

const PASSWORD_FIELDS = [
  {
    name: 'currentPassword',
    label: 'Mot de passe actuel',
    autoComplete: 'current-password',
    hint: undefined,
  },
  {
    name: 'password',
    label: 'Nouveau mot de passe',
    autoComplete: 'new-password',
    hint: '8 caractères minimum.',
  },
  {
    name: 'passwordConfirmation',
    label: 'Confirme le nouveau mot de passe',
    autoComplete: 'new-password',
    hint: undefined,
  },
] as const

const CARD_STYLES =
  'flex flex-col gap-5 rounded-2xl border border-line bg-white p-4 sm:p-6 dark:border-white/10 dark:bg-white/3'

export default function AccountShow() {
  const { props } = usePage()
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)

  const passwordForm = useForm({ currentPassword: '', password: '', passwordConfirmation: '' })
  const deleteForm = useForm({ password: '' })

  const handlePasswordSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    passwordForm.post('/account/password', {
      preserveScroll: true,
      onFinish: () => passwordForm.reset(),
    })
  }

  const closeDeleteModal = () => {
    setIsDeleteOpen(false)
    deleteForm.reset()
    deleteForm.clearErrors()
  }

  return (
    <>
      <Head title="Mon compte" />

      <div className="flex max-w-2xl flex-col gap-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-extrabold tracking-tight text-ink dark:text-white">
            Mon compte
          </h1>
          <p className="text-muted dark:text-stone-400">
            Connecté avec <span className="text-ink dark:text-stone-200">{props.user?.email}</span>
          </p>
        </div>

        <form onSubmit={handlePasswordSubmit} noValidate className={CARD_STYLES}>
          <h2 className="text-lg font-bold tracking-tight text-ink dark:text-white">
            Changer de mot de passe
          </h2>

          {PASSWORD_FIELDS.map(({ name, label, autoComplete, hint }) => (
            <Input
              key={name}
              id={name}
              type="password"
              labelPlaceholder={label}
              autoComplete={autoComplete}
              value={passwordForm.data[name]}
              onChange={(e) => {
                passwordForm.setData(name, e.target.value)
                passwordForm.clearErrors(name)
              }}
              error={passwordForm.errors[name]}
              hint={hint}
              required
            />
          ))}

          <div className="flex justify-end">
            <Button type="submit" disabled={passwordForm.processing}>
              {passwordForm.processing ? 'Enregistrement…' : 'Changer le mot de passe'}
            </Button>
          </div>
        </form>

        <section
          aria-labelledby="delete-account-title"
          className={`${CARD_STYLES} border-red-600/30 dark:border-red-500/30`}
        >
          <div className="flex flex-col gap-1">
            <h2
              id="delete-account-title"
              className="text-lg font-bold tracking-tight text-ink dark:text-white"
            >
              Supprimer mon compte
            </h2>
            <p className="text-muted dark:text-stone-400">
              Ton compte, tous tes projets et leur historique sont supprimés définitivement.
            </p>
          </div>
          <div>
            <Button variant="danger" onClick={() => setIsDeleteOpen(true)}>
              Supprimer mon compte
            </Button>
          </div>
        </section>
      </div>

      <DeleteModal
        type="account"
        isOpen={isDeleteOpen}
        onClose={closeDeleteModal}
        onConfirm={() => deleteForm.delete('/account/delete', { preserveScroll: true })}
        isDeleting={deleteForm.processing}
      >
        <Input
          id="delete-password"
          type="password"
          labelPlaceholder="Confirme avec ton mot de passe"
          autoComplete="current-password"
          value={deleteForm.data.password}
          onChange={(e) => {
            deleteForm.setData('password', e.target.value)
            deleteForm.clearErrors('password')
          }}
          error={deleteForm.errors.password}
          required
        />
      </DeleteModal>
    </>
  )
}

AccountShow.layout = [AppLayout]
