import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import type { Authenticators } from '@adonisjs/auth/types'

export const INTENDED_URL_KEY = 'intended_url'

/**
 * Refuse l'accès aux visiteurs non connectés et les renvoie vers /login.
 * L'URL demandée est gardée en session pour y revenir après la connexion.
 */
export default class AuthMiddleware {
  redirectTo = '/login'

  async handle(
    ctx: HttpContext,
    next: NextFn,
    options: {
      guards?: (keyof Authenticators)[]
    } = {}
  ) {
    try {
      await ctx.auth.authenticateUsing(options.guards, { loginRoute: this.redirectTo })
    } catch (error) {
      if (ctx.request.method() === 'GET') {
        ctx.session.put(INTENDED_URL_KEY, ctx.request.url(true))
      }
      throw error
    }

    return next()
  }
}
