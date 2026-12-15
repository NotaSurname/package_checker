import type { ReactNode } from 'react'
import { Trash2 } from 'lucide-react'
import Modal from '~/ui/components/modal'
import Button from '~/ui/components/button'

type DeleteType = 'project' | 'account'

type Props = {
  type: DeleteType
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  isDeleting: boolean
  name?: string
  children?: ReactNode
}

const DELETE_TYPES: Record<
  DeleteType,
  { title: (name?: string) => string; description: string; confirm: string }
> = {
  project: {
    title: (name) => `Supprimer le projet « ${name} » ?`,
    description:
      'Ses dépendances et son historique d’événements seront supprimés. Cette action est définitive.',
    confirm: 'Supprimer le projet',
  },
  account: {
    title: () => 'Supprimer ton compte ?',
    description:
      'Ton compte, tous tes projets et leur historique seront supprimés définitivement. Cette action est irréversible.',
    confirm: 'Supprimer mon compte',
  },
}

export default function DeleteModal({
  type,
  isOpen,
  onClose,
  onConfirm,
  isDeleting,
  name,
  children,
}: Props) {
  const config = DELETE_TYPES[type]

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={config.title(name)}
      icon={Trash2}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isDeleting}>
            Annuler
          </Button>
          <Button variant="danger" onClick={onConfirm} disabled={isDeleting}>
            {isDeleting ? 'Suppression…' : config.confirm}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <p className="text-muted dark:text-stone-400">{config.description}</p>
        {children}
      </div>
    </Modal>
  )
}
