# Actualización de dependencias e imágenes — diseño

Fecha: 2026-11-30

## Intención

Llevar el monorepo a lo más reciente: Node a su última LTS, imágenes de Docker a su última
versión estable y todos los paquetes npm en alcance a su última versión publicada, **incluidas
las mayores**. El objetivo es justamente ponerse al día; romper compatibilidad y migrar código
es parte del trabajo, no un motivo para frenar un paquete.

## Alcance

**Dentro**

- `apps/restapi` (NestJS 11 → 12 y todo lo demás).
- `apps/dashboard`.
- `apps/kc-theme`.
- Raíz: `turbo`, `@commitlint/*`, `husky`, `lint-staged`, `packageManager`, `devEngines`.
- `pnpm-workspace.yaml`.
- `apps/restapi/Dockerfile`, `docker/local/docker-compose.yml`, `docker/prod/docker-compose.yml`.
- `.github/workflows/ci.yml`.

**Fuera (no-goals)**

- `apps/mobile` completo (Expo 56 se queda; requiere pruebas más estrictas antes de migrar).
  Tampoco se toca su `engines.node: "22"` (es solo un aviso; no hay `engine-strict`).
- ESLint, Prettier y todo su ecosistema en cualquier `package.json`: `eslint`, `@eslint/js`,
  `typescript-eslint`, `eslint-config-*`, `eslint-plugin-*`, `globals`, `prettier`, y el
  override `@typescript-eslint/utils` del workspace. Se reemplazarán más adelante por oxc.
- TypeScript 7 (ver abajo).

**Anti-goals**

- Dejar `pnpm install --frozen-lockfile`, `build`, `typecheck` o `test` rotos en cualquier app
  en alcance.
- Instalar alguna versión npm publicada hace menos de 2 días.
- Commits gigantes o mezclados que impidan saber qué cambio rompió qué.

## Decisiones tomadas

### Node

- Última LTS: **Node 26** ("Lithium", LTS desde 2026-10-28; v26.13.1 a la fecha).
- `devEngines.runtime.version` en la raíz → `^26.13.1`.
- CI: `node-version: 26` en todos los jobs.
- `@types/node` → `^26` en restapi, dashboard y kc-theme.

### TypeScript: se mantiene en `~6.0.3`

Evaluado: `typescript@7.0.2` (latest) **no expone una API programática estable**; su
`package.json` solo exporta `./unstable/*` (sync/async API, AST). Además:

- `@nestjs/cli@12` depende de `typescript ~6.0.2`.
- `typescript-eslint` (fuera de alcance) exige `typescript <6.1.0`.

Por tanto TypeScript queda en `~6.0.3` en **todo** el monorepo (alinear restapi, dashboard,
kc-theme y raíz al mismo rango; mobile ya está en `~6.0.3`).

### pnpm y política de cooldown

- `packageManager`: `pnpm@12.23.0` (cambio ya presente sin commitear en el working tree; se
  incluye en el commit de infra junto al lockfile regenerado).
- Dockerfile `PNPM_VERSION` y `pnpm/action-setup` del CI → `12.23.0`.
- `minimumReleaseAge: 2880` (2 días) en `pnpm-workspace.yaml`. pnpm aplica la política solo:
  al resolver "latest" elegirá la versión más nueva con ≥ 2 días.
- Vaciar `minimumReleaseAgeExclude`: todas sus entradas son de Expo (mobile) y ya superan los
  2 días, así que no hacen falta.

### Docker

- `apps/restapi/Dockerfile`: `NODE_VERSION=26`, base `node:26-trixie-slim` (la variante
  Debian por defecto de Node 26) en `base` y `runner`.
- **Las imágenes base del Dockerfile se fijan por digest** (requisito del usuario):
  `node:26.x.y-trixie-slim@sha256:<digest>`, con tag exacto + digest (el tag por legibilidad,
  el digest es lo que manda). Mismo digest en `base` y `runner` (una sola ARG/referencia).
  El digest se obtiene del manifest list multi-arch en el momento de implementar.
