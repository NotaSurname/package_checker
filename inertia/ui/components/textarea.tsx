import type { ChangeEvent } from 'react'

type Props = {
  id: string
  labelPlaceholder: string
  placeholder?: string
  value: string
  onChange: (e: ChangeEvent<HTMLTextAreaElement>) => void
  error?: string
  required?: boolean
  rows?: number
  className?: string
}

export default function Textarea({
  id,
  labelPlaceholder,
  placeholder,
  value,
  onChange,
  error,
  required = false,
  rows = 10,
  className = '',
}: Props) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="flex gap-1 text-sm font-medium text-neutral-700 dark:text-stone-200"
      >
        {labelPlaceholder}
        {required && (
          <span className="text-red-500" aria-hidden>
            *
          </span>
        )}
      </label>
      <textarea
        id={id}
        name={id}
        rows={rows}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        spellCheck={false}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`resize-y rounded-xl border bg-white px-4 py-3 text-neutral-900 outline-none transition-colors placeholder:text-neutral-400 focus:border-neutral-900 dark:bg-white/5 dark:text-white dark:placeholder:text-stone-500 dark:focus:border-white ${
          error ? 'border-red-500' : 'border-neutral-300 dark:border-white/10'
        } ${className}`}
      />
      {error && (
        <span id={`${id}-error`} className="text-sm text-red-500">
          {error}
        </span>
      )}
    </div>
  )
}
