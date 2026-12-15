import { randomUUID } from 'node:crypto'
import { AiSummarySchema } from '#database/schema'
import { beforeCreate, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Release from '#models/release'

export type Effort = 'low' | 'medium' | 'high'

export default class AiSummary extends AiSummarySchema {
  static selfAssignPrimaryKey = true

  @belongsTo(() => Release, { foreignKey: 'releaseUuid' })
  declare release: BelongsTo<typeof Release>

  @beforeCreate()
  static assignUuid(summary: AiSummary) {
    summary.uuid = randomUUID()
  }
}
