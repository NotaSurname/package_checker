import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'ai_summaries'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('uuid').primary()
      table
        .uuid('release_uuid')
        .notNullable()
        .unique()
        .references('uuid')
        .inTable('releases')
        .onDelete('CASCADE')
      table.string('model', 100).notNullable()
      table.text('summary').notNullable()
      table.text('breaking_changes').notNullable()
      table.text('recommended_action').notNullable()
      table.enum('effort', ['low', 'medium', 'high']).notNullable()

      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').notNullable()
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
