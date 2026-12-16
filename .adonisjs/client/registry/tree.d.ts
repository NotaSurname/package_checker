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
    create: typeof routes['projects.create']
    store: typeof routes['projects.store']
    show: typeof routes['projects.show']
    rescan: typeof routes['projects.rescan']
    edit: typeof routes['projects.edit']
    update: typeof routes['projects.update']
    destroy: typeof routes['projects.destroy']
  }
  releases: {
    index: typeof routes['releases.index']
    summarize: typeof routes['releases.summarize']
  }
  feed: typeof routes['feed'] & {
    readAll: typeof routes['feed.read_all']
    read: typeof routes['feed.read']
  }
  account: {
    show: typeof routes['account.show']
    profile: typeof routes['account.profile']
    password: typeof routes['account.password']
    destroy: typeof routes['account.destroy']
  }
  logout: typeof routes['logout']
}
