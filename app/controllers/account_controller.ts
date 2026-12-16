import type { HttpContext } from '@adonisjs/core/http'
import hash from '@adonisjs/core/services/hash'
import {
  deleteAccountValidator,
  updatePasswordValidator,
  updateProfileValidator,
} from '#validators/account'

export default class AccountController {
  async show({ inertia }: HttpContext) {
    return inertia.render('account/show', {})
  }

  async updateProfile({ request, response, auth, session, i18n }: HttpContext) {
    const user = auth.getUserOrFail()
    const { fullName } = await request.validateUsing(updateProfileValidator)

    user.fullName = fullName ?? null
    await user.save()

    session.flash('success', i18n.t('flash.account.profile_updated'))
    return response.redirect().back()
  }

  async updatePassword({ request, response, auth, session, i18n }: HttpContext) {
    const user = auth.getUserOrFail()
    const { currentPassword, password } = await request.validateUsing(updatePasswordValidator)

    if (!(await hash.verify(user.password, currentPassword))) {
      session.flash('error', i18n.t('flash.account.wrong_current_password'))
      return response.redirect().back()
    }

    user.password = password
    await user.save()

    session.flash('success', i18n.t('flash.account.password_updated'))
    return response.redirect().back()
  }

  /**
   * Supprime le compte et, par cascade, ses projets, dépendances et événements (RGPD).
   */
  async destroy({ request, response, auth, session, i18n }: HttpContext) {
    const user = auth.getUserOrFail()
    const { password } = await request.validateUsing(deleteAccountValidator)

    if (!(await hash.verify(user.password, password))) {
      session.flash('error', i18n.t('flash.account.wrong_password'))
      return response.redirect().back()
    }

    await auth.use('web').logout()
    await user.delete()

    session.flash('success', i18n.t('flash.account.deleted'))
    return response.redirect().toRoute('home')
  }
}
