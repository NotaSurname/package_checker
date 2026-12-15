import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Pas de `updated_at` : un événement n'est jamais modifié, seul `read_at` change (MVP §4).
 */
export default class extends BaseSchema {
  protected tableName = 'events'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('uuid').primary()
      table
        .uuid('project_uuid')
        .notNullable()
        .references('uuid')
        .inTable('projects')
        .onDelete('CASCADE')
      table
        .uuid('package_uuid')
        .notNullable()
        .references('uuid')
        .inTable('packages')
        .onDelete('CASCADE')
      table.enum('type', ['new_cve', 'new_major', 'deprecated']).notNullable()
      table.jsonb('payload').notNullable().defaultTo('{}')
      table.timestamp('read_at').nullable()

      table.timestamp('created_at').notNullable()

      table.index(['project_uuid', 'created_at'])
      table.index(['project_uuid', 'read_at'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
