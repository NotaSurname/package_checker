import './css/app.css'
import { client } from './client'
import { toast, Toaster } from 'sonner'
import { createRoot } from 'react-dom/client'
import { CircleAlert, CircleCheck } from 'lucide-react'
import { TuyauProvider } from '@adonisjs/inertia/react'
import { resolvePageComponent } from '@adonisjs/inertia/helpers'
import { createInertiaApp, router, type ResolvedComponent } from '@inertiajs/react'

const appName = import.meta.env.VITE_APP_NAME || 'package_checker'

const HTTP_ERROR_MESSAGES: Record<number, string> = {
  403: "Tu n'as pas accès à cette ressource.",
  419: 'Ta session a expiré. Recharge la page puis réessaie.',
  429: 'Trop de requêtes. Patiente un instant avant de réessayer.',
}

/**
 * Erreurs qui ne sont pas des réponses Inertia (CSRF expiré, rate limit, 500...).
 * En dev, on laisse Inertia afficher la page d'erreur détaillée d'Adonis, sauf pour
 * les codes qui ont un message dédié.
 */
router.on('httpException', (event) => {
  const { status } = event.detail.response
  const message = HTTP_ERROR_MESSAGES[status]

  if (!message && import.meta.env.DEV) return

  event.preventDefault()
  toast.error(message ?? 'Une erreur est survenue. Réessaie dans quelques instants.')
})

router.on('networkError', (event) => {
  event.preventDefault()
  toast.error('Impossible de joindre le serveur. Vérifie ta connexion.')
})

const TOAST_STYLES =
  'flex w-full items-center gap-3 rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm text-neutral-900 shadow-lg dark:border-white/10 dark:bg-neutral-900 dark:text-stone-100'

createInertiaApp({
  title: (title) => (title ? `${title} - ${appName}` : appName),
  resolve: async (name) => {
    const page = await resolvePageComponent(
      `./pages/${name}.tsx`,
      import.meta.glob<{ default: ResolvedComponent }>('./pages/**/*.tsx')
    )
    return page.default
  },
  setup({ el, App, props }) {
    createRoot(el).render(
      <TuyauProvider client={client}>
        <App {...props} />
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
    color: '#10b981',
  },
})
