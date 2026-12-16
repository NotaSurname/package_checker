import vine from '@vinejs/vine'
import { packageJsonField } from '#validators/analysis'

/**
 * Unique par utilisateur. En édition, `projectUuid` exclut le projet lui-même.
 */
const nameRule = () =>
  vine
    .string()
    .trim()
    .minLength(2)
    .maxLength(100)
    .unique({
      table: 'projects',
      column: 'name',
      filter: (db, _value, field) => {
        db.where('user_uuid', field.meta.userUuid)
        if (field.meta.projectUuid) db.whereNot('uuid', field.meta.projectUuid)
      },
    })

export const createProjectValidator = vine.withMetaData<{ userUuid: string }>().create({
  name: nameRule(),
  content: packageJsonField(),
})

/**
 * Le package.json est facultatif : sans lui, on renomme seulement le projet.
 */
export const updateProjectValidator = vine
  .withMetaData<{ userUuid: string; projectUuid: string }>()
  .create({
    name: nameRule(),
    content: packageJsonField().optional(),
  })
