# package_checker — Spécification du MVP

> Document de référence pour l'agent IA. Lis-le en entier avant chaque nouvelle tâche.
> En cas de doute sur un comportement, demande plutôt que d'inventer.

## 1. Le produit en une phrase

**package_checker** est une plateforme de veille technologique centrée sur les dépendances : l'utilisateur importe le `package.json` de ses projets et sait en quelques secondes ce qui est obsolète, vulnérable ou abandonné, puis il est tenu informé dans le temps de ce qui change (nouvelles CVE, nouvelles versions majeures, packages dépréciés), avec des résumés IA des changelogs et une action recommandée.

**Cible :** développeurs web (étudiants, juniors, freelances, petites équipes) qui maintiennent plusieurs projets JavaScript/TypeScript.

**Principe clé :** les données (versions, CVE, changelogs) viennent de sources fiables via du code déterministe. L'IA n'est **jamais** la source de vérité : elle sert uniquement à résumer et à expliquer.

## 2. Stack et environnement

| Couche | Choix |
|---|---|
| Framework | AdonisJS v7 (kit React), monolithe |
| Front | React + Inertia (fourni par le kit), Tailwind CSS v4 |
| Base de données | PostgreSQL 17 dans Docker (`docker-compose.yml`), port hôte **54321** |
| ORM / validation | Lucid, VineJS |
| Auth | Session (fournie par le kit) |
| Comparaison de versions | `semver` |
| IA | Groq via le SDK `openai` (API compatible), base URL `https://api.groq.com/openai/v1` |
| Rate limiting | `@adonisjs/limiter` |
| Tests | Japa |

Nom du projet : `package_checker`. Node ≥ 24.

### Variables d'environnement (à ajouter à `.env` et `.env.example`)
```
DB_CONNECTION=pg
DB_HOST=127.0.0.1
DB_PORT=54321
DB_USER=postgres
DB_PASSWORD=postgres
DB_DATABASE=package_checker

GROQ_API_KEY=
GROQ_MODEL=            # nom du modèle, configurable
GITHUB_TOKEN=          # optionnel, augmente le quota de l'API GitHub
```
Ne jamais commiter `.env`. Ne jamais écrire de secret en dur.

## 3. Les trois zones de l'application

### 3.1 Zone publique — Landing page (`/`)
Landing moderne, responsive, avec mode sombre, qui sert aussi de support pour présenter le produit.

Sections dans l'ordre :
1. **Hero** : titre (« Tes dépendances sont-elles à jour et sûres ? »), sous-titre, deux boutons : « Analyser mon package.json » (vers `/analyze`) et « Se connecter ».
2. **Le problème** : 3 points (dépendances qui vieillissent sans qu'on le sache, CVE découvertes après coup, changelogs trop longs à lire).
3. **Comment ça marche** : 3 étapes (importer, analyser, être alerté).
4. **Fonctionnalités** : grille de cartes (score de santé, détection de CVE, versions majeures, résumés IA, feed « Ce qui a changé »).
5. **Aperçu** : une capture ou une maquette statique du dashboard.
6. **CTA final** : « Crée ton compte pour suivre tes projets ».
7. **Footer** : liens, lien vers le dépôt GitHub.

Header : logo, liens d'ancre, « Se connecter » / « Créer un compte » (ou « Mon dashboard » si l'utilisateur est connecté).

### 3.2 Zone démo — Analyse sans compte (`/analyze`)
- L'utilisateur colle le contenu d'un `package.json` ou importe le fichier.
- Validation : JSON valide, 100 Ko max, au moins une dépendance, 200 dépendances max.
- Analyse de `dependencies` et `devDependencies` (voir §5), puis affichage du résultat : score de santé, compteurs, tableau des dépendances trié par urgence, détail des CVE.
- **Rien n'est rattaché à un utilisateur ni sauvegardé comme projet.** Le cache global des packages (table `packages` et tables associées) peut être alimenté.
- **Pas d'appel à Groq en mode démo.** Les résumés IA déjà présents en cache peuvent être affichés, mais aucun nouveau n'est généré.
- Rate limiting par IP : 5 analyses par tranche de 10 minutes. Au-delà, message clair.
- En bas des résultats : « Crée un compte pour suivre ce projet et être alerté des nouvelles failles » (vers `/signup`).
- Bonus si le temps le permet : garder le `package.json` analysé en session pour proposer de l'enregistrer comme projet juste après l'inscription.

