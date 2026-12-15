import { DateTime } from 'luxon'
import { BaseSeeder } from '@adonisjs/lucid/seeders'
import env from '#start/env'
import User from '#models/user'
import Event, { type EventPayload, type EventType } from '#models/event'
import type Project from '#models/project'
import { scanProject } from '#services/project_scanner'
import type { PackageJson } from '#services/dependency_rules'

const DEMO_EMAIL = 'demo@package-checker.dev'

/**
 * Vrais package.json choisis pour contenir au moins une dépendance vulnérable,
 * une majeure en retard et une dépréciée (MVP §11).
 */
const DEMO_PROJECTS: { name: string; packageJson: PackageJson }[] = [
  {
    name: 'api-boutique',
    packageJson: {
      dependencies: {
        express: '^4.17.1',
        axios: '^0.21.1',
        request: '^2.88.2',
        jsonwebtoken: '^8.5.1',
        lodash: '^4.17.21',
        dotenv: '^16.4.5',
      },
      devDependencies: {
        nodemon: '^2.0.22',
        jest: '^27.5.1',
      },
    },
  },
  {
    name: 'portfolio-react',
    packageJson: {
      dependencies: {
        'react': '^18.2.0',
        'react-dom': '^18.2.0',
        'react-router-dom': '^5.3.4',
        'node-sass': '^7.0.3',
        'zod': '^3.23.8',
      },
      devDependencies: {
        vite: '^4.5.0',
        typescript: '^5.4.0',
      },
    },
  },
]

async function createEvent(
  project: Project,
  packageName: string,
  type: EventType,
  payload: EventPayload,
  hoursAgo: number,
  isRead = false
) {
  const dependency = project.dependencies.find(({ package: pkg }) => pkg.name === packageName)
  if (!dependency) return

  const event = await Event.create({
    projectUuid: project.uuid,
    packageUuid: dependency.packageUuid,
    type,
    payload,
  })
  event.createdAt = DateTime.now().minus({ hours: hoursAgo })
  event.readAt = isRead ? DateTime.now() : null
  await event.save()
}

/**
 * Recrée le compte de démo à chaque lancement. Interroge npm, OSV et GitHub :
 * une connexion internet est nécessaire.
 */
export default class extends BaseSeeder {
  async run() {
    const password = env.get('DEMO_PASSWORD')?.release()
    if (!password || password.length < 8) {
      throw new Error(
        'Définis DEMO_PASSWORD (8 caractères minimum) dans .env avant de lancer le seeder.'
      )
    }

    await User.query().where('email', DEMO_EMAIL).delete()
    const user = await User.create({ email: DEMO_EMAIL, fullName: 'Compte de démo', password })

    const projects: Project[] = []
    for (const { name, packageJson } of DEMO_PROJECTS) {
      const project = await scanProject(packageJson, { userUuid: user.uuid, name })
      await project.load('dependencies', (query) =>
        query.preload('package', (packageQuery) => packageQuery.preload('vulnerabilities'))
      )
      projects.push(project)
    }

    const [api, portfolio] = projects
    const axiosVulnerability = api.dependencies.find(({ package: pkg }) => pkg.name === 'axios')
      ?.package.vulnerabilities[0]

    if (axiosVulnerability) {
      const { osvId, severity, summary, fixedVersion } = axiosVulnerability
      await createEvent(api, 'axios', 'new_cve', { osvId, severity, summary, fixedVersion }, 2)
    }

    const react = portfolio.dependencies.find(({ package: pkg }) => pkg.name === 'react')
    if (react?.package.latestVersion) {
      await createEvent(
        portfolio,
        'react',
        'new_major',
        { version: react.package.latestVersion, previousVersion: null },
        26
      )
    }

    await createEvent(
      portfolio,
      'node-sass',
      'deprecated',
      {
        message:
          portfolio.dependencies.find(({ package: pkg }) => pkg.name === 'node-sass')?.package
            .deprecatedMessage ?? null,
      },
      72,
      true
    )
  }
}
