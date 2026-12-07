type Props = {
  score: number
  size?: 'sm' | 'md' | 'lg'
}

const SIZE_STYLES = {
  sm: 'size-12 text-base',
  md: 'size-16 text-xl',
  lg: 'size-28 text-4xl',
}

const RADIUS = 42
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export default function ScoreRing({ score, size = 'md' }: Props) {
  const color = score >= 80 ? 'text-emerald-500' : score >= 50 ? 'text-amber-500' : 'text-red-500'

  return (
    <div
      role="img"
      aria-label={`Score de santé : ${score} sur 100`}
      className={`relative shrink-0 ${SIZE_STYLES[size]}`}
    >
      <svg viewBox="0 0 100 100" className="size-full -rotate-90">
        <circle
          cx="50"
          cy="50"
          r={RADIUS}
          fill="none"
          strokeWidth="8"
          className="stroke-neutral-200 dark:stroke-white/10"
        />
        <circle
          cx="50"
          cy="50"
          r={RADIUS}
          fill="none"
          strokeWidth="8"
          strokeLinecap="round"
          stroke="currentColor"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - score / 100)}
          className={color}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-semibold tabular-nums text-neutral-900 dark:text-white">
        {score}
      </span>
    </div>
  )
}
