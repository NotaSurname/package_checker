import { test } from '@japa/runner'
import { errors } from '@vinejs/vine'
import i18nManager from '@adonisjs/i18n/services/main'
import { analyzeValidator } from '#validators/analysis'

const manyDependencies = Object.fromEntries(
  Array.from({ length: 201 }, (_, index) => [`pkg-${index}`, '^1.0.0'])
)

test.group('analyzeValidator', () => {
  test('returns the parsed dependencies', async ({ assert }) => {
    const { content } = await analyzeValidator.validate({
      content: JSON.stringify({
        name: 'app',
        dependencies: { react: '^19.0.0' },
        devDependencies: { typescript: '^5.0.0' },
      }),
    })

    assert.deepEqual(content, {
      dependencies: { react: '^19.0.0' },
      devDependencies: { typescript: '^5.0.0' },
    })
  })

  test('rejects {0}')
    .with([
      ['invalid JSON', '{ "dependencies": ', 'Le contenu n’est pas un JSON valide.'],
      ['a JSON array', '[1, 2]', 'Le contenu n’est pas un JSON valide.'],
      [
        'malformed dependencies',
        '{ "dependencies": { "react": 19 } }',
        'Les champs dependencies et devDependencies sont mal formés.',
      ],
      ['no dependencies', '{ "name": "app" }', 'Le package.json ne contient aucune dépendance.'],
      [
        'more than 200 dependencies',
        JSON.stringify({ dependencies: manyDependencies }),
        'Le package.json contient plus de 200 dépendances.',
      ],
      ['content over 100 KB', 'x'.repeat(100_001), 'Le package.json ne doit pas dépasser 100 Ko.'],
    ])
    .run(async ({ assert }, [, content, message]) => {
      try {
        await analyzeValidator.validate(
          { content },
          { messagesProvider: i18nManager.locale('fr').createMessagesProvider() }
        )
        assert.fail('should have thrown')
      } catch (error) {
        if (!(error instanceof errors.E_VALIDATION_ERROR)) throw error
        assert.equal(error.messages[0].message, message)
      }
    })

  test('translates the messages in english', async ({ assert }) => {
    try {
      await analyzeValidator.validate(
        { content: '{ "name": "app" }' },
        { messagesProvider: i18nManager.locale('en').createMessagesProvider() }
      )
      assert.fail('should have thrown')
    } catch (error) {
      if (!(error instanceof errors.E_VALIDATION_ERROR)) throw error
      assert.equal(error.messages[0].message, 'The package.json has no dependencies.')
    }
  })
})
