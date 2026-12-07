import type { HttpContext } from '@adonisjs/core/http'

export default class ProjectsController {
  async index({ inertia }: HttpContext) {
    return inertia.render('projects/index', {})
  }
}
