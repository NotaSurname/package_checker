import { test } from '@japa/runner'
import {
  computeHealthScore,
  getFlags,
  getStatus,
  isAffected,
  parseDependencies,
  resolveInstalledVersion,
  sortByUrgency,
  toPackageJson,
  type DependencyFacts,
  type DependencyFlags,
} from '#services/dependency_rules'

const NOW = new Date('2026-12-01')

const facts = (overrides: Partial<DependencyFacts> = {}): DependencyFacts => ({
  installedVersion: '1.0.0',
  latestVersion: '1.0.0',
  lastPublishedAt: new Date('2026-06-01'),
  deprecated: false,
  severities: [],
  ...overrides,
})

const NO_FLAGS: DependencyFlags = {
  worstSeverity: null,
  deprecated: false,
  major: false,
  minor: false,
  abandoned: false,
}

test.group('resolveInstalledVersion', () => {
  test('returns the lowest version matching {0}')
    .with([
      ['^1.2.3', '1.2.3'],
      ['~4.17.0', '4.17.0'],
      ['>=2', '2.0.0'],
      ['1.x', '1.0.0'],
    ])
    .run(({ assert }, [range, expected]) => {
      assert.equal(resolveInstalledVersion(range), expected)
    })

  test('returns null for unsupported range {0}')
    .with([
      'git+https://github.com/a/b.git',
      'file:../lib',
      'workspace:*',
      'npm:other@^1',
      'user/repo',
      'latest',
    ])
    .run(({ assert }, range) => {
      assert.isNull(resolveInstalledVersion(range))
    })
})

test.group('parseDependencies', () => {
  test('reads dependencies and devDependencies', ({ assert }) => {
    const deps = parseDependencies({
      dependencies: { react: '^19.0.0' },
      devDependencies: { local: 'file:../local' },
    })

    assert.deepEqual(deps, [
      { name: 'react', versionRange: '^19.0.0', installedVersion: '19.0.0', isDev: false },
      { name: 'local', versionRange: 'file:../local', installedVersion: null, isDev: true },
    ])
  })
})

test.group('getStatus', () => {
  test('returns {0}')
    .with<[string, Partial<DependencyFacts>][]>([
      ['vulnerable', { severities: ['low'], deprecated: true, latestVersion: '2.0.0' }],
      ['deprecated', { deprecated: true, latestVersion: '2.0.0' }],
      ['major', { latestVersion: '2.0.0', lastPublishedAt: new Date('2020-01-01') }],
      ['abandoned', { latestVersion: '1.1.0', lastPublishedAt: new Date('2025-11-01') }],
      ['minor', { latestVersion: '1.0.1' }],
      ['ok', { installedVersion: '1.2.0', latestVersion: '1.1.0' }],
    ])
    .run(({ assert }, [expected, overrides]) => {
      assert.equal(getStatus(getFlags(facts(overrides), NOW)), expected)
    })
})

test.group('computeHealthScore', () => {
  test('starts at 100 and stacks penalties per dependency', ({ assert }) => {
    const flags: DependencyFlags = {
      ...NO_FLAGS,
      worstSeverity: 'high',
      deprecated: true,
      major: true,
    }
    assert.equal(computeHealthScore([{ isDev: false, flags }]), 100 - 20 - 10 - 6)
  })

  test('counts a moderate CVE as -8 and devDependencies for half', ({ assert }) => {
    const flags: DependencyFlags = { ...NO_FLAGS, worstSeverity: 'moderate', minor: true }
    assert.equal(computeHealthScore([{ isDev: true, flags }]), Math.round(100 - 9 / 2))
  })

  test('ignores dependencies without flags and floors at 0', ({ assert }) => {
    const critical: DependencyFlags = { ...NO_FLAGS, worstSeverity: 'critical', deprecated: true }
    assert.equal(computeHealthScore([{ isDev: false, flags: null }]), 100)
    assert.equal(computeHealthScore(Array(5).fill({ isDev: false, flags: critical })), 0)
  })
})

test.group('sortByUrgency', () => {
  test('orders by status then by CVE severity', ({ assert }) => {
    const sorted = sortByUrgency([
      { name: 'unsupported', status: 'unsupported' as const, worstSeverity: null },
      { name: 'ok', status: 'ok' as const, worstSeverity: null },
      { name: 'low', status: 'vulnerable' as const, worstSeverity: 'low' as const },
      { name: 'major', status: 'major' as const, worstSeverity: null },
      { name: 'critical', status: 'vulnerable' as const, worstSeverity: 'critical' as const },
      { name: 'deprecated', status: 'deprecated' as const, worstSeverity: null },
    ])

    assert.deepEqual(
      sorted.map((dep) => dep.name),
      ['critical', 'low', 'deprecated', 'major', 'ok', 'unsupported']
    )
  })
})

test.group('isAffected', () => {
  const ranges = [
    { introduced: '0', fixed: '0.21.2', lastAffected: null },
    { introduced: '1.0.0', fixed: null, lastAffected: '1.6.0' },
  ]

  test('returns {1} for version {0}')
    .with([
      ['0.21.1', true],
      ['0.21.2', false],
      ['0.30.0', false],
      ['1.0.0', true],
      ['1.6.0', true],
      ['1.6.1', false],
    ] as const)
    .run(({ assert }, [version, expected]) => {
      assert.equal(isAffected(ranges, version), expected)
    })

  test('keeps the vulnerability when no range is usable', ({ assert }) => {
    assert.isTrue(isAffected([], '9.9.9'))
  })
})

test.group('toPackageJson', () => {
  test('splits dependencies and devDependencies back', ({ assert }) => {
    const packageJson = toPackageJson([
      { name: 'axios', versionRange: '^0.21.1', isDev: false },
      { name: 'typescript', versionRange: '~5.6.0', isDev: true },
    ])

    assert.deepEqual(packageJson, {
      dependencies: { axios: '^0.21.1' },
      devDependencies: { typescript: '~5.6.0' },
    })
    assert.deepEqual(
      parseDependencies(packageJson).map(({ name }) => name),
      ['axios', 'typescript']
    )
  })
})