### 3.3 Zone connectée — Le produit complet (`/projects/...`)
Accès réservé aux utilisateurs connectés. Un visiteur non connecté est redirigé vers `/login`, puis renvoyé sur la page demandée après connexion. Un utilisateur connecté qui ouvre `/login` ou `/signup` est redirigé vers `/projects`.

**Layout :** sidebar à gauche avec la liste des projets de l'utilisateur, un bouton « + Nouveau projet », un lien « Ce qui a changé » (avec le nombre de non-lus) et le menu du compte. Contenu principal à droite.

**Fonctionnalités :**
1. **Créer un projet** : nom + import du `package.json` (mêmes règles de validation qu'en démo). L'analyse est lancée et l'utilisateur arrive sur la page du projet.
2. **Page projet** (`/projects/:id`) :
  - Score de santé (0–100) et compteurs : vulnérables, majeures en retard, dépréciées, abandonnées, à jour.
  - Tableau des dépendances trié par urgence, avec filtres par statut et un switch dépendances / devDependencies.
  - Date du dernier scan et bouton « Relancer l'analyse » (au maximum 1 fois toutes les 10 minutes par projet).
  - Bouton « Mettre à jour le package.json » (nouvel import qui remplace la liste des dépendances).
3. **Détail d'une dépendance** (panneau latéral ou page) :
  - Version installée, dernière version, date de la dernière publication, statut.
  - Liste des CVE (identifiant, sévérité, résumé, version corrigée, lien vers OSV).
  - Releases entre la version installée et la dernière, avec le changelog brut repliable.
  - **Bouton « Résumer avec l'IA »** : il génère (ou lit depuis le cache) le résumé de la release, les breaking changes et une action recommandée (« Mettre à jour vers X.Y.Z, effort faible / moyen / élevé »).
4. **Feed « Ce qui a changé »** (`/feed`) : liste des événements de tous les projets de l'utilisateur (nouvelle CVE, nouvelle version majeure, package déprécié), du plus récent au plus ancien, avec lu / non lu et « Tout marquer comme lu ».
5. **Supprimer un projet** (avec confirmation).
6. **Compte** : changer de mot de passe, **supprimer son compte et toutes ses données** (RGPD).

Un utilisateur ne voit et ne modifie **que ses propres projets**. Toute requête sur le projet d'un autre utilisateur renvoie une 404.

## 4. Modèle de données

Données globales (partagées entre tous les utilisateurs, servent de cache) :
- `packages` : id, name (unique), ecosystem (`npm`), latest_version, last_published_at, deprecated (bool), deprecated_message, repository_url, last_checked_at, timestamps.
- `releases` : id, package_id, version, is_major (bool), changelog (text, nullable), published_at, timestamps. Unique (package_id, version).
- `vulnerabilities` : id, package_id, osv_id (unique), severity (`critical` | `high` | `moderate` | `low` | `unknown`), affected_ranges (json), fixed_version (nullable), summary, url, timestamps.
- `ai_summaries` : id, release_id (unique), model, summary, breaking_changes (text), recommended_action (text), effort (`low` | `medium` | `high`), timestamps.

Données utilisateur :
- `users` : fournie par le kit.
- `projects` : id, user_id, name, health_score, last_scanned_at, timestamps.
- `project_dependencies` : id, project_id, package_id, version_range, installed_version (nullable), is_dev (bool), status, timestamps. Unique (project_id, package_id, is_dev).
- `events` : id, project_id, package_id, type (`new_cve` | `new_major` | `deprecated`), payload (json), read_at (nullable), created_at.

Toutes les clés étrangères utilisateur ont `ON DELETE CASCADE`, pour que la suppression d'un compte supprime tout.

## 5. Règles métier

### 5.1 Version installée
Sans lockfile, la version installée est estimée avec `semver.minVersion(range)`. Les ranges non supportés (`git+`, `file:`, `link:`, `workspace:`, URL, alias `npm:`) reçoivent le statut `unsupported` et sont exclus du score. C'est une limite connue, à afficher dans l'interface avec une petite info-bulle.

### 5.2 Statut d'une dépendance (par ordre de priorité)
1. `vulnerable` : au moins une CVE affecte la version installée.
2. `deprecated` : le package est marqué déprécié sur npm.
3. `major` : une version majeure plus récente existe.
4. `abandoned` : aucune publication depuis plus de 365 jours.
5. `minor` : une version mineure ou un patch plus récent existe.
6. `ok` : à jour.
7. `unsupported` : voir 5.1.

### 5.3 Score de santé
On part de 100 et on retire, pour chaque dépendance (hors `unsupported`) :
- CVE critical ou high : −20 (une seule fois par dépendance)
- CVE moderate ou low : −8
- deprecated : −10
- major : −6
- abandoned : −5
- minor : −1

Plancher à 0. Les devDependencies comptent pour moitié. Ce calcul est isolé dans un service pur et testé unitairement.

### 5.4 Ordre de tri « par urgence »
vulnerable (critical > high > moderate > low), puis deprecated > major > abandoned > minor > ok > unsupported.

## 6. Sources externes

Seuls ces hôtes peuvent être appelés par le serveur (aucune URL fournie par l'utilisateur n'est jamais requêtée, ce qui écarte le SSRF) :

| Source | Usage | Endpoint |
|---|---|---|
| Registre npm | versions, dates, deprecated, repository | `GET https://registry.npmjs.org/<name>` |
| OSV.dev | vulnérabilités | `POST https://api.osv.dev/v1/querybatch`, puis `GET https://api.osv.dev/v1/vulns/<id>` pour le détail |
| GitHub | releases et changelogs | `GET https://api.github.com/repos/<owner>/<repo>/releases` (le dépôt est déduit du champ `repository` de npm) |
| Groq | résumés IA | SDK `openai` avec `baseURL` Groq, modèle `GROQ_MODEL` |

Règles :
- Timeout de 8 s par appel, 2 retries avec backoff sur les erreurs réseau, 429 et 5xx.
- Un package dont les données datent de moins de 6 h n'est pas re-requêté (cache sur `packages.last_checked_at`).
- Les appels à npm sont parallélisés avec une limite de concurrence (environ 8).
- **Dégradation gracieuse :** si GitHub ou Groq échouent, l'analyse s'affiche quand même, avec un message « Changelog / résumé indisponible pour le moment ». Si npm ou OSV échouent pour un package, ce package est marqué en erreur sans bloquer les autres.
- Groq : on n'envoie que le texte du changelog (tronqué à environ 12 000 caractères), jamais de données utilisateur. Sur une erreur 429, message « Quota IA atteint, réessaie dans quelques minutes ». La réponse est demandée en JSON (`summary`, `breaking_changes`, `recommended_action`, `effort`) et validée avant d'être enregistrée.

## 7. Veille dans le temps : le job quotidien

Une commande Ace `node ace scan:packages`, planifiée une fois par jour :
1. Récupère tous les packages utilisés par au moins un projet.
2. Rafraîchit leurs données (npm, OSV, et GitHub pour les nouvelles releases).
3. Compare l'ancien état avec le nouveau et crée un `event` pour chaque projet concerné quand apparaît une nouvelle CVE qui touche sa version installée, une nouvelle version majeure ou un passage en déprécié.
4. Recalcule les statuts et le score des projets touchés.

Un même événement n'est jamais créé deux fois (vérification avant insertion). La commande peut aussi se lancer à la main, pour la démo.

## 8. Sécurité (obligatoire)
- Secrets uniquement dans `.env`.
- Toutes les entrées passent par VineJS (formulaires et contenu du `package.json`).
- Protection CSRF active (Shield, fourni par le kit).
- Vérification systématique de la propriété des ressources (policy Bouncer ou requêtes filtrées par `user_id`).
- Rate limiting sur `/analyze`, `/login`, `/signup`, sur le bouton « Relancer l'analyse » et sur le bouton « Résumer avec l'IA ».
- Aucun rendu HTML brut des changelogs : ils sont affichés en Markdown assaini, ou en texte.

## 9. Qualité de l'interface
- Chaque écran gère trois états : **chargement** (skeletons), **vide** (message et action, par exemple « Aucun projet, crée ton premier projet ») et **erreur** (message compréhensible, bouton réessayer).
- Responsive (la sidebar se replie sur mobile), mode sombre, contrastes accessibles.
- Toasts pour les confirmations et les erreurs.
- Badges de statut colorés et cohérents partout (même couleur pour un même statut).

## 10. Hors périmètre du MVP (évolutions à mentionner, ne pas développer)
- Connexion à un repo GitHub (OAuth) et lecture des lockfiles.
- Autres écosystèmes (Composer, PyPI…).
- Digest hebdomadaire par mail et notifications push / PWA.
- Application mobile, ou API publique avec access tokens.
- Espaces partagés et équipes.

## 11. Données de démo
Un seeder crée :
- un compte de démo (`demo@package-checker.dev`, mot de passe dans `.env`) ;
- 2 projets avec de vrais `package.json`, choisis pour contenir au moins une dépendance vulnérable, une majeure en retard et une dépréciée ;
- quelques événements dans le feed.

## 12. Méthode de travail pour l'agent
- Avance **par petites tâches** dans l'ordre des phases ci-dessous. Une tâche = un commit clair (format Conventional Commits).
- Avant d'ajouter une dépendance npm qui n'est pas listée ici, **demande d'abord**.
- La logique métier va dans `app/services/` (parsing, analyse, score, clients npm / OSV / GitHub / Groq), **jamais dans les contrôleurs**. Les contrôleurs restent minces.
- Les services purs (statut, score, tri, parsing des ranges) ont des tests Japa.
- TypeScript strict, pas de `any` sans justification.
- Explique brièvement chaque choix non trivial dans la description du commit ou en commentaire.
- Ne modifie pas ce fichier sans qu'on te le demande.

### Phases
1. **Socle** : vérifier le kit, brancher PostgreSQL (Docker, port 54321), Tailwind, layout de base, routes publiques / invitées / connectées avec middlewares.
2. **Modèle de données** : migrations et modèles Lucid du §4, relations, seeder vide.
3. **Moteur d'analyse** : parsing du `package.json`, client npm, client OSV, services statut / score / tri, avec leurs tests.
4. **Démo `/analyze`** : formulaire, validation, résultats, rate limiting.
5. **Zone connectée** : sidebar, CRUD des projets, page projet, détail d'une dépendance.
6. **GitHub et IA** : client releases GitHub, résumés Groq avec cache et gestion des erreurs.
7. **Veille** : commande `scan:packages`, détection des changements, événements, feed.
8. **Landing page** : sections du §3.1, design soigné.
9. **Finitions** : états vides / chargement / erreur, mode sombre, responsive, suppression de compte, seeder de démo, README (installation, configuration, lancement).

## 13. Définition de « terminé » pour le MVP
- [ ] Un visiteur comprend le produit depuis la landing et peut analyser un `package.json` sans compte.
- [ ] Un utilisateur peut s'inscrire, créer un projet, voir son score, ses dépendances triées par urgence et le détail des CVE.
- [ ] Le résumé IA d'une release fonctionne, est mis en cache, et l'app reste utilisable si Groq est indisponible.
- [ ] La commande de scan crée des événements visibles dans le feed.
- [ ] Un utilisateur ne peut pas accéder aux projets d'un autre.
- [ ] Aucun secret dans le dépôt ; `README.md` et `.env.example` à jour.
- [ ] Les tests des services métier passent.
