import vine from '@vinejs/vine'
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
      return field.report('The content is not valid JSON.', 'invalidJson', field)
    }

    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return field.report('The content is not valid JSON.', 'invalidJson', field)
    }

    const { dependencies = {}, devDependencies = {} } = parsed as Record<string, unknown>
    if (!isStringRecord(dependencies) || !isStringRecord(devDependencies)) {
      return field.report(
        'The dependencies and devDependencies fields are malformed.',
        'invalidDependencies',
        field
      )
    }

    const count = Object.keys(dependencies).length + Object.keys(devDependencies).length
    if (count === 0) {
      return field.report('The package.json has no dependencies.', 'noDependencies', field)
    }
    if (count > LIMITS.dependencies) {
      return field.report(
        'The package.json has more than {{ max }} dependencies.',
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
