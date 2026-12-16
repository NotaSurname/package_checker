import { useEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import useTranslation from '~/hooks/use_translation'

type Props = {
  isOpen: boolean
  onClose: () => void
  title: string
  icon?: LucideIcon
  children: ReactNode
  footer?: ReactNode
  position?: 'center' | 'side'
}

const POSITION_STYLES = {
  center: 'm-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl',
  side: 'ml-auto mr-0 my-0 h-dvh max-h-dvh w-full max-w-xl sm:rounded-l-2xl',
}

/**
 * Basée sur <dialog> : le navigateur gère le piège du focus, la touche Échap
 * et le retour du focus à la fermeture.
 */
export default function Modal({
  isOpen,
  onClose,
  title,
  icon: Icon,
  children,
  footer,
  position = 'center',
}: Props) {
  const { t } = useTranslation()
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (isOpen && !dialog.open) dialog.showModal()
    if (!isOpen && dialog.open) dialog.close()
  }, [isOpen])

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => e.target === dialogRef.current && onClose()}
      aria-labelledby="modal-title"
      className={`flex-col border border-line bg-white p-0 text-ink shadow-2xl backdrop:bg-ink/40 open:flex dark:border-white/10 dark:bg-neutral-900 dark:text-stone-200 dark:backdrop:bg-black/60 ${POSITION_STYLES[position]}`}
    >
      <header className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 dark:border-white/10">
        <h2
          id="modal-title"
          className="flex min-w-0 items-center gap-2 text-lg font-bold tracking-tight"
        >
          {Icon && <Icon aria-hidden className="size-5 shrink-0" />}
          <span className="min-w-0 break-words">{title}</span>
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={t('common.close')}
          className="-mr-2 flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-ink/5 hover:text-ink dark:text-stone-400 dark:hover:bg-white/10 dark:hover:text-white"
        >
          <X className="size-5" />
        </button>
      </header>

      <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>

      {footer && (
        <footer className="flex flex-col-reverse gap-3 border-t border-line px-5 py-4 sm:flex-row sm:justify-end dark:border-white/10">
          {footer}
        </footer>
      )}
    </dialog>
  )
}
