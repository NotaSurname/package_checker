import { useEffect } from 'react'
import { toast } from 'sonner'
import { router, usePage } from '@inertiajs/react'

/**
 * Affiche les messages flash (`success` / `error`) envoyés par le serveur en toasts.
 * Le <Toaster /> est monté une seule fois dans `inertia/app.tsx`.
 */
export default function FlashToasts() {
  const { flash } = usePage()

  useEffect(() => {
    return router.on('start', () => toast.dismiss('flash'))
  }, [])

  useEffect(() => {
    if (flash.error) toast.error(flash.error, { id: 'flash' })
    if (flash.success) toast.success(flash.success, { id: 'flash' })
  }, [flash])

  return null
}
