import { Head } from '@inertiajs/react'
import { FileJson } from 'lucide-react'
import DemoLayout from '~/layouts/demo'

export default function Analyze() {
  return (
    <>
      <Head title="Analyser un package.json" />

      <h1 className="text-2xl font-semibold text-neutral-900 sm:text-3xl dark:text-white">
        Analyser un package.json
      </h1>

      <div className="mt-8 flex flex-col items-center gap-3 rounded-lg border border-dashed border-neutral-300 p-10 text-center dark:border-white/10">
        <FileJson className="size-8 text-neutral-400 dark:text-stone-500" />
        <p className="font-medium text-neutral-900 dark:text-white">L’analyse arrive bientôt</p>
        <p className="text-sm text-neutral-500 dark:text-stone-400">
          Tu pourras bientôt coller ton package.json ici, sans créer de compte.
        </p>
      </div>
    </>
  )
}

Analyze.layout = [DemoLayout]
