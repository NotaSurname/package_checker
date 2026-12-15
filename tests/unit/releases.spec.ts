import { test } from '@japa/runner'
import { parseGithubRepository, tagToVersion } from '#services/github_client'
import { isMajorRelease, selectReleasesBetween } from '#services/release_service'

test.group('parseGithubRepository', () => {
  test('reads owner and repo from {0}')
    .with([
      'git+https://github.com/axios/axios.git',
      'git://github.com/axios/axios.git',
      'https://github.com/axios/axios',
      'git+ssh://git@github.com/axios/axios.git',
      'github:axios/axios',
      'https://github.com/axios/axios/tree/main/packages/core',
    ])
    .run(({ assert }, url) => {
      assert.deepEqual(parseGithubRepository(url), { owner: 'axios', repo: 'axios' })
    })

  test('returns null outside GitHub', ({ assert }) => {
    assert.isNull(parseGithubRepository('https://gitlab.com/foo/bar'))
    assert.isNull(parseGithubRepository(null))
  })
})

test.group('tagToVersion', () => {
  test('converts {0} to {2}')
    .with([
      ['v1.7.9', 'axios', '1.7.9'],
      ['1.7.9', 'axios', '1.7.9'],
      ['@scope/pkg@2.0.0', '@scope/pkg', '2.0.0'],
      ['other-pkg@2.0.0', '@scope/pkg', null],
      ['nightly', 'axios', null],
    ] as const)
    .run(({ assert }, [tag, name, expected]) => {
      assert.equal(tagToVersion(tag, name), expected)
    })
})

test.group('selectReleasesBetween', () => {
  const releases = ['0.21.1', '0.21.2', '1.0.0', '1.1.0-beta.1', '1.7.9', '2.0.0'].map(
    (version) => ({ version })
  )

  test('keeps stable releases after the installed version up to the latest, newest first', ({
    assert,
  }) => {
    assert.deepEqual(
      selectReleasesBetween(releases, '0.21.1', '1.7.9').map(({ version }) => version),
      ['1.7.9', '1.0.0', '0.21.2']
    )
  })

  test('flags X.0.0 releases as major', ({ assert }) => {
    assert.isTrue(isMajorRelease('2.0.0'))
    assert.isFalse(isMajorRelease('2.1.0'))
    assert.isFalse(isMajorRelease('3.0.0-rc.1'))
  })
})
