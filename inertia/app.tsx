import './css/app.css'
import { client } from './client'
import { toast, Toaster } from 'sonner'
import { createRoot } from 'react-dom/client'
import { CircleAlert, CircleCheck } from 'lucide-react'
import { TuyauProvider } from '@adonisjs/inertia/react'
import { resolvePageComponent } from '@adonisjs/inertia/helpers'
import { createInertiaApp, router, type ResolvedComponent } from '@inertiajs/react'
import { LocaleProvider, loadMessages, translate } from '~/hooks/use_translation'

const appName = import.meta.env.VITE_APP_NAME || 'package_checker'

const HTTP_ERROR_KEYS: Record<number, string> = {
  403: 'errors.http_403',
  419: 'errors.http_419',
  429: 'errors.http_429',
}

/**
 * Erreurs qui ne sont pas des réponses Inertia (CSRF expiré, rate limit, 500...).
 * En dev, on laisse Inertia afficher la page d'erreur détaillée d'Adonis, sauf pour
 * les codes qui ont un message dédié.
 */
router.on('httpException', (event) => {
  const { status } = event.detail.response
  const key = HTTP_ERROR_KEYS[status]

  if (!key && import.meta.env.DEV) return

  event.preventDefault()
  toast.error(translate(key ?? 'errors.generic'))
})

router.on('networkError', (event) => {
  event.preventDefault()
  toast.error(translate('errors.network'))
})

const TOAST_STYLES =
  'flex w-full items-center gap-3 rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink shadow-lg dark:border-white/10 dark:bg-neutral-900 dark:text-stone-100'

createInertiaApp({
  title: (title) => (title ? `${title} - ${appName}` : appName),
  resolve: async (name) => {
    const page = await resolvePageComponent(
      `./pages/${name}.tsx`,
      import.meta.glob<{ default: ResolvedComponent }>('./pages/**/*.tsx')
    )
    return page.default
  },
  async setup({ el, App, props }) {
    const { locale } = props.initialPage.props
    const messages = await loadMessages(locale)

    createRoot(el).render(
      <TuyauProvider client={client}>
        <LocaleProvider initialLocale={locale} initialMessages={messages}>
          <App {...props} />
        </LocaleProvider>
        <Toaster
          position="top-center"
          toastOptions={{
            unstyled: true,
            classNames: {
              toast: TOAST_STYLES,
              success: '[&_[data-icon]]:text-emerald-500',
              error: '[&_[data-icon]]:text-red-500',
            },
          }}
          icons={{
            success: <CircleCheck size={18} />,
            error: <CircleAlert size={18} />,
          }}
        />
      </TuyauProvider>
    )
  },
  progress: {
    color: '#5a6273',
  },
})
