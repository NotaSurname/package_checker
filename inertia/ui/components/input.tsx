import type { ChangeEvent, InputHTMLAttributes } from 'react'

type Props = {
  id: string
  type: string
  labelPlaceholder: string
  placeholder?: string
  autoComplete?: InputHTMLAttributes<HTMLInputElement>['autoComplete']
  value: string
  onChange: (e: ChangeEvent<HTMLInputElement>) => void
  error?: string
  hint?: string
  required?: boolean
}

export default function Input({
  id,
  type,
  labelPlaceholder,
  placeholder,
  autoComplete,
  value,
  onChange,
  error,
  hint,
  required = false,
}: Props) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="flex gap-1 text-sm font-semibold text-ink dark:text-stone-200">
        {labelPlaceholder}
        {required && (
          <span className="text-red-600 dark:text-red-400" aria-hidden>
            *
          </span>
        )}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`min-h-11 rounded-xl border bg-white px-4 text-ink transition-colors placeholder:text-muted/70 hover:border-ink/30 focus-visible:border-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/15 dark:bg-white/5 dark:text-white dark:placeholder:text-stone-500 dark:focus-visible:border-stone-200 dark:focus-visible:ring-white/15 ${
          error ? 'border-red-500' : 'border-line dark:border-white/10'
        }`}
      />
      {error ? (
        <span id={`${id}-error`} className="text-sm text-red-600 dark:text-red-400">
          {error}
        </span>
      ) : (
        hint && (
          <span id={`${id}-hint`} className="text-sm text-muted dark:text-stone-400">
            {hint}
          </span>
        )
      )}
    </div>
  )
}
