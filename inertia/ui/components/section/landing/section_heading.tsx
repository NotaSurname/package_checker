type Props = {
  id: string
  title: string
  description?: string
}

export default function SectionHeading({ id, title, description }: Props) {
  return (
    <div className="flex max-w-2xl flex-col gap-3">
      <h2
        id={id}
        className="text-3xl font-extrabold tracking-tight text-balance text-ink sm:text-4xl dark:text-white"
      >
        {title}
      </h2>
      {description && (
        <p className="text-lg text-pretty text-muted dark:text-stone-400">{description}</p>
      )}
    </div>
  )
}
