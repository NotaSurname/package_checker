import { randomUUID } from 'node:crypto'
import { ReleaseSchema } from '#database/schema'
import { beforeCreate, belongsTo, hasOne } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasOne } from '@adonisjs/lucid/types/relations'
import Package from '#models/package'
import AiSummary from '#models/ai_summary'

export default class Release extends ReleaseSchema {
  static selfAssignPrimaryKey = true

  @belongsTo(() => Package, { foreignKey: 'packageUuid' })
  declare package: BelongsTo<typeof Package>

  @hasOne(() => AiSummary, { foreignKey: 'releaseUuid' })
  declare aiSummary: HasOne<typeof AiSummary>

  @beforeCreate()
  static assignUuid(release: Release) {
    release.uuid = randomUUID()
  }
}
