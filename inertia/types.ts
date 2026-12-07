import { type Data } from '@generated/data'
import { type Link } from '@adonisjs/inertia/react'
import { type ComponentProps, type PropsWithChildren } from 'react'
import { type JSONDataTypes } from '@adonisjs/core/types/transformers'

export type InertiaProps<T extends JSONDataTypes = {}> = PropsWithChildren<Data.SharedProps & T>

/**
 * Nom d'une route nommée côté serveur, utilisable avec le `Link` typé d'Adonis.
 */
export type LinkRoute = NonNullable<ComponentProps<typeof Link>['route']>

/**
 * Bridge the shared props and flash data inferred from the Inertia
 * middleware into the Inertia client, so `usePage().props`, `usePage().flash`,
 * and layout callbacks are typed globally without passing a generic at each
 * call site.
 */
declare module '@inertiajs/core' {
  interface InertiaConfig {
    sharedPageProps: Data.SharedProps
    flashDataType: Data.FlashMessages
  }
}
