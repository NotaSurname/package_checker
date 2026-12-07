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

router.on('/').renderInertia('home', {}).as('home')
router.on('/analyze').renderInertia('analyze', {}).as('analyze')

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
    router.post('/logout', [SessionController, 'destroy']).as('logout')
  })
  .use(middleware.auth())
