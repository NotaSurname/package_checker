import { useState, type FormEvent } from 'react'
import { Head, useForm, usePage } from '@inertiajs/react'
import AppLayout from '~/layouts/app'
import Button from '~/ui/components/button'
import Input from '~/ui/components/input'
import DeleteModal from '~/ui/components/delete_modal'
import useTranslation from '~/hooks/use_translation'

const PASSWORD_FIELDS = [
  {
    name: 'currentPassword',
    label: 'account.current_password',
    autoComplete: 'current-password',
    hint: null,
  },
  {
    name: 'password',
    label: 'account.new_password',
    autoComplete: 'new-password',
    hint: 'account.new_password_hint',
  },
  {
    name: 'passwordConfirmation',
    label: 'account.confirm_new_password',
    autoComplete: 'new-password',
    hint: null,
  },
] as const

const CARD_STYLES =
  'flex flex-col gap-5 rounded-2xl border border-line bg-white p-4 sm:p-6 dark:border-white/10 dark:bg-white/3'

export default function AccountShow() {
  const { props } = usePage()
  const { t, rich } = useTranslation()
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)

  const profileForm = useForm({ fullName: props.user?.fullName ?? '' })
  const passwordForm = useForm({ currentPassword: '', password: '', passwordConfirmation: '' })
  const deleteForm = useForm({ password: '' })

  const handleProfileSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    profileForm.post('/account/profile', {
      preserveScroll: true,
      onSuccess: () => profileForm.setDefaults(),
    })
  }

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
      <Head title={t('account.title')} />

      <div className="flex max-w-2xl flex-col gap-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-extrabold tracking-tight text-ink dark:text-white">
            {t('account.title')}
          </h1>
          <p className="text-muted dark:text-stone-400">
            {rich('account.connected_as', {
              email: props.user?.email ?? '',
              strong: (chunks) => <span className="text-ink dark:text-stone-200">{chunks}</span>,
            })}
          </p>
        </div>

        <form onSubmit={handleProfileSubmit} noValidate className={CARD_STYLES}>
          <h2 className="text-lg font-bold tracking-tight text-ink dark:text-white">
            {t('account.profile_title')}
          </h2>

          <Input
            id="fullName"
            type="text"
            labelPlaceholder={t('account.full_name')}
            placeholder={t('account.full_name_placeholder')}
            autoComplete="name"
            value={profileForm.data.fullName}
            onChange={(e) => {
              profileForm.setData('fullName', e.target.value)
              profileForm.clearErrors('fullName')
            }}
            error={profileForm.errors.fullName}
            hint={t('account.full_name_hint')}
          />

          <div className="flex justify-end">
            <Button type="submit" disabled={profileForm.processing || !profileForm.isDirty}>
              {profileForm.processing ? t('common.saving') : t('account.profile_submit')}
            </Button>
          </div>
        </form>

        <form onSubmit={handlePasswordSubmit} noValidate className={CARD_STYLES}>
          <h2 className="text-lg font-bold tracking-tight text-ink dark:text-white">
            {t('account.change_password')}
          </h2>

          {PASSWORD_FIELDS.map(({ name, label, autoComplete, hint }) => (
            <Input
              key={name}
              id={name}
              type="password"
              labelPlaceholder={t(label)}
              autoComplete={autoComplete}
              value={passwordForm.data[name]}
              onChange={(e) => {
                passwordForm.setData(name, e.target.value)
                passwordForm.clearErrors(name)
              }}
              error={passwordForm.errors[name]}
              hint={hint ? t(hint) : undefined}
              required
            />
          ))}

          <div className="flex justify-end">
            <Button type="submit" disabled={passwordForm.processing}>
              {passwordForm.processing ? t('common.saving') : t('account.submit')}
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
              {t('account.delete_title')}
            </h2>
            <p className="text-muted dark:text-stone-400">{t('account.delete_text')}</p>
          </div>
          <div>
            <Button variant="danger" onClick={() => setIsDeleteOpen(true)}>
              {t('account.delete_title')}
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
          labelPlaceholder={t('account.delete_password')}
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
