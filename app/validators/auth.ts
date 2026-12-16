import vine from '@vinejs/vine'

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
