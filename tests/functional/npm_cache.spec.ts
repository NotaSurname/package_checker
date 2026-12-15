import { DateTime } from 'luxon'
import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import Package from '#models/package'
import { getCachedNpmPackages } from '#services/package_analyzer'

test.group('npm cache', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  test('reuses package data checked less than 6 hours ago only', async ({ assert }) => {
    await Package.createMany([
      {
        name: 'fresh-pkg',
        ecosystem: 'npm',
        latestVersion: '1.0.0',
        deprecated: false,
        lastCheckedAt: DateTime.now().minus({ hours: 1 }),
      },
      {
        name: 'stale-pkg',
        ecosystem: 'npm',
        latestVersion: '1.0.0',
        deprecated: false,
        lastCheckedAt: DateTime.now().minus({ hours: 7 }),
      },
      { name: 'unknown-pkg', ecosystem: 'npm', deprecated: false },
    ])

    const cached = await getCachedNpmPackages(['fresh-pkg', 'stale-pkg', 'unknown-pkg'])

    assert.deepEqual([...cached.keys()], ['fresh-pkg'])
    assert.equal(cached.get('fresh-pkg')?.latestVersion, '1.0.0')
  })
})
