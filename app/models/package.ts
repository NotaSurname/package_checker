import { randomUUID } from 'node:crypto'
import { PackageSchema } from '#database/schema'
import { beforeCreate, hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import Release from '#models/release'
import Vulnerability from '#models/vulnerability'
import ProjectDependency from '#models/project_dependency'

export type Ecosystem = 'npm'

/**
 * Cache global, partagé entre tous les utilisateurs.
 */
export default class Package extends PackageSchema {
  static selfAssignPrimaryKey = true

  @hasMany(() => Release, { foreignKey: 'packageUuid' })
  declare releases: HasMany<typeof Release>

  @hasMany(() => Vulnerability, { foreignKey: 'packageUuid' })
  declare vulnerabilities: HasMany<typeof Vulnerability>

  @hasMany(() => ProjectDependency, { foreignKey: 'packageUuid' })
  declare projectDependencies: HasMany<typeof ProjectDependency>

  @beforeCreate()
  static assignUuid(pkg: Package) {
    pkg.uuid = randomUUID()
  }
}
