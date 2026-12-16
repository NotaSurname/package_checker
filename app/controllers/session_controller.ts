import type { HttpContext } from '@adonisjs/core/http'
import { errors } from '@adonisjs/auth'
import limiter from '@adonisjs/limiter/services/main'
import User from '#models/user'
import { loginValidator } from '#validators/auth'
import { INTENDED_URL_KEY } from '#middleware/auth_middleware'

export default class SessionController {
  async create({ inertia }: HttpContext) {
    return inertia.render('auth/login', {})
  }

  async store({ request, response, auth, session, i18n }: HttpContext) {
    const { email, password } = await request.validateUsing(loginValidator)

    const loginLimiter = limiter.use({
      requests: 5,
      duration: '1 min',
      blockDuration: '5 min',
    })

    const key = `login_${request.ip()}_${email}`

    try {
      const [error, user] = await loginLimiter.penalize(key, () => {
        return User.verifyCredentials(email, password)
      })

      if (error) {
        session.flash(
          'error',
          i18n.t('flash.login.too_many_attempts', { seconds: error.response.availableIn })
        )
        return response.redirect().back()
      }

      await auth.use('web').login(user)
    } catch (error) {
      if (!(error instanceof errors.E_INVALID_CREDENTIALS)) throw error

      session.flash('error', i18n.t('flash.login.invalid_credentials'))
      return response.redirect().back()
    }

    return response.redirect(session.pull(INTENDED_URL_KEY, '/projects'))
  }

  async destroy({ auth, response }: HttpContext) {
    await auth.use('web').logout()
    return response.redirect().toRoute('home')
  }
}
