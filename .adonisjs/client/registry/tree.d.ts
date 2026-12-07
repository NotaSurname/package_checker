/* eslint-disable prettier/prettier */
import type { routes } from './index.ts'

export interface ApiDefinition {
  home: typeof routes['home']
  analyze: typeof routes['analyze'] & {
    store: typeof routes['analyze.store']
  }
  signup: typeof routes['signup']
  newAccount: {
    store: typeof routes['new_account.store']
  }
  login: typeof routes['login']
  session: {
    store: typeof routes['session.store']
  }
  projects: {
    index: typeof routes['projects.index']
  }
  logout: typeof routes['logout']
}
