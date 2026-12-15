const ROWS = 6
const BLOCK = 'rounded bg-line/70 dark:bg-white/10'

export default function ResultsSkeleton() {
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-8">
      <p className="text-sm text-muted dark:text-stone-400">
        Analyse en cours. On interroge le registre npm et OSV.dev pour chaque dépendance, cela prend
        quelques secondes.
      </p>

      <div className="flex animate-pulse flex-col gap-6 rounded-2xl border border-line bg-white p-4 sm:p-6 dark:border-white/10 dark:bg-white/3">
        <div className="flex items-center gap-5">
          <div className="size-28 rounded-full bg-line/70 dark:bg-white/10" />
          <div className="flex flex-col gap-2">
            <div className={`h-7 w-56 ${BLOCK}`} />
            <div className={`h-4 w-72 max-w-full ${BLOCK}`} />
          </div>
        </div>
        <div className={`h-2.5 rounded-full ${BLOCK}`} />
      </div>

      <div className="flex animate-pulse flex-col gap-4 rounded-2xl border border-line bg-white p-4 sm:p-6 dark:border-white/10 dark:bg-white/3">
        {Array.from({ length: ROWS }, (_, index) => (
          <div key={index} className={`h-5 ${BLOCK}`} />
        ))}
      </div>
    </div>
  )
}
