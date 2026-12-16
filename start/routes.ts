/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'
const SessionController = () => import('#controllers/session_controller')
const NewAccountController = () => import('#controllers/new_account_controller')
const ProjectsController = () => import('#controllers/projects_controller')
const AnalysisController = () => import('#controllers/analysis_controller')
const AccountController = () => import('#controllers/account_controller')
const ReleasesController = () => import('#controllers/releases_controller')
const FeedController = () => import('#controllers/feed_controller')

router.where('uuid', router.matchers.uuid())
router.where('packageUuid', router.matchers.uuid())
router.where('releaseUuid', router.matchers.uuid())

router.on('/').renderInertia('home', {}).as('home')
router.get('/analyze', [AnalysisController, 'show']).as('analyze')
router.post('/analyze', [AnalysisController, 'store']).as('analyze.store')

router
  .group(() => {
    router.get('/signup', [NewAccountController, 'create']).as('signup')
    router.post('/signup', [NewAccountController, 'store'])

    router.get('/login', [SessionController, 'create']).as('login')
    router.post('/login', [SessionController, 'store'])
  })
  .use(middleware.guest())

router
  .group(() => {
    router.get('/projects', [ProjectsController, 'index']).as('projects.index')
    router.get('/projects/create', [ProjectsController, 'create']).as('projects.create')
    router.post('/projects/create', [ProjectsController, 'store']).as('projects.store')
    router.get('/projects/:uuid', [ProjectsController, 'show']).as('projects.show')
    router.post('/projects/:uuid/rescan', [ProjectsController, 'rescan']).as('projects.rescan')
    router.get('/projects/:uuid/edit', [ProjectsController, 'edit']).as('projects.edit')
    router.post('/projects/:uuid/edit', [ProjectsController, 'update']).as('projects.update')
    router.delete('/projects/:uuid/delete', [ProjectsController, 'destroy']).as('projects.destroy')

    router
      .get('/projects/:uuid/packages/:packageUuid/releases', [ReleasesController, 'index'])
      .as('releases.index')
    router
      .post('/projects/:uuid/releases/:releaseUuid/summary', [ReleasesController, 'summarize'])
      .as('releases.summarize')

    router.get('/feed', [FeedController, 'index']).as('feed')
    router.post('/feed/read-all', [FeedController, 'markAllRead']).as('feed.read_all')
    router.post('/feed/:uuid/read', [FeedController, 'markRead']).as('feed.read')

    router.get('/account', [AccountController, 'show']).as('account.show')
    router.post('/account/profile', [AccountController, 'updateProfile']).as('account.profile')
    router.post('/account/password', [AccountController, 'updatePassword']).as('account.password')
    router.delete('/account/delete', [AccountController, 'destroy']).as('account.destroy')
    router.post('/logout', [SessionController, 'destroy']).as('logout')
  })
  .use(middleware.auth())
