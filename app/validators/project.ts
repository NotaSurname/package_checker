import vine, { SimpleMessagesProvider } from '@vinejs/vine'
import { PACKAGE_JSON_MESSAGES, packageJsonField } from '#validators/analysis'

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

export const projectValidatorMessages = new SimpleMessagesProvider(
  {
    'required': 'Le champ {{ field }} est requis.',
    'string': 'Le champ {{ field }} doit être un texte.',
    'minLength': 'Le champ {{ field }} doit contenir au moins {{ min }} caractères.',
    'maxLength': 'Le champ {{ field }} ne doit pas dépasser {{ max }} caractères.',

    'name.required': 'Donne un nom à ton projet.',
    'name.database.unique': 'Tu as déjà un projet avec ce nom.',
    ...PACKAGE_JSON_MESSAGES,
  },
  { name: 'nom', content: 'package.json' }
)

createProjectValidator.messagesProvider = projectValidatorMessages
updateProjectValidator.messagesProvider = projectValidatorMessages
