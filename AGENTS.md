# AGENTS.md

Conventions de code du projet. Elles reprennent la façon dont j'écris mes projets
AdonisJS + Inertia + React (référence : mon projet `portfolio`). Respecte-les pour tout
nouveau code, même si du code existant (généré par le starter kit) fait autrement.

## Stack

- **Backend** : AdonisJS 7 (TypeScript, ESM), Lucid ORM, VineJS, sessions + auth `web`.
- **Frontend** : Inertia + React 19, Tailwind CSS v4 (plugin `@tailwindcss/vite`), `lucide-react` pour les icônes.
- **Outils** : Prettier (`@adonisjs/prettier-config`), ESLint, `npm run typecheck`.
- Les textes visibles par l'utilisateur, les messages flash et les messages de validation sont **en français**.
- Le code (noms de variables, fonctions, fichiers) est **en anglais**.

## Nommage

- Fichiers en `snake_case` : `projects_controller.ts`, `project_card.tsx`, `use_theme.ts`.
- Composants React en `PascalCase`, exportés en `export default function`.
- Constantes de module en `SCREAMING_SNAKE_CASE` : `BASE_STYLES`, `SIZE_STYLES`, `FIELD_ORDER`, `LIMITS`.
- Imports backend via les alias `#controllers/*`, `#models/*`, `#validators/*`, etc. Imports frontend via `~/`.

---

## Backend

### Routes (`start/routes.ts`)

- Les controllers sont **lazy-importés** :
  ```ts
  const ProjectsController = () => import('#controllers/projects_controller')
  ```
- `router.where('uuid', router.matchers.uuid())` en haut du fichier. Les paramètres d'URL s'appellent `:uuid`.
- On nomme les routes avec `.as('...')` en notation pointée : `dashboard.projects`, `dashboard.projects.edit`, `auth.login`.
- Les pages d'admin sont dans un `router.group(...)` avec `.use([middleware.auth(), middleware.admin()])` et `.prefix('/admin/dashboard')`.
- Les URLs suivent ce schéma :
  - `GET /resources` → `show` ou `index` (liste)
  - `GET /resource/create` → `create` (formulaire) / `POST /resource/create` → `store`
  - `GET /resource/:uuid/edit` → `edit` / `POST /resource/:uuid/edit` → `update`
  - `PUT /resource/reorder` → `reorder`
  - `DELETE /resource/:uuid/delete` → `destroy`
- Les routes sensibles (login, contact) reçoivent un middleware de throttle défini dans `start/limiter.ts` (`apiThrottle`).

### Controllers (`app/controllers`)

- Une classe `export default class XxxController`. Les méthodes sont `async` et **déstructurent le `HttpContext`** :
  ```ts
  async store({ request, response }: HttpContext) {
  ```
- Les méthodes vont à l'essentiel, sans couche service tant qu'elle n'est pas nécessaire.
- La validation se fait toujours avec `request.validateUsing(validator)`, en déstructurant directement le résultat :
  ```ts
  const { image, stacks, ...data } = await request.validateUsing(createProjectValidator)
  ```
- Rendu : `return inertia.render('admin/projects', { projects })`. Les chemins de pages sont en `snake_case`.
- Récupération par uuid : `Model.findOrFail(params.uuid)` ou `Model.query().where('uuid', params.uuid).firstOrFail()`.
- Mise à jour : `model.merge(data)` puis `await model.save()`.
- Les écritures multi-tables (modèle + relations) passent par `db.transaction(async (trx) => { ... })`, avec `{ client: trx }` ou `model.useTransaction(trx)`.
- Ordonnancement : un champ `order`, calculé à la création avec
  `const last = await Model.query().orderBy('order', 'desc').first()` puis `(last?.order ?? -1) + 1`.
- Réponses :
  - après create/update : `response.redirect().toRoute('nom.de.route')` ;
  - après delete ou action en modal : `response.redirect().back()`.
- Erreurs métier : `session.flash('error', 'Message en français')` puis `return response.redirect().back()`. On sort tôt avec `return`.
- Le rate limiting métier passe par `limiter.use({ requests, duration })` avec une clé du type `` `login_${request.ip()}_${email}` ``.
- Les erreurs inattendues sont loggées avec `logger.error({ err: error }, 'message')`.

### Validators (`app/validators`)

