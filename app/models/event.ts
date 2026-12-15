import { randomUUID } from 'node:crypto'
import { EventSchema } from '#database/schema'
import { beforeCreate, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import type { Severity } from '#services/osv_client'
import Project from '#models/project'
import Package from '#models/package'

export type EventType = 'new_cve' | 'new_major' | 'deprecated'

/**
 * Contenu figé au moment de l'événement, pour que le feed reste lisible
 * même si le cache du package change ensuite.
 */
export type EventPayload =
  | { osvId: string; severity: Severity; summary: string; fixedVersion: string | null }
  | { version: string; previousVersion: string | null }
  | { message: string | null }

export default class Event extends EventSchema {
  static selfAssignPrimaryKey = true

  @belongsTo(() => Project, { foreignKey: 'projectUuid' })
  declare project: BelongsTo<typeof Project>

  @belongsTo(() => Package, { foreignKey: 'packageUuid' })
  declare package: BelongsTo<typeof Package>

  @beforeCreate()
  static assignUuid(event: Event) {
    event.uuid = randomUUID()
  }
}
