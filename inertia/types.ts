import { type Data } from '@generated/data'
import { type Link } from '@adonisjs/inertia/react'
import { type ComponentProps, type PropsWithChildren } from 'react'
import { type JSONDataTypes } from '@adonisjs/core/types/transformers'

export type InertiaProps<T extends JSONDataTypes = {}> = PropsWithChildren<Data.SharedProps & T>

/**
 * Nom d'une route nommée côté serveur, utilisable avec le `Link` typé d'Adonis.
 */
export type LinkRoute = NonNullable<ComponentProps<typeof Link>['route']>

export type DependencyStatus =
  'vulnerable' | 'deprecated' | 'major' | 'abandoned' | 'minor' | 'ok' | 'unsupported' | 'error'

export type Severity = 'critical' | 'high' | 'moderate' | 'low' | 'unknown'

/**
 * Miroir de `AnalysisResult` (app/services/package_analyzer.ts).
 */
export type VulnerabilityData = {
  osvId: string
  severity: Severity
  summary: string
  fixedVersion: string | null
  url: string
}

export type AnalyzedDependencyData = {
  packageUuid?: string
  name: string
  versionRange: string
  isDev: boolean
  installedVersion: string | null
  latestVersion: string | null
  lastPublishedAt: string | null
  deprecatedMessage: string | null
  repositoryUrl: string | null
  status: DependencyStatus
  worstSeverity: Severity | null
  vulnerabilities: VulnerabilityData[]
}

export type AnalysisData = {
  healthScore: number
  counts: Record<DependencyStatus, number>
  dependencies: AnalyzedDependencyData[]
}

export type Effort = 'low' | 'medium' | 'high'

/**
 * Miroir de `ReleaseData` (app/services/release_service.ts).
 */
export type ReleaseData = {
  uuid: string
  version: string
  isMajor: boolean
  publishedAt: string | null
  changelog: string | null
  summary: {
    summary: string
    breakingChanges: string
    recommendedAction: string
    effort: Effort
  } | null
}

export type EventType = 'new_cve' | 'new_major' | 'deprecated'

/**
 * Miroir de `EventPayload` (app/models/event.ts).
 */
export type EventPayload =
  | { osvId: string; severity: Severity; summary: string; fixedVersion: string | null }
  | { version: string; previousVersion: string | null }
  | { message: string | null }

export type FeedEventData = {
  uuid: string
  type: EventType
  payload: EventPayload
  createdAt: string
  isRead: boolean
  packageName: string
  project: { uuid: string; name: string }
}

export type ProjectData = {
  uuid: string
  name: string
  lastScannedAt: string | null
  nextRescanAt: string | null
}

/**
 * Bridge the shared props and flash data inferred from the Inertia
 * middleware into the Inertia client, so `usePage().props`, `usePage().flash`,
 * and layout callbacks are typed globally without passing a generic at each
 * call site.
 */
declare module '@inertiajs/core' {
  interface InertiaConfig {
    sharedPageProps: Data.SharedProps
    flashDataType: Data.FlashMessages
  }
}
