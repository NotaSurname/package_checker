import { DateTime } from 'luxon'
import type { HttpContext } from '@adonisjs/core/http'
import Event from '#models/event'

const PER_PAGE = 30

/**
 * Événements des projets de l'utilisateur uniquement.
 */
function ownedEvents(userUuid: string) {
  return Event.query().whereHas('project', (query) => query.where('userUuid', userUuid))
}

export default class FeedController {
  async index({ request, inertia, auth }: HttpContext) {
    const page = Math.max(1, Number(request.input('page', 1)) || 1)
    const events = await ownedEvents(auth.getUserOrFail().uuid)
      .preload('project')
      .preload('package')
      .orderBy('createdAt', 'desc')
      .paginate(page, PER_PAGE)

    return inertia.render('feed', {
      events: events.all().map((event) => ({
        uuid: event.uuid,
        type: event.type,
        payload: event.payload,
        createdAt: event.createdAt.toISO()!,
        isRead: event.readAt !== null,
        packageName: event.package.name,
        project: { uuid: event.project.uuid, name: event.project.name },
      })),
      pagination: {
        currentPage: events.currentPage,
        lastPage: events.lastPage,
      },
    })
  }

  async markRead({ params, response, auth }: HttpContext) {
    const event = await ownedEvents(auth.getUserOrFail().uuid)
      .where('uuid', params.uuid)
      .firstOrFail()

    if (!event.readAt) {
      event.readAt = DateTime.now()
      await event.save()
    }
    return response.redirect().back()
  }

  async markAllRead({ response, auth, session }: HttpContext) {
    await ownedEvents(auth.getUserOrFail().uuid)
      .whereNull('readAt')
      .update({ read_at: DateTime.now().toSQL() })

    session.flash('success', 'Tous les événements sont marqués comme lus.')
    return response.redirect().back()
  }
}
