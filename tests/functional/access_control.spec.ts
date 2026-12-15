import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import User from '#models/user'
import Package from '#models/package'
import Release from '#models/release'
import Project from '#models/project'
import Event from '#models/event'

/**
 * Deux utilisateurs : Ada possède un projet (avec une dépendance, une release et un
 * événement), Bob n'a rien. Aucun appel réseau : seules des routes en lecture ou
 * refusées avant l'analyse sont testées.
 */
async function createFixture() {
  const ada = await User.create({ email: 'ada@example.com', password: 'secret-password' })
  const bob = await User.create({ email: 'bob@example.com', password: 'secret-password' })
  const pkg = await Package.create({
    name: 'axios',
    ecosystem: 'npm',
    latestVersion: '1.7.9',
    deprecated: false,
  })
  const release = await Release.create({ packageUuid: pkg.uuid, version: '1.7.9', isMajor: false })
  const project = await ada.related('projects').create({ name: 'mon-api', healthScore: 80 })
  await project.related('dependencies').create({
    packageUuid: pkg.uuid,
    versionRange: '^1.6.0',
    installedVersion: '1.6.0',
    isDev: false,
    status: 'minor',
  })
  const event = await project.related('events').create({
    packageUuid: pkg.uuid,
    type: 'deprecated',
    payload: { message: null },
  })
  return { ada, bob, pkg, release, project, event }
}

test.group('Access control', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  test('redirects guests to the login page', async ({ client }) => {
    const response = await client.get('/projects').redirects(0)
    response.assertStatus(302)
    response.assertHeader('location', '/login')
  })

  test('redirects a logged-in user away from the login page', async ({ client }) => {
    const { ada } = await createFixture()
    const response = await client.get('/login').loginAs(ada).redirects(0)
    response.assertHeader('location', '/projects')
  })

  test('shows a project to its owner', async ({ client, assert }) => {
    const { ada, project } = await createFixture()
    const response = await client.get(`/projects/${project.uuid}`).loginAs(ada).withInertia()

    response.assertStatus(200)
    response.assertInertiaComponent('projects/show')
    assert.equal(response.inertiaProps.report.dependencies[0].name, 'axios')
  })

  test('returns 404 on every project route for another user', async ({ client }) => {
    const { bob, project, pkg, release } = await createFixture()
    const base = `/projects/${project.uuid}`

    const requests = [
      client.get(base),
      client.get(`${base}/edit`),
      client.post(`${base}/edit`).withCsrfToken().json({ name: 'pirate' }),
      client.post(`${base}/rescan`).withCsrfToken(),
      client.delete(`${base}/delete`).withCsrfToken(),
      client.get(`${base}/packages/${pkg.uuid}/releases`).accept('json'),
      client.post(`${base}/releases/${release.uuid}/summary`).withCsrfToken().accept('json'),
    ]

    for (const request of requests) {
      const response = await request.loginAs(bob)
      response.assertStatus(404)
    }
  })

  test('does not delete or rename the project of another user', async ({ client, assert }) => {
    const { bob, project } = await createFixture()

    await client.delete(`/projects/${project.uuid}/delete`).withCsrfToken().loginAs(bob)
    await client
      .post(`/projects/${project.uuid}/edit`)
      .withCsrfToken()
      .json({ name: 'pirate' })
      .loginAs(bob)

    const reloaded = await Project.findOrFail(project.uuid)
    assert.equal(reloaded.name, 'mon-api')
  })

  test('lists only the user own projects and events', async ({ client, assert }) => {
    const { ada, bob, event } = await createFixture()

    const adaFeed = await client.get('/feed').loginAs(ada).withInertia()
    assert.deepEqual(
      adaFeed.inertiaProps.events.map(({ uuid }: { uuid: string }) => uuid),
      [event.uuid]
    )
    assert.equal(adaFeed.inertiaProps.unreadEvents, 1)

    const bobFeed = await client.get('/feed').loginAs(bob).withInertia()
    assert.lengthOf(bobFeed.inertiaProps.events, 0)
    assert.lengthOf(bobFeed.inertiaProps.projects, 0)

    const response = await client.post(`/feed/${event.uuid}/read`).withCsrfToken().loginAs(bob)
    response.assertStatus(404)
    const reloaded = await Event.findOrFail(event.uuid)
    assert.isNull(reloaded.readAt)
  })

  test('rejects a project name already used by the same user', async ({ client, assert }) => {
    const { ada } = await createFixture()
    const response = await client
      .post('/projects/create')
      .header('referer', '/projects/create')
      .withCsrfToken()
      .withInertia()
      .json({ name: 'mon-api', content: JSON.stringify({ dependencies: { zod: '^3.0.0' } }) })
      .loginAs(ada)

    assert.equal(response.inertiaProps.errors.name, 'Tu as déjà un projet avec ce nom.')
    assert.lengthOf(await Project.query().where('userUuid', ada.uuid), 1)
  })

  test('deletes the account and all its data only with the right password', async ({
    client,
    assert,
  }) => {
    const { ada, project } = await createFixture()

    await client
      .delete('/account/delete')
      .withCsrfToken()
      .json({ password: 'wrong-password' })
      .loginAs(ada)
    assert.isNotNull(await User.find(ada.uuid))

    await client
      .delete('/account/delete')
      .withCsrfToken()
      .json({ password: 'secret-password' })
      .loginAs(ada)
    assert.isNull(await User.find(ada.uuid))
    assert.isNull(await Project.find(project.uuid))
  })
})
