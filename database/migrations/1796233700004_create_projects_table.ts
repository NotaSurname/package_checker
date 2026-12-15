import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'projects'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('uuid').primary()
      table.uuid('user_uuid').notNullable().references('uuid').inTable('users').onDelete('CASCADE')
      table.string('name', 100).notNullable()
      table.integer('health_score').nullable()
      table.timestamp('last_scanned_at').nullable()

      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').notNullable()

      table.index(['user_uuid'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
