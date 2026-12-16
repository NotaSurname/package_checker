import '@adonisjs/core/types/http'

type ParamValue = string | number | bigint | boolean

export type ScannedRoutes = {
  ALL: {
    'home': { paramsTuple?: []; params?: {} }
    'analyze': { paramsTuple?: []; params?: {} }
    'analyze.store': { paramsTuple?: []; params?: {} }
    'signup': { paramsTuple?: []; params?: {} }
    'new_account.store': { paramsTuple?: []; params?: {} }
    'login': { paramsTuple?: []; params?: {} }
    'session.store': { paramsTuple?: []; params?: {} }
    'projects.index': { paramsTuple?: []; params?: {} }
    'projects.create': { paramsTuple?: []; params?: {} }
    'projects.store': { paramsTuple?: []; params?: {} }
    'projects.show': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
    'projects.rescan': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
    'projects.edit': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
    'projects.update': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
    'projects.destroy': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
    'releases.index': { paramsTuple: [ParamValue,ParamValue]; params: {'uuid': ParamValue,'packageUuid': ParamValue} }
    'releases.summarize': { paramsTuple: [ParamValue,ParamValue]; params: {'uuid': ParamValue,'releaseUuid': ParamValue} }
    'feed': { paramsTuple?: []; params?: {} }
    'feed.read_all': { paramsTuple?: []; params?: {} }
    'feed.read': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
    'account.show': { paramsTuple?: []; params?: {} }
    'account.profile': { paramsTuple?: []; params?: {} }
    'account.password': { paramsTuple?: []; params?: {} }
    'account.destroy': { paramsTuple?: []; params?: {} }
    'logout': { paramsTuple?: []; params?: {} }
  }
  GET: {
    'home': { paramsTuple?: []; params?: {} }
    'analyze': { paramsTuple?: []; params?: {} }
    'signup': { paramsTuple?: []; params?: {} }
    'login': { paramsTuple?: []; params?: {} }
    'projects.index': { paramsTuple?: []; params?: {} }
    'projects.create': { paramsTuple?: []; params?: {} }
    'projects.show': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
    'projects.edit': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
    'releases.index': { paramsTuple: [ParamValue,ParamValue]; params: {'uuid': ParamValue,'packageUuid': ParamValue} }
    'feed': { paramsTuple?: []; params?: {} }
    'account.show': { paramsTuple?: []; params?: {} }
  }
  HEAD: {
    'home': { paramsTuple?: []; params?: {} }
    'analyze': { paramsTuple?: []; params?: {} }
    'signup': { paramsTuple?: []; params?: {} }
    'login': { paramsTuple?: []; params?: {} }
    'projects.index': { paramsTuple?: []; params?: {} }
    'projects.create': { paramsTuple?: []; params?: {} }
    'projects.show': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
    'projects.edit': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
    'releases.index': { paramsTuple: [ParamValue,ParamValue]; params: {'uuid': ParamValue,'packageUuid': ParamValue} }
    'feed': { paramsTuple?: []; params?: {} }
    'account.show': { paramsTuple?: []; params?: {} }
  }
  POST: {
    'analyze.store': { paramsTuple?: []; params?: {} }
    'new_account.store': { paramsTuple?: []; params?: {} }
    'session.store': { paramsTuple?: []; params?: {} }
    'projects.store': { paramsTuple?: []; params?: {} }
    'projects.rescan': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
    'projects.update': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
    'releases.summarize': { paramsTuple: [ParamValue,ParamValue]; params: {'uuid': ParamValue,'releaseUuid': ParamValue} }
    'feed.read_all': { paramsTuple?: []; params?: {} }
    'feed.read': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
    'account.profile': { paramsTuple?: []; params?: {} }
    'account.password': { paramsTuple?: []; params?: {} }
    'logout': { paramsTuple?: []; params?: {} }
  }
  DELETE: {
    'projects.destroy': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
    'account.destroy': { paramsTuple?: []; params?: {} }
  }
}
declare module '@adonisjs/core/types/http' {
  export interface RoutesList extends ScannedRoutes {}
}