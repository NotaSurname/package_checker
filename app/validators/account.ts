import vine, { SimpleMessagesProvider } from '@vinejs/vine'

export const updatePasswordValidator = vine.create({
  currentPassword: vine.string(),
  password: vine.string().minLength(8).maxLength(128).confirmed({
    confirmationField: 'passwordConfirmation',
  }),
  passwordConfirmation: vine.string(),
})

export const deleteAccountValidator = vine.create({
  password: vine.string(),
})

export const accountValidatorMessages = new SimpleMessagesProvider(
  {
    'required': 'Le champ {{ field }} est requis.',
    'string': 'Le champ {{ field }} doit être un texte.',
    'minLength': 'Le champ {{ field }} doit contenir au moins {{ min }} caractères.',
    'maxLength': 'Le champ {{ field }} ne doit pas dépasser {{ max }} caractères.',
    'confirmed': 'Les deux mots de passe ne correspondent pas.',

    'currentPassword.required': 'Saisis ton mot de passe actuel.',
    'password.required': 'Saisis ton mot de passe.',
  },
  {
    currentPassword: 'mot de passe actuel',
    password: 'mot de passe',
    passwordConfirmation: 'confirmation',
  }
)

updatePasswordValidator.messagesProvider = accountValidatorMessages
deleteAccountValidator.messagesProvider = accountValidatorMessages
