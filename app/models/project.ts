import { randomUUID } from 'node:crypto'
import { ProjectSchema } from '#database/schema'
import { beforeCreate, belongsTo, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import User from '#models/user'
import ProjectDependency from '#models/project_dependency'
import Event from '#models/event'

export default class Project extends ProjectSchema {
  static selfAssignPrimaryKey = true

  @belongsTo(() => User, { foreignKey: 'userUuid' })
  declare user: BelongsTo<typeof User>

  @hasMany(() => ProjectDependency, { foreignKey: 'projectUuid' })
  declare dependencies: HasMany<typeof ProjectDependency>

  @hasMany(() => Event, { foreignKey: 'projectUuid' })
  declare events: HasMany<typeof Event>

  @beforeCreate()
  static assignUuid(project: Project) {
    project.uuid = randomUUID()
  }
}
