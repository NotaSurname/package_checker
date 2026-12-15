import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'vulnerabilities'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('uuid').primary()
      table
        .uuid('package_uuid')
        .notNullable()
        .references('uuid')
        .inTable('packages')
        .onDelete('CASCADE')
      table.string('osv_id', 64).notNullable().unique()
      table
        .enum('severity', ['critical', 'high', 'moderate', 'low', 'unknown'])
        .notNullable()
        .defaultTo('unknown')
      table.jsonb('affected_ranges').notNullable().defaultTo('[]')
      table.string('fixed_version', 64).nullable()
      table.text('summary').notNullable().defaultTo('')
      table.string('url', 2048).notNullable()

      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').notNullable()

      table.index(['package_uuid'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
