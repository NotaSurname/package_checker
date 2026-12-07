type Props = {
  eyebrow: string
  title: string
  description?: string
}

export default function SectionTitle({ eyebrow, title, description }: Props) {
  return (
    <div className="flex max-w-2xl flex-col gap-3">
      <span className="font-mono text-xs font-medium text-emerald-600 sm:text-sm dark:text-emerald-400">
        {'// '}
        {eyebrow}
      </span>
      <h2 className="text-3xl font-semibold tracking-tight text-neutral-900 sm:text-4xl dark:text-white">
        {title}
      </h2>
      {description && (
        <p className="text-neutral-600 sm:text-lg dark:text-stone-200/60">{description}</p>
      )}
    </div>
  )
}