- `docker/prod/docker-compose.yml`: Redis también fijado por digest
  (`redis:8.x.y-alpine@sha256:<digest>`), mismo criterio. El compose local usa tags fijos sin
  digest.
- Ajustar la lista apt de librerías de Chrome a los nombres de Debian trixie (p. ej.
  `libasound2` → `libasound2t64`; verificar el resto contra trixie).
- Compose (local y prod): Postgres, Redis, Keycloak y Mailpit a su última versión estable con
  **tag fijo** (Mailpit hoy usa `latest` → fijarlo). Mantener la variante `-alpine` donde ya se
  usa. El job de test del CI usa `postgres:18`; subirlo a la misma mayor que compose.
- **Postgres → 19** (`19.x-alpine` en local, `19` en CI). Decisión del usuario: no se
  condiciona a lo que corre el host de producción (Postgres y Keycloak de prod viven fuera del
  repo y se migran por separado).
- Datos locales (decisión de Claude): un volumen `postgres_data` de la 18 no arranca con la 19.
  Se documenta en el commit (y en el PR) que hay que recrear el volumen
  (`docker compose down -v` en `docker/local`); no se añade script de migración, son datos de
  desarrollo. Ojo: ahí vive también la base de Keycloak local (realm incluido).
- Keycloak: si sube de mayor, comprobar que el tema (`kc-theme`, jar
  `keycloak-theme-for-kc-all-other-versions.jar`) y `@keycloak/keycloak-admin-client` siguen
  siendo compatibles; alinear `keycloak-admin-client` con la versión del servidor.

### CI

- Además de Node y pnpm, subir las GitHub Actions (`actions/checkout`, `actions/setup-node`,
  `pnpm/action-setup`) a su última mayor.

### Paquetes npm

Todas las dependencias en alcance van a su latest (respetando el cooldown), mayores incluidas.
Mayores conocidas a la fecha:

| App       | Mayores                                                                                                                                                                                                                                                                      |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| restapi   | `@nestjs/*` 11 → 12 (`common`, `core`, `platform-fastify`, `testing`, `cli`, `schematics`), `@nestjs/config` 4 → 12, `@nestjs/schedule` 6 → 12, `nestjs-pino` 4 → 5, `ai` 6 → 7, `@ai-sdk/openai` 3 → 4, `ioredis` 5 → 6, `postgres` 3 → 4, `vitest` 4 → 5, `dotenv` 17 → 18 |
| dashboard | `vite` 6 → 8, `@vitejs/plugin-react` 4 → 6, `@tanstack/react-table` 8 → 9, `motion` 12 → 14, `@hookform/resolvers` 5 → 7                                                                                                                                                     |
| kc-theme  | `@babel/core` 7 → 8                                                                                                                                                                                                                                                          |

Más todas las menores/parches pendientes (radix, tanstack, tailwind, fontsource, tauri,
storybook, swc, drizzle, etc.).

En kc-theme, `radix-ui: "latest"` → fijar a un rango `^x.y.z` concreto.

Las versiones de `@radix-ui/*` en dashboard están fijadas sin `^`; se actualizan a la última
manteniendo el estilo fijo.

Puntos de riesgo a verificar al migrar (dónde mirar):

- `postgres` 4 ↔ `drizzle-orm` (driver `postgres-js`): `infra/database/pg/drizzle.service.ts`,
  `migrate.ts`, `padron`, `users`, `health`. Si drizzle aún no soporta `postgres` 4, es un
  bloqueo: reportarlo, no forzarlo.
- `ioredis` 6: `infra/database/redis/redis-provider.ts`.
- `ai` 7 / `@ai-sdk/openai` 4: `modules/agent`, `modules/routines/routines-forge.*`,
  `modules/exercises/exercise-agent-tools.ts`.
- NestJS 12: seguir la guía oficial de migración v11 → v12 (Fastify adapter, config, schedule,
  pino).
- `allowBuilds` en `pnpm-workspace.yaml`: revisar si algún paquete nuevo necesita builds.

## Enfoque

Considerados:

