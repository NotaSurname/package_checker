import { createElement, Fragment, type ReactNode } from 'react'
import { usePage } from '@inertiajs/react'
import { IntlMessageFormat } from 'intl-messageformat'

export type Translations = {
  locale: string
  messages: Record<string, string>
}

type Values = Record<string, string | number>
type RichValues = Record<string, string | number | ((chunks: ReactNode[]) => ReactNode)>

/**
 * Même syntaxe ICU que `i18n.t()` côté serveur. Une clé inconnue est renvoyée telle quelle
 * pour qu'une traduction manquante se voie au lieu d'afficher une chaîne vide.
 */
export function translate({ locale, messages }: Translations, key: string, values?: Values) {
  const message = messages[key]
  if (message === undefined) return key

  return new IntlMessageFormat(message, locale).format(values) as string
}

export default function useTranslation() {
  const { props } = usePage()
  const { locale, messages } = props.i18n

  const t = (key: string, values?: Values) => translate(props.i18n, key, values)

  /**
   * Pour les messages avec des balises (`<strong>…</strong>`) : chaque balise est rendue
   * par la fonction du même nom.
   */
  const rich = (key: string, values: RichValues): ReactNode => {
    const message = messages[key]
    if (message === undefined) return key

    const parts = new IntlMessageFormat(message, locale).format<ReactNode>(values)
    return Array.isArray(parts) ? createElement(Fragment, null, ...parts) : parts
  }

  return { t, rich, locale }
}
