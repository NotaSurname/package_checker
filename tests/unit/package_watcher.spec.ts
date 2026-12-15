import { test } from '@japa/runner'
import { detectPackageChanges, type PackageSnapshot } from '#services/package_watcher'

const snapshot = (overrides: Partial<PackageSnapshot> = {}): PackageSnapshot => ({
  latestVersion: '1.7.9',
  deprecated: false,
  deprecatedMessage: null,
  ...overrides,
})

test.group('detectPackageChanges', () => {
  test('reports a new major version released since the last scan', ({ assert }) => {
    assert.deepEqual(
      detectPackageChanges('1.6.0', snapshot(), snapshot({ latestVersion: '2.0.0' })),
      [{ type: 'new_major', payload: { version: '2.0.0', previousVersion: '1.7.9' } }]
    )
  })

  test('ignores minor releases and majors that were already known', ({ assert }) => {
    assert.lengthOf(
      detectPackageChanges('1.6.0', snapshot(), snapshot({ latestVersion: '1.8.0' })),
      0
    )
    assert.lengthOf(
      detectPackageChanges(
        '1.6.0',
        snapshot({ latestVersion: '2.0.0' }),
        snapshot({ latestVersion: '2.1.0' })
      ),
      0
    )
  })

  test('ignores a new major the project already uses', ({ assert }) => {
    assert.lengthOf(
      detectPackageChanges('2.0.0', snapshot(), snapshot({ latestVersion: '2.0.0' })),
      0
    )
  })

  test('reports a package that becomes deprecated', ({ assert }) => {
    assert.deepEqual(
      detectPackageChanges(
        '1.6.0',
        snapshot(),
        snapshot({ deprecated: true, deprecatedMessage: 'Use fetch instead' })
      ),
      [{ type: 'deprecated', payload: { message: 'Use fetch instead' } }]
    )
    assert.lengthOf(
      detectPackageChanges('1.6.0', snapshot({ deprecated: true }), snapshot({ deprecated: true })),
      0
    )
  })
})
