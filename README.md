# package_checker

Veille technologique centrée sur les dépendances npm. Importe le `package.json` d'un projet : tu sais en quelques secondes ce qui est vulnérable, obsolète, déprécié ou abandonné, puis tu es prévenu quand ça change (nouvelle CVE, nouvelle version majeure, package déprécié), avec des résumés IA des changelogs.

Les données viennent de sources fiables (registre npm, OSV.dev, GitHub). L'IA (Groq) sert uniquement à résumer les changelogs, jamais à décider d'un statut.

## Stack

- AdonisJS 7 (monolithe), Inertia + React 19, Tailwind CSS v4
- PostgreSQL 17 (Docker), Lucid, VineJS
- Groq via le SDK `openai`, planification avec `adonisjs-scheduler`
- Tests avec Japa

## Prérequis

- Node.js 24 ou plus
- Docker (pour PostgreSQL)

## Installation

```bash
git clone git@github.com:NotaSurname/package_checker.git
cd package_checker
npm install
cp .env.example .env
node ace generate:key
```

Complète ensuite `.env` (voir la section suivante), puis :

```bash
docker compose up -d                 # PostgreSQL sur le port 54321
node ace migration:run
node ace db:seed                     # facultatif : compte et projets de démo (connexion internet requise)
```

## Configuration

| Variable        | Rôle                                                                                          |
| --------------- | --------------------------------------------------------------------------------------------- |
| `DB_*`          | Connexion PostgreSQL. Les valeurs par défaut correspondent à `docker-compose.yml`.            |
| `GROQ_API_KEY`  | Clé Groq pour les résumés IA. Sans elle, l'app fonctionne et affiche « Résumé indisponible ». |
| `GROQ_MODEL`    | Modèle Groq utilisé (par défaut `openai/gpt-oss-120b`).                                       |
| `GITHUB_TOKEN`  | Facultatif. Augmente le quota de l'API GitHub (60 requêtes par heure sans jeton).             |
| `DEMO_PASSWORD` | Mot de passe du compte de démo créé par le seeder (8 caractères minimum).                     |

Ne commite jamais `.env`.

## Lancement

```bash
npm run dev          # serveur sur http://localhost:3333
npm run scheduler    # dans un second terminal : lance la veille quotidienne (3 h, heure de Paris)
```

La veille peut aussi être lancée à la main, par exemple pour une démo :

```bash
node ace scan:packages
```

Elle réanalyse tous les projets et crée un événement dans le feed « Ce qui a changé » pour chaque nouvelle faille, nouvelle version majeure ou dépréciation.

### Compte de démo

Après `node ace db:seed`, connecte-toi avec `demo@package-checker.dev` et le mot de passe défini dans `DEMO_PASSWORD`. Le compte contient deux projets réels (une API Express et un front React) et quelques événements dans le feed. Relancer le seeder recrée le compte.

## Tests

Les tests fonctionnels utilisent une base dédiée, `package_checker_test` (voir `.env.test`). Crée-la une fois :

```bash
docker exec package_checker_db createdb -U postgres package_checker_test
```

Puis :

```bash
npm test             # tests unitaires et fonctionnels
npm run typecheck
npm run lint
```

## Fonctionnement

- **Sans compte** (`/analyze`) : analyse ponctuelle d'un `package.json`, rien n'est enregistré. 5 analyses par tranche de 10 minutes et par IP.
- **Avec un compte** (`/projects`) : projets enregistrés, score de santé, dépendances triées par urgence, détail d'une dépendance (failles, releases, résumé IA), feed des changements, gestion du compte (mot de passe, suppression de toutes les données).

Le code métier est dans `app/services/` :

| Fichier                                                                | Rôle                                                                       |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `dependency_rules.ts`                                                  | Règles pures : version installée, statut, score, tri par urgence (testées) |
| `npm_client.ts`, `osv_client.ts`, `github_client.ts`, `groq_client.ts` | Clients des sources externes (timeout 8 s, retries)                        |
| `package_analyzer.ts`                                                  | Analyse d'un `package.json` (cache npm de 6 h)                             |
| `project_scanner.ts`, `project_report.ts`                              | Enregistrement et relecture d'un projet                                    |
| `release_service.ts`                                                   | Releases GitHub et résumés IA, mis en cache                                |
| `package_watcher.ts`                                                   | Veille quotidienne et détection des changements                            |

## Limites connues

- Sans lockfile, la version installée est estimée avec la plus petite version qui satisfait la plage semver. Les sources git, fichiers locaux, URL et alias `npm:` sont marqués « non supportés » et exclus du score.
- Seules les 100 dernières releases GitHub d'un dépôt sont lues.
- Un identifiant OSV est unique en base : une faille commune à deux packages n'est rattachée qu'au dernier analysé.

## Évolutions possibles (hors MVP)

- Connexion à un dépôt GitHub (OAuth) et lecture des lockfiles
- Autres écosystèmes (Composer, PyPI…)
- Digest hebdomadaire par mail, notifications push
- API publique, espaces d'équipe