- Un fichier par ressource (`project.ts`, `user.ts`…). On crée les validators avec `vine.create({...})`.
- Nommage : `xxxValidator`, ou `createXxxValidator` / `updateXxxValidator` quand les règles diffèrent.
- Les champs communs vont dans un objet partagé, réutilisé par spread :
  ```ts
  const projectFields = { title: vine.string().trim().minLength(2).maxLength(255), ... }
  export const createProjectValidator = vine.create({ ...projectFields, image: vine.file(imageRules) })
  export const updateProjectValidator = vine.create({ ...projectFields, image: vine.file(imageRules).optional() })
  ```
- Une règle réutilisée devient une fonction : `const emailRule = () => vine.string().trim().email().toLowerCase().maxLength(255)`.
- Les chaînes ont toujours `.trim()` et des bornes `minLength` / `maxLength` explicites, alignées sur les colonnes de la DB.
- Les tableaux ont `.minLength(1).maxLength(n).distinct()`.
- Le contrôle d'unicité se fait avec `.unique(async (db, value, field) => ...)`. Pour un update, on passe l'uuid via `vine.withMetaData<{ userUuid: string }>()` et `{ meta: { userUuid } }` dans le controller.
- Les **messages sont en français**, via `SimpleMessagesProvider`, déclaré dans une constante puis assigné :
  ```ts
  export const userValidatorMessages = new SimpleMessagesProvider(
    {
      'required': 'Le champ {{ field }} est requis.',
      'minLength': 'Le champ {{ field }} doit contenir au moins {{ min }} caractères.',
      'maxLength': 'Le champ {{ field }} ne doit pas dépasser {{ max }} caractères.',
      'email.unique': 'Cet email est déjà utilisé.',
    },
    { email: 'email', password: 'mot de passe' } // noms de champs en français
  )
  createUserValidator.messagesProvider = userValidatorMessages
  updateUserValidator.messagesProvider = userValidatorMessages
  ```
  Ordre des messages : d'abord les messages génériques par règle, puis ceux propres à un champ (`champ.regle`, `champ.*.regle`).

### Models (`app/models`)

- La clé primaire est un **uuid** : `@column({ isPrimary: true }) declare uuid: string`, assigné dans un hook :
  ```ts
  @beforeCreate()
  static assignUuid(project: Project) {
    project.uuid = randomUUID() // from 'node:crypto'
  }
  ```
- Les colonnes sont en `camelCase` côté modèle et en `snake_case` en DB. Toutes les colonnes ont `declare`.
- Les champs nullables sont typés `string | null`.
- Chaque modèle a `createdAt` / `updatedAt` (`@column.dateTime({ autoCreate: true, autoUpdate: true })`).
- Relations : `@hasMany(() => X, { foreignKey: 'parentUuid' })` / `@belongsTo`. Les types viennent de `@adonisjs/lucid/types/relations`.
- Les petits types d'union sont exportés depuis le modèle : `export type CardSize = 'normal' | 'medium' | 'wide'`.
- Le mot de passe a `@column({ serializeAs: null })`.

### Migrations

- `table.uuid('uuid').primary()` ; les FK sont en `xxx_uuid`.
- Les longueurs sont explicites (`string('title', 255)`), avec `notNullable()` et `defaultTo(...)` quand c'est pertinent.
- `created_at` / `updated_at` sont `notNullable()`.

### Middleware

- Un middleware court qui fait un seul contrôle. Exemple : `admin_middleware` redirige vers `home` si `!auth.user?.isAdmin`.

---

## Frontend

### Arborescence

```
inertia/
  pages/            # pages Inertia (snake_case), ex. admin/projects.tsx, admin/form/project_form.tsx
  ui/components/    # composants réutilisables (button, input, textarea, modal, delete_modal…)
  ui/components/section/<nom>/   # sections d'une page (hero, projects, contact…) et leurs sous-composants
  hooks/            # hooks custom (use_theme.ts)
  types/            # types des données reçues du backend (project.ts → ProjectData)
  css/app.css
```

### Composants

- `export default function Name({ ... }: Props)`. Le type des props est déclaré juste au-dessus : `type Props = { ... }`.
- Les valeurs par défaut sont données dans la déstructuration : `variant = 'primary'`, `fullWidth = true`, `className = ''`.
- On importe les types avec `import type` ou `import { type X }`.
- Les composants d'UI ont des **variantes pilotées par des objets de constantes** de classes Tailwind :
  ```ts
  const BASE_STYLES = 'inline-flex cursor-pointer items-center ... disabled:opacity-50'
  const SIZE_STYLES = { sm: '...', md: '...' }
  const VARIANT_STYLES = { primary: '...', secondary: '...', edit: '...', delete: '...' }

  const classes = `${BASE_STYLES} ${SIZE_STYLES[size]} ${VARIANT_STYLES[variant]} ${fullWidth ? 'w-full' : ''} ${className}`
  ```
  On utilise `Record<Union, string>` quand la clé vient d'un type métier (`SIZE_STYLES: Record<CardSize, string>`).
