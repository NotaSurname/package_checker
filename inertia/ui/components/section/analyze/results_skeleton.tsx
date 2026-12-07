const ROWS = 6

export default function ResultsSkeleton() {
  return (
    <div role="status" aria-live="polite" className="flex animate-pulse flex-col gap-6">
      <span className="sr-only">Analyse en cours…</span>

      <div className="flex items-center gap-5">
        <div className="size-28 rounded-full bg-neutral-200 dark:bg-white/10" />
        <div className="flex flex-col gap-2">
          <div className="h-6 w-40 rounded bg-neutral-200 dark:bg-white/10" />
          <div className="h-4 w-56 rounded bg-neutral-200 dark:bg-white/10" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="h-18 rounded-lg bg-neutral-200 dark:bg-white/10" />
        ))}
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-neutral-200 p-4 sm:p-6 dark:border-white/10">
        {Array.from({ length: ROWS }, (_, index) => (
          <div key={index} className="h-5 rounded bg-neutral-200 dark:bg-white/10" />
        ))}
      </div>
    </div>
  )
}
