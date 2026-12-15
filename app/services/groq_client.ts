import OpenAI, { RateLimitError } from 'openai'
import vine from '@vinejs/vine'
import env from '#start/env'

export class AiUnavailableError extends Error {}
export class AiQuotaError extends Error {}

const CHANGELOG_MAX_CHARS = 12_000

const summarySchema = vine.create({
  summary: vine.string().trim().minLength(1).maxLength(2000),
  breaking_changes: vine.string().trim().maxLength(2000),
  recommended_action: vine.string().trim().minLength(1).maxLength(500),
  effort: vine.enum(['low', 'medium', 'high'] as const),
})

export type ChangelogSummary = {
  summary: string
  breakingChanges: string
  recommendedAction: string
  effort: 'low' | 'medium' | 'high'
}

const SYSTEM_PROMPT = `Tu résumes le changelog d'une release npm pour un développeur francophone.
Réponds uniquement avec un objet JSON contenant :
- "summary" : 2 à 4 phrases en français sur ce qui change ;
- "breaking_changes" : les changements cassants en français, ou une chaîne vide s'il n'y en a pas ;
- "recommended_action" : une phrase du type « Mettre à jour vers X.Y.Z » avec la précaution utile ;
- "effort" : "low", "medium" ou "high" selon l'effort de migration.
Ne t'appuie que sur le texte du changelog fourni, n'invente rien.`

export function getModel() {
  return env.get('GROQ_MODEL') ?? 'llama-3.3-70b-versatile'
}

/**
 * Seul le texte du changelog est envoyé à Groq, jamais de donnée utilisateur (MVP §6).
 */
export async function summarizeChangelog(
  packageName: string,
  version: string,
  changelog: string
): Promise<ChangelogSummary> {
  const apiKey = env.get('GROQ_API_KEY')?.release()
  if (!apiKey) throw new AiUnavailableError('GROQ_API_KEY is not set')

  const client = new OpenAI({
    apiKey,
    baseURL: 'https://api.groq.com/openai/v1',
    timeout: 8000,
    maxRetries: 2,
  })

  let content: string | null | undefined
  try {
    const completion = await client.chat.completions.create({
      model: getModel(),
      temperature: 0.2,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        {
          role: 'user',
          content: `Package : ${packageName}\nVersion : ${version}\n\nChangelog :\n${changelog.slice(0, CHANGELOG_MAX_CHARS)}`,
        },
      ],
    })
    content = completion.choices[0]?.message.content
  } catch (error) {
    if (error instanceof RateLimitError) throw new AiQuotaError('Groq quota reached')
    throw new AiUnavailableError('Groq request failed', { cause: error })
  }

  try {
    const parsed = await summarySchema.validate(JSON.parse(content ?? ''))
    return {
      summary: parsed.summary,
      breakingChanges: parsed.breaking_changes,
      recommendedAction: parsed.recommended_action,
      effort: parsed.effort,
    }
  } catch (error) {
    throw new AiUnavailableError('Invalid Groq response', { cause: error })
  }
}
