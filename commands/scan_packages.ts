import { BaseCommand } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'

export default class ScanPackages extends BaseCommand {
  static commandName = 'scan:packages'
  static description =
    'Rafraîchit les packages de tous les projets et crée les événements du feed (à lancer une fois par jour)'

  static options: CommandOptions = {
    startApp: true,
  }

  async run() {
    const { scanAllProjects } = await import('#services/package_watcher')

    this.logger.info('Analyse de tous les projets…')
    const stats = await scanAllProjects()

    this.logger.success(
      `${stats.projects} projet(s) analysé(s), ${stats.events} événement(s) créé(s), ${stats.failed} échec(s)`
    )
    if (stats.failed > 0) this.exitCode = 1
  }
}
