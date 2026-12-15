import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'project_dependencies'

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
      table.string('version_range', 255).notNullable()
      table.string('installed_version', 64).nullable()
      table.boolean('is_dev').notNullable().defaultTo(false)
      table
        .enum('status', [
          'vulnerable',
          'deprecated',
          'major',
          'abandoned',
          'minor',
          'ok',
          'unsupported',
          'error',
        ])
        .notNullable()

      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').notNullable()

      table.unique(['project_uuid', 'package_uuid', 'is_dev'])
      table.index(['package_uuid'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