1. **Una rama, un PR, un commit por bloque** — elegido. La infra (Node, pnpm, lockfile) es
   compartida; separarla en varios PRs crea dependencias y conflictos de lockfile entre ellos.
   Con commits por bloque, cada fallo queda localizado.
2. Un PR por app — descartado: PRs encadenados y conflictos de lockfile.
3. `pnpm update --latest` de golpe — descartado: si algo falla no se sabe qué lo rompió.

Orden de bloques (cada uno deja el repo verde):

1. Infra: Node 26, pnpm 12, cooldown, Dockerfile, compose, CI.
2. restapi: NestJS 12 y su ecosistema (`@nestjs/*`, `nestjs-pino`).
3. restapi: resto de dependencias.
4. dashboard.
5. kc-theme.
6. Raíz: turbo, commitlint, husky, lint-staged.

Un bloque puede ser varios commits si conviene (p. ej. separar `ai` 7 de `postgres` 4).

## Verificación por bloque

- `pnpm install --frozen-lockfile` limpio.
- `pnpm --filter <app> build`, `typecheck` y `test` (restapi con Postgres disponible, como en
  CI, para que corra la suite de integración de reservas).
- Bloques que tocan la restapi o el Dockerfile: `docker build -f apps/restapi/Dockerfile .` y
  arrancar el contenedor lo suficiente para ver `/api/v1/health/live` OK (Chrome de Puppeteer
  arrancable).
- kc-theme: `build-keycloak-theme` genera el jar.
- Compose (bloque de infra), ambos archivos:
    - `docker compose config` valida sin errores.
    - **Local:** `docker compose up -d` con volúmenes nuevos; postgres, redis y keycloak llegan a
      `healthy` (keycloak con el jar del tema montado y sin errores del provider en logs);
      mailpit responde en su UI; `pnpm --filter @mab/restapi db:migrate` aplica las migraciones
      contra Postgres 19 (incluye `uuidv7()`).
    - **Prod:** `docker compose up -d --build` con un `.env` de prueba (valores dummy, padrón de
      prueba, Postgres/Keycloak locales vía `host.docker.internal`); redis y restapi llegan a
      `healthy` y `/api/v1/health/live` responde OK.
    - Todas estas pruebas con un nombre de proyecto aparte (`docker compose -p mab-verify ...`)
      y puertos alternos si los normales están ocupados, para **no tocar los contenedores ni
      volúmenes existentes del usuario**. Al terminar, `docker compose -p mab-verify down -v`
      borra solo lo de la prueba.

## Commits

- Conventional commits (según `commitlint.config`), en inglés como el historial, cortos y
  directos: un cambio lógico por commit, asunto en minúsculas, ≤ 100 caracteres.
- Ejemplos: `build: bump node to 26 lts`, `build(restapi): upgrade nestjs to v12`,
  `ci: bump pnpm and node versions`, `build(dashboard): upgrade vite to v8`.

## Criterios ante bloqueos (decisión de Claude)

- Si un paquete en alcance no puede subir de mayor porque sus dependencias no lo soportan
  todavía (p. ej. `postgres` 4 con drizzle, `nestjs-pino` 5 con Nest 12, keycloakify con
  Babel 8), se deja en su última versión dentro de la mayor actual, se sigue con el resto y se
  lista en la descripción del PR con el motivo. No se fuerza con overrides.
- Los jobs `lint` y `format` del CI deben seguir en verde. Si una actualización hace saltar
  ESLint, se ajusta el código, no la configuración ni las versiones de ESLint/Prettier.

## Notas para el implementador

- Node 25+ ya no incluye corepack: el `corepack enable` del Dockerfile debe reemplazarse
  (p. ej. `npm i -g pnpm@${PNPM_VERSION}` o instalar corepack explícitamente).
- Keycloak: la última es 26.8.x (misma mayor que hoy); `@keycloak/keycloak-admin-client`
  → 26.8.x.

## Queda a criterio del implementador

- Agrupación exacta de commits dentro de cada bloque.
- Cambios de código necesarios para cada migración, siguiendo las guías oficiales.
- Versiones concretas de imágenes de compose y de actions (las últimas estables a la fecha).
