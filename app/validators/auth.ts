import vine, { SimpleMessagesProvider } from '@vinejs/vine'

const emailRule = () => vine.string().trim().email().toLowerCase().maxLength(254)

export const signupValidator = vine.create({
  fullName: vine.string().trim().minLength(2).maxLength(255).optional(),
  email: emailRule().unique({ table: 'users', column: 'email' }),
  password: vine.string().minLength(8).maxLength(128).confirmed({
    confirmationField: 'passwordConfirmation',
  }),
  passwordConfirmation: vine.string(),
})

export const loginValidator = vine.create({
  email: emailRule(),
  password: vine.string(),
})

export const authValidatorMessages = new SimpleMessagesProvider(
  {
    'required': 'Le champ {{ field }} est requis.',
    'string': 'Le champ {{ field }} doit être un texte.',
    'minLength': 'Le champ {{ field }} doit contenir au moins {{ min }} caractères.',
    'maxLength': 'Le champ {{ field }} ne doit pas dépasser {{ max }} caractères.',

    'email.required': "L'adresse email est requise.",
    'email.email': "L'adresse email n'est pas valide.",
    'email.database.unique': 'Cette adresse email est déjà utilisée.',

    'password.required': 'Le mot de passe est requis.',
    'password.minLength': 'Le mot de passe doit contenir au moins {{ min }} caractères.',
    'password.maxLength': 'Le mot de passe ne doit pas dépasser {{ max }} caractères.',
    'password.confirmed': 'Les mots de passe ne correspondent pas.',

    'passwordConfirmation.required': 'Confirme ton mot de passe.',
  },
  {
    fullName: 'nom',
    email: 'email',
    password: 'mot de passe',
    passwordConfirmation: 'confirmation du mot de passe',
  }
)

signupValidator.messagesProvider = authValidatorMessages
loginValidator.messagesProvider = authValidatorMessages
