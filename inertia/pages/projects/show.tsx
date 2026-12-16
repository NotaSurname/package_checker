import { useEffect, useState } from 'react'
import { Head, router } from '@inertiajs/react'
import { FileUp, RefreshCw, Trash2 } from 'lucide-react'
import AppLayout from '~/layouts/app'
import type { AnalysisData, InertiaProps, ProjectData } from '~/types'
import Button from '~/ui/components/button'
import DeleteModal from '~/ui/components/delete_modal'
import AnalysisResults from '~/ui/components/section/analyze/analysis_results'
import useTranslation from '~/hooks/use_translation'

type Props = InertiaProps<{ project: ProjectData; report: AnalysisData }>

export default function ProjectShow({ project, report }: Props) {
  const { t, locale } = useTranslation()
  const [isRescanning, setIsRescanning] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [now, setNow] = useState(() => Date.now())

  const nextRescanAt = project.nextRescanAt ? new Date(project.nextRescanAt).getTime() : 0
  const isCoolingDown = nextRescanAt > now

  useEffect(() => {
    if (!isCoolingDown) return
    const timeout = setTimeout(() => setNow(Date.now()), nextRescanAt - now)
    return () => clearTimeout(timeout)
  }, [isCoolingDown, nextRescanAt, now])

  const rescan = () => {
    router.post(
      `/projects/${project.uuid}/rescan`,
      {},
      {
        preserveScroll: true,
        onStart: () => setIsRescanning(true),
        onFinish: () => {
          setIsRescanning(false)
          setNow(Date.now())
        },
      }
    )
  }

  const destroy = () => {
    router.delete(`/projects/${project.uuid}/delete`, {
      onStart: () => setIsDeleting(true),
      onFinish: () => setIsDeleting(false),
    })
  }

  return (
    <>
      <Head title={project.name} />

      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex min-w-0 flex-col gap-1">
            <h1 className="break-all font-mono text-3xl font-medium tracking-tight text-ink dark:text-white">
              {project.name}
            </h1>
            <p role="status" aria-live="polite" className="text-sm text-muted dark:text-stone-400">
              {isRescanning
                ? t('analyze.submitting')
                : project.lastScannedAt
                  ? t('projects.show.last_scanned', {
                      date: new Intl.DateTimeFormat(locale, {
                        dateStyle: 'long',
                        timeStyle: 'short',
                      }).format(new Date(project.lastScannedAt)),
                    })
                  : t('projects.show.not_scanned')}
              {!isRescanning &&
                isCoolingDown &&
                t('projects.show.next_rescan', {
                  time: new Intl.DateTimeFormat(locale, { timeStyle: 'short' }).format(
                    nextRescanAt
                  ),
                })}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 lg:shrink-0 lg:flex-nowrap">
            <Button
              variant="secondary"
              size="sm"
              onClick={rescan}
              disabled={isRescanning || isCoolingDown}
            >
              <RefreshCw className={isRescanning ? 'animate-spin' : ''} />
              {isRescanning ? t('projects.show.rescanning') : t('projects.show.rescan')}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              route="projects.edit"
              routeParams={{ uuid: project.uuid }}
            >
              <FileUp />
              {t('projects.show.update_package')}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setIsDeleteOpen(true)}>
              <Trash2 />
              {t('projects.show.delete')}
            </Button>
          </div>
        </div>

        {report.dependencies.length === 0 ? (
          <div className="rounded-lg border border-dashed border-line p-10 text-center text-muted dark:border-white/15 dark:text-stone-400">
            {t('projects.show.no_dependencies')}
          </div>
        ) : (
          <AnalysisResults result={report} projectUuid={project.uuid} />
        )}
      </div>

      <DeleteModal
        type="project"
        name={project.name}
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={destroy}
        isDeleting={isDeleting}
      />
    </>
  )
}

ProjectShow.layout = [AppLayout]
