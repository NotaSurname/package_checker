import { randomUUID } from 'node:crypto'
import { ProjectDependencySchema } from '#database/schema'
import { beforeCreate, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Project from '#models/project'
import Package from '#models/package'

export type { DependencyStatus } from '#services/dependency_rules'

export default class ProjectDependency extends ProjectDependencySchema {
  static selfAssignPrimaryKey = true

  @belongsTo(() => Project, { foreignKey: 'projectUuid' })
  declare project: BelongsTo<typeof Project>

  @belongsTo(() => Package, { foreignKey: 'packageUuid' })
  declare package: BelongsTo<typeof Package>

  @beforeCreate()
  static assignUuid(dependency: ProjectDependency) {
    dependency.uuid = randomUUID()
  }
}
