import vine, { SimpleMessagesProvider } from '@vinejs/vine'
import type { PackageJson } from '#services/dependency_rules'

const LIMITS = { content: 100_000, dependencies: 200 }

const isStringRecord = (value: unknown): value is Record<string, string> =>
  typeof value === 'object' &&
  value !== null &&
  !Array.isArray(value) &&
  Object.values(value).every((range) => typeof range === 'string')

const packageJsonRule = vine.createRule(
  (value, _, field) => {
    if (typeof value !== 'string') return

    let parsed: unknown
    try {
      parsed = JSON.parse(value)
    } catch {
      return field.report('Le contenu n’est pas un JSON valide.', 'invalidJson', field)
    }

    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return field.report('Le contenu n’est pas un JSON valide.', 'invalidJson', field)
    }

    const { dependencies = {}, devDependencies = {} } = parsed as Record<string, unknown>
    if (!isStringRecord(dependencies) || !isStringRecord(devDependencies)) {
      return field.report(
        'Les champs dependencies et devDependencies sont mal formés.',
        'invalidDependencies',
        field
      )
    }

    const count = Object.keys(dependencies).length + Object.keys(devDependencies).length
    if (count === 0) {
      return field.report('Le package.json ne contient aucune dépendance.', 'noDependencies', field)
    }
    if (count > LIMITS.dependencies) {
      return field.report(
        'Le package.json contient plus de {{ max }} dépendances.',
        'tooManyDependencies',
        field,
        { max: LIMITS.dependencies }
      )
    }
  },
  { name: 'packageJson' }
)

/**
 * Champ partagé entre la démo et la création de projet (mêmes règles, MVP §3.3).
 */
export const packageJsonField = () =>
  vine
    .string()
    .trim()
    .minLength(2)
    // shortcut: counts characters, not bytes (same for ASCII), switch to Buffer.byteLength if needed
    .maxLength(LIMITS.content)
    .use(packageJsonRule())
    .transform((value): PackageJson => {
      const { dependencies, devDependencies } = JSON.parse(value)
      return { dependencies, devDependencies }
    })

export const analyzeValidator = vine.create({
  content: packageJsonField(),
})

export const PACKAGE_JSON_MESSAGES = {
  'content.required': 'Colle le contenu de ton package.json.',
  'content.maxLength': 'Le package.json ne doit pas dépasser 100 Ko.',
}

export const analysisValidatorMessages = new SimpleMessagesProvider(
  {
    required: 'Le champ {{ field }} est requis.',
    string: 'Le champ {{ field }} doit être un texte.',
    minLength: 'Le champ {{ field }} doit contenir au moins {{ min }} caractères.',

    ...PACKAGE_JSON_MESSAGES,
  },
  { content: 'package.json' }
)

analyzeValidator.messagesProvider = analysisValidatorMessages
