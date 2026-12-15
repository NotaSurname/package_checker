import { test } from '@japa/runner'
import { toAffectedRanges, type OsvVuln } from '#services/osv_client'

test.group('toAffectedRanges', () => {
  test('pairs introduced events with fixed and last_affected for the queried package', ({
    assert,
  }) => {
    const vuln: OsvVuln = {
      id: 'GHSA-test',
      affected: [
        {
          package: { name: 'axios', ecosystem: 'npm' },
          ranges: [
            {
              type: 'SEMVER',
              events: [
                { introduced: '0' },
                { fixed: '0.21.2' },
                { introduced: '1.0.0' },
                { last_affected: '1.6.0' },
              ],
            },
            { type: 'GIT', events: [{ introduced: 'abc' }, { fixed: 'def' }] },
          ],
        },
        {
          package: { name: 'other', ecosystem: 'npm' },
          ranges: [{ type: 'SEMVER', events: [{ introduced: '0' }] }],
        },
      ],
    }

    assert.deepEqual(toAffectedRanges(vuln, 'axios'), [
      { introduced: '0', fixed: '0.21.2', lastAffected: null },
      { introduced: '1.0.0', fixed: null, lastAffected: '1.6.0' },
    ])
  })
})
