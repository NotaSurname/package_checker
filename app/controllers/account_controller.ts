import type { HttpContext } from '@adonisjs/core/http'
import hash from '@adonisjs/core/services/hash'
import { deleteAccountValidator, updatePasswordValidator } from '#validators/account'

export default class AccountController {
  async show({ inertia }: HttpContext) {
    return inertia.render('account/show', {})
  }

  async updatePassword({ request, response, auth, session }: HttpContext) {
    const user = auth.getUserOrFail()
    const { currentPassword, password } = await request.validateUsing(updatePasswordValidator)

    if (!(await hash.verify(user.password, currentPassword))) {
      session.flash('error', 'Ton mot de passe actuel est incorrect.')
      return response.redirect().back()
    }

    user.password = password
    await user.save()

    session.flash('success', 'Mot de passe modifié.')
    return response.redirect().back()
  }

  /**
   * Supprime le compte et, par cascade, ses projets, dépendances et événements (RGPD).
   */
  async destroy({ request, response, auth, session }: HttpContext) {
    const user = auth.getUserOrFail()
    const { password } = await request.validateUsing(deleteAccountValidator)

    if (!(await hash.verify(user.password, password))) {
      session.flash('error', 'Mot de passe incorrect, ton compte n’a pas été supprimé.')
      return response.redirect().back()
    }

    await auth.use('web').logout()
    await user.delete()

    session.flash('success', 'Ton compte et toutes tes données ont été supprimés.')
    return response.redirect().toRoute('home')
  }
}
