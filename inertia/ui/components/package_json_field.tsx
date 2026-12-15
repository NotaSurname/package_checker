import { useRef, useState, type ChangeEvent, type DragEvent } from 'react'
import { FileJson, Upload } from 'lucide-react'
import Button from '~/ui/components/button'
import Textarea from '~/ui/components/textarea'

type Props = {
  value: string
  onChange: (value: string) => void
  onError: (message: string) => void
  error?: string
  rows?: number
  required?: boolean
  disabled?: boolean
}

const LIMITS = { contentBytes: 100_000, dependencies: 200 }

/**
 * Le package.json analysé sur /analyze est gardé ici (sessionStorage) pour pré-remplir
 * le formulaire de création de projet.
 */
export const PENDING_PACKAGE_JSON_KEY = 'pending_package_json'

const PLACEHOLDER = `{
  "dependencies": {
    "react": "^19.0.0"
  }
}`

const isStringRecord = (value: unknown) =>
  typeof value === 'object' &&
  value !== null &&
  !Array.isArray(value) &&
  Object.values(value).every((range) => typeof range === 'string')

/**
 * Mêmes règles que `packageJsonRule` (app/validators/analysis.ts), pour signaler
 * un fichier invalide dès l'import au lieu d'attendre l'envoi du formulaire.
 */
function validatePackageJson(content: string): string | null {
  let parsed: unknown
  try {
    parsed = JSON.parse(content)
  } catch {
    return 'Ce contenu n’est pas un JSON valide. Vérifie qu’il s’agit bien d’un package.json complet.'
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return 'Ce contenu n’est pas un JSON valide. Vérifie qu’il s’agit bien d’un package.json complet.'
  }

  const { dependencies = {}, devDependencies = {} } = parsed as Record<string, unknown>
  if (!isStringRecord(dependencies) || !isStringRecord(devDependencies)) {
    return 'Les champs dependencies et devDependencies sont mal formés.'
  }

  const count =
    Object.keys(dependencies as object).length + Object.keys(devDependencies as object).length
  if (count === 0) return 'Ce package.json ne contient aucune dépendance à analyser.'
  if (count > LIMITS.dependencies) {
    return `Ce package.json contient ${count} dépendances, la limite est de ${LIMITS.dependencies}.`
  }
  return null
}

export default function PackageJsonField({
  value,
  onChange,
  onError,
  error,
  rows = 12,
  required = true,
  disabled = false,
}: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)

  const loadFile = async (file: File | undefined) => {
    if (!file) return
    if (file.size > LIMITS.contentBytes) {
      onError('Ce fichier dépasse 100 Ko. Vérifie qu’il s’agit bien d’un package.json.')
      return
    }
    if (!file.name.endsWith('.json')) {
      onError(`« ${file.name} » n’est pas un fichier .json. Importe le package.json de ton projet.`)
      return
    }

    const content = await file.text()
    onChange(content)
    const message = validatePackageJson(content)
    if (message) onError(message)
  }

  const handleBlur = () => {
    if (!value.trim()) return
    const message = validatePackageJson(value)
    if (message) onError(message)
  }

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    loadFile(file)
  }

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
    if (!disabled) loadFile(e.dataTransfer.files[0])
  }

  return (
    <div className="relative flex flex-col gap-2">
      <div className="absolute right-0 top-0 -translate-y-1.5">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled}
        >
          <Upload />
          Importer un fichier
        </Button>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`relative rounded-xl transition-colors ${isDragging ? 'bg-paper ring-2 ring-ink ring-offset-4 ring-offset-white dark:bg-white/5 dark:ring-stone-200 dark:ring-offset-neutral-950' : ''}`}
      >
        <Textarea
          id="content"
          labelPlaceholder="Contenu du package.json"
          placeholder={PLACEHOLDER}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={handleBlur}
          error={error}
          hint="Tu peux aussi déposer le fichier ici. 100 Ko et 200 dépendances au maximum."
          required={required}
          rows={rows}
          className="font-mono text-sm leading-6"
        />
        {isDragging && (
          <p
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-1/2 flex -translate-y-1/2 items-center justify-center gap-2 font-semibold text-ink dark:text-white"
          >
            <FileJson className="size-5" />
            Dépose ton package.json
          </p>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleFileChange}
        className="hidden"
        aria-hidden
        tabIndex={-1}
      />
    </div>
  )
}
