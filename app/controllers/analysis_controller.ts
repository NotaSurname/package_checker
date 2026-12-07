import type { HttpContext } from '@adonisjs/core/http'
import limiter from '@adonisjs/limiter/services/main'
import { analyzePackageJson } from '#services/package_analyzer'
import { analyzeValidator } from '#validators/analysis'

export default class AnalysisController {
  async show({ inertia }: HttpContext) {
    return inertia.render('analyze', { result: null })
  }

  async store({ request, response, session, inertia }: HttpContext) {
    const { content } = await request.validateUsing(analyzeValidator)

    const analyzeLimiter = limiter.use({ requests: 5, duration: '10 mins' })
    const key = `analyze_${request.ip()}`

    const result = await analyzeLimiter.attempt(key, () => analyzePackageJson(content))

    if (!result) {
      const minutes = Math.ceil((await analyzeLimiter.availableIn(key)) / 60)
      session.flash(
        'error',
        `Tu as atteint la limite de 5 analyses par tranche de 10 minutes. Réessaie dans ${minutes} min.`
      )
      return response.redirect().back()
    }

    return inertia.render('analyze', { result })
  }
}
