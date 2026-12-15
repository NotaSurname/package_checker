import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import User from '#models/user'
import Package from '#models/package'
import Project from '#models/project'
import ProjectDependency from '#models/project_dependency'
import Event from '#models/event'
import Vulnerability from '#models/vulnerability'

async function createProjectFixture() {
  const user = await User.create({ email: 'ada@example.com', password: 'secret-password' })
  const pkg = await Package.create({ name: 'axios', latestVersion: '1.7.9' })
  const project = await user.related('projects').create({ name: 'mon-api' })
  await project.related('dependencies').create({
    packageUuid: pkg.uuid,
    versionRange: '^0.21.1',
    installedVersion: '0.21.1',
    isDev: false,
    status: 'vulnerable',
  })
  await project.related('events').create({
    packageUuid: pkg.uuid,
    type: 'deprecated',
    payload: { message: 'Plus maintenu' },
  })
  return { user, pkg, project }
}

test.group('Data model', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  test('assigns a uuid primary key on creation', async ({ assert }) => {
    const { user, pkg, project } = await createProjectFixture()

    for (const model of [user, pkg, project]) {
      assert.match(model.uuid, /^[0-9a-f-]{36}$/)
    }
    assert.equal(project.userUuid, user.uuid)
    await pkg.refresh()
    assert.equal(pkg.ecosystem, 'npm')
    assert.isFalse(pkg.deprecated)
  })

  test('stores and reads json columns', async ({ assert }) => {
    const { pkg } = await createProjectFixture()
    const vulnerability = await Vulnerability.create({
      packageUuid: pkg.uuid,
      osvId: 'GHSA-xxxx-yyyy-zzzz',
      severity: 'high',
      affectedRanges: [{ introduced: '0', fixed: '0.21.2', lastAffected: null }],
      fixedVersion: '0.21.2',
      summary: 'Faille de test',
      url: 'https://osv.dev/vulnerability/GHSA-xxxx-yyyy-zzzz',
    })

    const reloaded = await Vulnerability.findOrFail(vulnerability.uuid)
    assert.deepEqual(reloaded.affectedRanges, [
      { introduced: '0', fixed: '0.21.2', lastAffected: null },
    ])

    const event = await Event.query().where('packageUuid', pkg.uuid).firstOrFail()
    assert.deepEqual(event.payload, { message: 'Plus maintenu' })
  })

  test('rejects the same dependency twice in a project', async ({ assert }) => {
    const { pkg, project } = await createProjectFixture()

    await assert.rejects(() =>
      ProjectDependency.create({
        projectUuid: project.uuid,
        packageUuid: pkg.uuid,
        versionRange: '^1.0.0',
        installedVersion: '1.0.0',
        isDev: false,
        status: 'ok',
      })
    )
  })

  test('deleting a user deletes all their data but keeps the package cache', async ({ assert }) => {
    const { user, pkg, project } = await createProjectFixture()

    await user.delete()

    assert.isNull(await Project.find(project.uuid))
    assert.lengthOf(await ProjectDependency.query().where('projectUuid', project.uuid), 0)
    assert.lengthOf(await Event.query().where('projectUuid', project.uuid), 0)
    assert.isNotNull(await Package.find(pkg.uuid))
  })
})
