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
  required = false,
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
      <input
        id={id}
        name={id}
        type={type}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`rounded-xl border bg-white px-4 py-2.5 text-neutral-900 outline-none transition-colors placeholder:text-neutral-400 focus:border-neutral-900 dark:bg-white/5 dark:text-white dark:placeholder:text-stone-500 dark:focus:border-white ${
          error ? 'border-red-500' : 'border-neutral-300 dark:border-white/10'
        }`}
      />
      {error && (
        <span id={`${id}-error`} className="text-sm text-red-500">
          {error}
        </span>
      )}
    </div>
  )
}
