import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import User from '#models/user'
import { createProjectValidator, updateProjectValidator } from '#validators/project'

const CONTENT = JSON.stringify({ dependencies: { axios: '^1.0.0' } })

test.group('Project name uniqueness', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  test('rejects a name already used by the same user only', async ({ assert }) => {
    const ada = await User.create({ email: 'ada@example.com', password: 'secret-password' })
    const bob = await User.create({ email: 'bob@example.com', password: 'secret-password' })
    const project = await ada.related('projects').create({ name: 'mon-api' })

    await assert.rejects(() =>
      createProjectValidator.validate(
        { name: 'mon-api', content: CONTENT },
        { meta: { userUuid: ada.uuid } }
      )
    )
    await createProjectValidator.validate(
      { name: 'mon-api', content: CONTENT },
      { meta: { userUuid: bob.uuid } }
    )
    await updateProjectValidator.validate(
      { name: 'mon-api' },
      { meta: { userUuid: ada.uuid, projectUuid: project.uuid } }
    )
  })
})
