import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'releases'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('uuid').primary()
      table
        .uuid('package_uuid')
        .notNullable()
        .references('uuid')
        .inTable('packages')
        .onDelete('CASCADE')
      table.string('version', 64).notNullable()
      table.boolean('is_major').notNullable().defaultTo(false)
      table.text('changelog').nullable()
      table.timestamp('published_at').nullable()

      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').notNullable()

      table.unique(['package_uuid', 'version'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
