import type { HttpContext } from '@adonisjs/core/http'
import limiter from '@adonisjs/limiter/services/main'
import User from '#models/user'
import { signupValidator } from '#validators/auth'

export default class NewAccountController {
  async create({ inertia }: HttpContext) {
    return inertia.render('auth/signup', {})
  }

  async store({ request, response, auth, session }: HttpContext) {
    const { fullName, email, password } = await request.validateUsing(signupValidator)

    const signupLimiter = limiter.use({
      requests: 5,
      duration: '10 min',
    })

    const user = await signupLimiter.attempt(`signup_${request.ip()}`, () => {
      return User.create({ fullName: fullName ?? null, email, password })
    })

    if (!user) {
      const seconds = await signupLimiter.availableIn(`signup_${request.ip()}`)
      session.flash(
        'error',
        `Trop de comptes créés. Réessaie dans ${Math.ceil(seconds / 60)} minutes.`
      )
      return response.redirect().back()
    }

    await auth.use('web').login(user)
    session.flash('success', 'Bienvenue sur package_checker !')

    return response.redirect().toRoute('projects.index')
  }
}
