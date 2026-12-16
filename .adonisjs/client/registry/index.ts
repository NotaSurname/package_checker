/* eslint-disable prettier/prettier */
import type { AdonisEndpoint } from '@tuyau/core/types'
import type { Registry } from './schema.d.ts'
import type { ApiDefinition } from './tree.d.ts'

export type { Route, Path } from './schema.d.ts'

const placeholder: any = {}

const routes = {
  'home': {
    methods: ["GET","HEAD"],
    pattern: '/',
    tokens: [[0,"/"]],
    types: placeholder as Registry['home']['types'],
  },
  'analyze': {
    methods: ["GET","HEAD"],
    pattern: '/analyze',
    tokens: [[0,"analyze"]],
    types: placeholder as Registry['analyze']['types'],
  },
  'analyze.store': {
    methods: ["POST"],
    pattern: '/analyze',
    tokens: [[0,"analyze"]],
    types: placeholder as Registry['analyze.store']['types'],
  },
  'signup': {
    methods: ["GET","HEAD"],
    pattern: '/signup',
    tokens: [[0,"signup"]],
    types: placeholder as Registry['signup']['types'],
  },
  'new_account.store': {
    methods: ["POST"],
    pattern: '/signup',
    tokens: [[0,"signup"]],
    types: placeholder as Registry['new_account.store']['types'],
  },
  'login': {
    methods: ["GET","HEAD"],
    pattern: '/login',
    tokens: [[0,"login"]],
    types: placeholder as Registry['login']['types'],
  },
  'session.store': {
    methods: ["POST"],
    pattern: '/login',
    tokens: [[0,"login"]],
    types: placeholder as Registry['session.store']['types'],
  },
  'projects.index': {
    methods: ["GET","HEAD"],
    pattern: '/projects',
    tokens: [[0,"projects"]],
    types: placeholder as Registry['projects.index']['types'],
  },
  'projects.create': {
    methods: ["GET","HEAD"],
    pattern: '/projects/create',
    tokens: [[0,"projects"],[0,"create"]],
    types: placeholder as Registry['projects.create']['types'],
  },
  'projects.store': {
    methods: ["POST"],
    pattern: '/projects/create',
    tokens: [[0,"projects"],[0,"create"]],
    types: placeholder as Registry['projects.store']['types'],
  },
  'projects.show': {
    methods: ["GET","HEAD"],
    pattern: '/projects/:uuid',
    tokens: [[0,"projects"],[1,"uuid"]],
    types: placeholder as Registry['projects.show']['types'],
  },
  'projects.rescan': {
    methods: ["POST"],
    pattern: '/projects/:uuid/rescan',
    tokens: [[0,"projects"],[1,"uuid"],[0,"rescan"]],
    types: placeholder as Registry['projects.rescan']['types'],
  },
  'projects.edit': {
    methods: ["GET","HEAD"],
    pattern: '/projects/:uuid/edit',
    tokens: [[0,"projects"],[1,"uuid"],[0,"edit"]],
    types: placeholder as Registry['projects.edit']['types'],
  },
  'projects.update': {
    methods: ["POST"],
    pattern: '/projects/:uuid/edit',
    tokens: [[0,"projects"],[1,"uuid"],[0,"edit"]],
    types: placeholder as Registry['projects.update']['types'],
  },
  'projects.destroy': {
    methods: ["DELETE"],
    pattern: '/projects/:uuid/delete',
    tokens: [[0,"projects"],[1,"uuid"],[0,"delete"]],
    types: placeholder as Registry['projects.destroy']['types'],
  },
  'releases.index': {
    methods: ["GET","HEAD"],
    pattern: '/projects/:uuid/packages/:packageUuid/releases',
    tokens: [[0,"projects"],[1,"uuid"],[0,"packages"],[1,"packageUuid"],[0,"releases"]],
    types: placeholder as Registry['releases.index']['types'],
  },
  'releases.summarize': {
    methods: ["POST"],
    pattern: '/projects/:uuid/releases/:releaseUuid/summary',
    tokens: [[0,"projects"],[1,"uuid"],[0,"releases"],[1,"releaseUuid"],[0,"summary"]],
    types: placeholder as Registry['releases.summarize']['types'],
  },
  'feed': {
    methods: ["GET","HEAD"],
    pattern: '/feed',
    tokens: [[0,"feed"]],
    types: placeholder as Registry['feed']['types'],
  },
  'feed.read_all': {
    methods: ["POST"],
    pattern: '/feed/read-all',
    tokens: [[0,"feed"],[0,"read-all"]],
    types: placeholder as Registry['feed.read_all']['types'],
  },
  'feed.read': {
    methods: ["POST"],
    pattern: '/feed/:uuid/read',
    tokens: [[0,"feed"],[1,"uuid"],[0,"read"]],
    types: placeholder as Registry['feed.read']['types'],
  },
  'account.show': {
    methods: ["GET","HEAD"],
    pattern: '/account',
    tokens: [[0,"account"]],
    types: placeholder as Registry['account.show']['types'],
  },
  'account.profile': {
    methods: ["POST"],
    pattern: '/account/profile',
    tokens: [[0,"account"],[0,"profile"]],
    types: placeholder as Registry['account.profile']['types'],
  },
  'account.password': {
    methods: ["POST"],
    pattern: '/account/password',
    tokens: [[0,"account"],[0,"password"]],
    types: placeholder as Registry['account.password']['types'],
  },
  'account.destroy': {
    methods: ["DELETE"],
    pattern: '/account/delete',
    tokens: [[0,"account"],[0,"delete"]],
    types: placeholder as Registry['account.destroy']['types'],
  },
  'logout': {
    methods: ["POST"],
    pattern: '/logout',
    tokens: [[0,"logout"]],
    types: placeholder as Registry['logout']['types'],
  },
} as const satisfies Record<string, AdonisEndpoint>

export { routes }

export const registry = {
  routes,
  $tree: {} as ApiDefinition,
}

declare module '@tuyau/core/types' {
  export interface UserRegistry {
    routes: typeof routes
    $tree: ApiDefinition
  }
}
