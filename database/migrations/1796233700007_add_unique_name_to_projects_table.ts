import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Un nom de projet est unique par utilisateur, pas globalement.
 */
export default class extends BaseSchema {
  protected tableName = 'projects'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.unique(['user_uuid', 'name'])
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropUnique(['user_uuid', 'name'])
    })
  }
}
