import scheduler from 'adonisjs-scheduler/services/main'

/**
 * Veille quotidienne (MVP §7). Lancer le planificateur avec `node ace scheduler:run`
 * (en parallèle du serveur). La commande peut aussi se lancer à la main.
 */
scheduler.command('scan:packages').dailyAt('03:00').timezone('Europe/Paris').withoutOverlapping()