- Les classes conditionnelles s'écrivent en template literals. On n'utilise ni `clsx` ni `cn`.
- Un composant de champ (`Input`, `Textarea`) inclut son label (`labelPlaceholder`), l'astérisque `required`, l'erreur et un compteur de caractères optionnel (`maxChars`). Les erreurs sont affichées en `text-sm text-red-500` et la bordure passe en `border-red-500`.
- `Button` accepte une prop `link` (il rend alors un `<a>`), `variant`, `size`, `fullWidth`, `disabled`.
- Les modales réutilisent `Modal` (titre, icône, `footer`). Les suppressions passent par `DeleteModal`, avec une config par type dans une constante (`DELETE_TYPES`).
- Les listes vides affichent un placeholder en pointillés : `rounded-lg border border-dashed ... p-6 text-center`.

### Style (Tailwind)

- Tailwind uniquement, directement dans le JSX. Pas de fichiers CSS par composant. `app.css` ne contient que `@import 'tailwindcss'`, la `@custom-variant dark`, quelques variables et keyframes.
- **Mobile-first** : base pour mobile, puis `sm:` / `md:` / `lg:` (`px-4 sm:px-6`, `text-2xl sm:text-3xl`, `flex-col-reverse sm:flex-row`).
- Esthétique sombre et sobre : `bg-neutral-950`, `border-white/10`, `bg-white/5`, `text-stone-200`, `text-stone-200/60` pour le texte secondaire.
- Coins arrondis : `rounded-lg`, `rounded-xl` pour les inputs, `rounded-2xl` pour les cartes de formulaire.
- Les transitions sont discrètes : `transition-colors`, `transition-all`, `hover:bg-white/10`, `hover:opacity-90`.
- Tailles d'icônes dans les boutons : `[&>svg]:size-4`.
- Les boutons ont toujours `cursor-pointer`, et `disabled:cursor-not-allowed disabled:opacity-50`.
- Accessibilité : `aria-label` sur les boutons-icônes, `role="status" aria-live="polite"` sur les messages de statut, `aria-expanded` sur les toggles.

### Thème

- Le dark mode passe par la variante Tailwind `dark:` (déclarée avec `@custom-variant` dans `app.css`).
- Dans ce projet, le thème est stocké dans le cookie `app_theme` et appliqué sur `<html data-theme="...">` côté serveur, donc sans flash au chargement. Le composant `ThemeToggle` met à jour l'attribut et le cookie. Il faut garder ce fonctionnement.

### Pages & formulaires

- Les formulaires utilisent `useForm` d'Inertia : `const { data, setData, post, processing, errors } = useForm({...})`.
- Les valeurs initiales en édition s'écrivent `project?.title ?? ''`. On calcule `const isEdit = !!project`.
- Une même page sert à la création et à l'édition (`admin/form/xxx_form.tsx`). L'URL de soumission dépend de `isEdit`.
- Soumission : `handleSubmit = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); post(url, { preserveScroll: 'errors' }) }`.
- Les limites des champs côté client sont dans une constante `LIMITS`, alignée sur le validator. Les options des radios et selects sont dans des constantes (`CARD_SIZES`).
- Les props de page se lisent avec `usePage().props`, typées avec les types de `~/types`.
- Suppression : `router.delete(url, { preserveScroll: true, onStart, onFinish, onSuccess })`, avec un état `isDeleting`.
- Libellés d'état pendant le traitement : `'Création...'`, `'Enregistrement...'`, `'Suppression…'`, `'Envoi…'`.
- Boutons d'action de formulaire : `flex flex-col-reverse gap-3 sm:flex-row sm:justify-end`, avec Annuler (`secondary`) puis le bouton principal.

---

## Règles générales

- Le code doit rester simple et direct, sans abstraction prématurée.
- On n'ajoute pas de commentaires évidents. Un commentaire ne sert qu'à expliquer un « pourquoi ».
- Avant de terminer une tâche : `npm run typecheck`, puis `npm run lint` si du code a été modifié.
- On ne commit pas sans que je le demande.
