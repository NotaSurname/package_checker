import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Cache global des packages, partagé entre tous les utilisateurs (MVP §4).
 * `latest_version` est nullable : un range non supporté (git+, file:…) crée
 * quand même la ligne, sans données npm.
 */
export default class extends BaseSchema {
  protected tableName = 'packages'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('uuid').primary()
      table.string('name', 214).notNullable().unique()
      table.string('ecosystem', 20).notNullable().defaultTo('npm')
      table.string('latest_version', 64).nullable()
      table.timestamp('last_published_at').nullable()
      table.boolean('deprecated').notNullable().defaultTo(false)
      table.text('deprecated_message').nullable()
      table.string('repository_url', 2048).nullable()
      table.timestamp('last_checked_at').nullable()

      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').notNullable()
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
