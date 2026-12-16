import type { ReactNode } from 'react'
import { Trash2 } from 'lucide-react'
import Modal from '~/ui/components/modal'
import Button from '~/ui/components/button'
import useTranslation from '~/hooks/use_translation'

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

export default function DeleteModal({
  type,
  isOpen,
  onClose,
  onConfirm,
  isDeleting,
  name,
  children,
}: Props) {
  const { t } = useTranslation()

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t(`delete_modal.${type}.title`, { name: name ?? '' })}
      icon={Trash2}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isDeleting}>
            {t('common.cancel')}
          </Button>
          <Button variant="danger" onClick={onConfirm} disabled={isDeleting}>
            {isDeleting ? t('delete_modal.deleting') : t(`delete_modal.${type}.confirm`)}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <p className="text-muted dark:text-stone-400">{t(`delete_modal.${type}.description`)}</p>
        {children}
      </div>
    </Modal>
  )
}
