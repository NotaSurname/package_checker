import { createContext, createElement, Fragment, useContext, useState, type ReactNode } from 'react'
import { IntlMessageFormat } from 'intl-messageformat'

type Messages = Record<string, string>
type Values = Record<string, string | number>
type RichValues = Record<string, string | number | ((chunks: ReactNode[]) => ReactNode)>
type NestedMessages = { [key: string]: string | NestedMessages }

type LocaleContextValue = {
  locale: string
  messages: Messages
  setLocale: (locale: string) => Promise<void>
}

const COOKIE = 'app_locale'
const ONE_YEAR = 60 * 60 * 24 * 365

/**
 * Chaque langue est un chunk Vite à part, chargé à la demande puis mis en cache
 * par le navigateur. Le serveur n'envoie que la langue à utiliser (prop `locale`).
 */
const LOADERS = import.meta.glob<NestedMessages>('../../resources/lang/*/web.json', {
  import: 'default',
})

const cache = new Map<string, Messages>()

function flatten(messages: NestedMessages, prefix = ''): Messages {
  return Object.entries(messages).reduce<Messages>((flat, [key, value]) => {
    const path = `${prefix}${key}`
    return typeof value === 'string'
      ? { ...flat, [path]: value }
      : { ...flat, ...flatten(value, `${path}.`) }
  }, {})
}

/**
 * Les handlers du router (inertia/app.tsx) vivent hors de React : ils lisent
 * la langue courante ici.
 */
let current: { locale: string; messages: Messages } = { locale: 'fr', messages: {} }

/**
 * Charge les textes d'une langue et en fait la langue courante.
 */
export async function loadMessages(locale: string) {
  const messages =
    cache.get(locale) ??
    flatten((await LOADERS[`../../resources/lang/${locale}/web.json`]?.()) ?? {})
  cache.set(locale, messages)
  current = { locale, messages }
  return messages
}

/**
 * Même syntaxe ICU que `i18n.t()` côté serveur. Une clé inconnue est renvoyée telle quelle
 * pour qu'une traduction manquante se voie au lieu d'afficher une chaîne vide.
 */
function format(locale: string, messages: Messages, key: string, values?: Values) {
  const message = messages[key]
  if (message === undefined) return key

  return new IntlMessageFormat(message, locale).format(values) as string
}

export function translate(key: string, values?: Values) {
  return format(current.locale, current.messages, key, values)
}

const LocaleContext = createContext<LocaleContextValue | null>(null)

type ProviderProps = {
  initialLocale: string
  initialMessages: Messages
  children: ReactNode
}

export function LocaleProvider({ initialLocale, initialMessages, children }: ProviderProps) {
  const [state, setState] = useState({ locale: initialLocale, messages: initialMessages })

  /**
   * Le cookie est lu par `detect_user_locale_middleware` : les textes renvoyés par le
   * serveur (flash, validation) passent dans la nouvelle langue dès la requête suivante.
   */
  const setLocale = async (locale: string) => {
    const messages = await loadMessages(locale)
    document.cookie = `${COOKIE}=${locale}; path=/; max-age=${ONE_YEAR}; samesite=lax`
    document.documentElement.lang = locale
    setState({ locale, messages })
  }

  return <LocaleContext.Provider value={{ ...state, setLocale }}>{children}</LocaleContext.Provider>
}

export default function useTranslation() {
  const context = useContext(LocaleContext)
  if (!context) throw new Error('useTranslation must be used inside <LocaleProvider>')

  const { locale, messages, setLocale } = context

  const t = (key: string, values?: Values) => format(locale, messages, key, values)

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

  return { t, rich, locale, setLocale }
}
