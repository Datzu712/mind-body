# Actualización de dependencias e imágenes — plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Llevar restapi, dashboard, kc-theme, raíz, Dockerfile, compose y CI a Node 26 LTS y a la
última versión (≥ 2 días publicada) de cada dependencia en alcance, mayores incluidas.

**Architecture:** Una rama (`chore/upgrade-deps`), un PR, commits convencionales cortos agrupados
por bloque: infra → restapi (NestJS 12) → restapi (resto) → dashboard → kc-theme → raíz →
verificación final. Cada tarea deja el repo en verde antes de pasar a la siguiente.

**Tech Stack:** pnpm 12 workspaces + turbo, NestJS/Fastify + drizzle + Puppeteer, Vite/React,
keycloakify, Docker (Debian trixie), GitHub Actions.

**Spec:** `docs/specs/2026-11-30-dependency-upgrade-design.md`

## Global Constraints

- Node LTS: **26** (`devEngines` `^26.13.1`, CI `node-version: 26`, `@types/node` `^26`).
- pnpm: **`12.23.0`** en `packageManager`, Dockerfile y CI.
- Cooldown: `minimumReleaseAge: 2880`; `minimumReleaseAgeExclude` eliminado. Nunca saltarse con
  `--config.minimum-release-age=0` ni excepciones nuevas.
- TypeScript: **`~6.0.3`** en raíz, restapi, dashboard y kc-theme. Nunca `typescript@7`.
- **Fuera de alcance, no tocar:** `apps/mobile/**`; `eslint`, `@eslint/js`, `typescript-eslint`,
  `eslint-config-*`, `eslint-plugin-*`, `globals`, `prettier`; el override
  `@typescript-eslint/utils`. Por eso **siempre** `pnpm up --latest <paquetes explícitos>`, nunca
  `pnpm up --latest` sin nombres.
- Dockerfile: `node:26.x.y-trixie-slim@sha256:<digest>` (tag exacto + digest de la manifest list
  multi-arch), una sola referencia para `base` y `runner`.
- Compose prod: `redis:8.x.y-alpine@sha256:<digest>`. Compose local: tags fijos sin digest.
- Postgres **19** (local `19.x-alpine`, CI `postgres:19`); Keycloak **26.8.x**; Mailpit tag fijo.
- Paquete bloqueado por sus dependencias → queda en su última versión de la mayor actual, se
  anota para el PR (archivo de trabajo `/tmp`-free: lista en la descripción del PR); sin overrides.
- `pnpm lint` y `pnpm format:check` siguen en verde; si fallan se ajusta código, no ESLint.
- Pruebas de Docker siempre con `docker compose -p mab-verify ...` (y puertos alternos si los
  normales están ocupados); al final `docker compose -p mab-verify down -v`. Nunca tocar los
  contenedores/volúmenes existentes del usuario.
- Commits: conventional commits en inglés, asunto en minúsculas, ≤ 100 caracteres, un cambio
  lógico por commit. Terminar cada mensaje con la línea
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **Chrome de Puppeteer en la imagen trixie:** `/health/live` no lo ejercita, pero `TseService`
   lanza Chrome en `onModuleInit`. Se espera ver `Browser launched with 3 pages` en los logs del
   contenedor y ningún error de librería compartida. → Task 2 y Task 11.
2. **CORS bajo NestJS 12 + Fastify:** el preflight debe seguir permitiendo `PUT, PATCH, DELETE`
   (fix reciente en `main.ts`). → Task 6, paso de verificación con `curl -X OPTIONS`.
3. **Readiness real contra Redis 8.8 con password y Postgres 19** (ioredis 6, postgres 4):
   `/api/v1/health/ready` debe reportar `db` y cache sanos. → Task 4 y Task 11.
4. **Tema de Keycloak con keycloakify/Babel 8 actualizado:** Keycloak 26.8 debe cargar el jar sin
   errores de provider. → Task 9.
5. **Dashboard en runtime con Vite 8 + router plugin:** `typecheck` no detecta errores de
   generación de rutas ni de bundle; `vite build` + `vite preview` debe servir `/` con 200 y sin
   errores en consola. → Task 8.

---

### Task 1: Rama, spec, Node 26 y pnpm 12 con cooldown de 2 días

**Files:**

- Modify: `package.json` (`devEngines.runtime.version`, `typescript`; `packageManager` ya está en
  `pnpm@12.23.0` sin commitear)
- Modify: `pnpm-workspace.yaml` (`minimumReleaseAge`, `minimumReleaseAgeExclude`)
- Modify: `pnpm-lock.yaml`
- Add: `docs/specs/2026-11-30-dependency-upgrade-design.md`, `docs/plans/2026-11-30-dependency-upgrade.md`

**Interfaces:**

- Produces: workspace en pnpm 12.23.0 + Node 26 con cooldown 2880 que usan todas las tareas.

- [ ] **Step 1:** `git switch -c chore/upgrade-deps` (los cambios sin commitear de `package.json` y
      `pnpm-lock.yaml` viajan a la rama).
- [ ] **Step 2:** Commit `docs: add dependency upgrade design and plan` con los dos documentos.
- [ ] **Step 3:** En `package.json`: `devEngines.runtime.version` → `^26.13.1`; `typescript` →
      `~6.0.3`.
- [ ] **Step 4:** En `pnpm-workspace.yaml`: `minimumReleaseAge: 2880` y borrar la clave
      `minimumReleaseAgeExclude` completa.
- [ ] **Step 5:** `pnpm install` y después `pnpm install --frozen-lockfile`.
      Expected: ambos sin errores; `node -v` dentro de `pnpm exec` reporta `v26.`.
- [ ] **Step 6:** `pnpm build && pnpm typecheck && pnpm test` (con `DATABASE_URL` hacia un Postgres
      disponible, p. ej. el de Task 3 o uno temporal `-p mab-verify`). Expected: todo verde.
- [ ] **Step 7:** Commits: `build: require node 26 lts and pnpm 12` (package.json + lock) y
      `build: enforce a 2-day release cooldown` (pnpm-workspace.yaml).

### Task 2: Dockerfile en Node 26 trixie fijado por digest

**Files:**

- Modify: `apps/restapi/Dockerfile`

**Interfaces:**

- Consumes: pnpm `12.23.0` (Task 1).
- Produces: imagen `mab-restapi` que usan Task 4 y Task 11.

- [ ] **Step 1:** Obtener el último `26.x.y` y su digest:
      `docker buildx imagetools inspect node:26-trixie-slim` (tomar el `Digest:` de la manifest list y
      la versión exacta de `NODE_VERSION` en la config).
- [ ] **Step 2:** Reemplazar `ARG NODE_VERSION=22` por una sola
      `ARG NODE_IMAGE=node:26.x.y-trixie-slim@sha256:<digest>` usada en `FROM ${NODE_IMAGE} AS base` y
      `FROM ${NODE_IMAGE} AS runner`. `PNPM_VERSION=12.23.0`.
- [ ] **Step 3:** Reemplazar `corepack enable && corepack prepare ...` (Node 26 no trae corepack)
      por `npm install -g pnpm@${PNPM_VERSION}`. Revisar que `pnpm deploy --filter=@mab/restapi --prod
  --legacy /app/out` siga siendo válido en pnpm 12 (ajustar flags si cambiaron).
- [ ] **Step 4:** Ajustar la lista apt del runner a nombres de trixie (al menos `libasound2` →
      `libasound2t64`); actualizar comentarios que dicen "bookworm".
- [ ] **Step 5:** `docker build -f apps/restapi/Dockerfile -t mab-restapi:verify .`
      Expected: build OK; `apt-get` sin "Unable to locate package".
- [ ] **Step 6:** Verificar Chrome sin levantar toda la app:
      `docker run --rm --entrypoint node mab-restapi:verify -e "require('puppeteer').launch({headless:true,args:['--no-sandbox','--disable-setuid-sandbox']}).then(async b=>{console.log(await b.version());await b.close()})"`
      Expected: imprime la versión de Chrome, sin errores `error while loading shared libraries`.
- [ ] **Step 7:** Commit `build(restapi): use node 26 trixie image pinned by digest`.

### Task 3: Compose local

**Files:**

- Modify: `docker/local/docker-compose.yml`

- [ ] **Step 1:** Imágenes: `postgres:19.x-alpine`, `redis:8.8.x-alpine` (último parche),
      `quay.io/keycloak/keycloak:26.8.x`, `axllent/mailpit:vX.Y.Z` (último release estable). Revisar
      que el volumen de Postgres siga montado en `/var/lib/postgresql` (layout de 18+).
- [ ] **Step 2:** `docker compose -f docker/local/docker-compose.yml config -q`. Expected: sin salida.
- [ ] **Step 3:** Construir el jar del tema si no existe (`pnpm --filter @mab/kc-theme
  build-keycloak-theme`) y levantar: `docker compose -p mab-verify -f docker/local/docker-compose.yml
  up -d` (con `.env` existente o uno de prueba; puertos alternos si los normales están ocupados).
      Expected: postgres y keycloak `healthy` en `docker compose -p mab-verify ps`; `curl -sf
  localhost:<mailpit-ui>/` → 200; `redis-cli -a mab ping` → `PONG`.
- [ ] **Step 4:** `DATABASE_URL=postgres://mab:mab@localhost:<pg-port>/mab pnpm --filter
  @mab/restapi db:migrate`. Expected: migraciones aplicadas sin error (incluye `uuidv7()`).
- [ ] **Step 5:** Dejar el stack arriba para Task 4; `down -v` al final de Task 4.
- [ ] **Step 6:** Commit `build(docker): bump local compose images` con cuerpo que indique que el
      volumen `postgres_data` de la 18 debe recrearse (`docker compose down -v` en `docker/local`).

### Task 4: Compose prod con Redis fijado por digest

**Files:**

- Modify: `docker/prod/docker-compose.yml`

**Interfaces:**

- Consumes: Dockerfile (Task 2), stack `mab-verify` local (Task 3) como "host" de Postgres/Keycloak.

- [ ] **Step 1:** `docker buildx imagetools inspect redis:8.8-alpine` → `image:
  redis:8.8.x-alpine@sha256:<digest>`.
- [ ] **Step 2:** `docker compose -f docker/prod/docker-compose.yml config -q` con un `.env` de
      prueba en el scratchpad (`--env-file`). Expected: sin salida.
- [ ] **Step 3:** `.env` de prueba: `DATABASE_URL` → Postgres de `mab-verify` vía
      `host.docker.internal`, `KC_PUBLIC_URL`/`KC_HEALTH_URL` → Keycloak de `mab-verify`, secretos
      dummy, `PADRON_FILE` → archivo de prueba con el formato que espera `PadronService` (ver
      `tests/padron.service.spec.ts`). `docker compose -p mab-verify-prod -f docker/prod/docker-compose.yml
  --env-file <scratch>/.env up -d --build`.
- [ ] **Step 4:** Expected: redis y restapi `healthy`; logs con `Browser launched with 3 pages`;
      `curl -sf localhost:<port>/api/v1/health/live` → 200; `/api/v1/health/ready` con db y cache sanos
      (keycloak puede salir degradado por realm dummy).
- [ ] **Step 5:** `down -v` de `mab-verify-prod` y `mab-verify`.
- [ ] **Step 6:** Commit `build(docker): pin prod redis image by digest`.

### Task 5: CI

**Files:**

- Modify: `.github/workflows/ci.yml`

- [ ] **Step 1:** En todos los jobs: `actions/checkout`, `actions/setup-node`, `pnpm/action-setup`
      a su última mayor; `version: 12.23.0`; `node-version: 26`; servicio `postgres:19`.
- [ ] **Step 2:** Validar sintaxis: `docker run --rm -v "$PWD:/repo" -w /repo rhysd/actionlint:latest`.
      Expected: sin errores.
- [ ] **Step 3:** Commit `ci: bump node, pnpm, postgres and actions`.

### Task 6: restapi — NestJS 12

**Files:**

- Modify: `apps/restapi/package.json`, `pnpm-lock.yaml`, y código en `apps/restapi/src/**` que la
  guía de migración v11 → v12 exija.

- [ ] **Step 1:** `pnpm --filter @mab/restapi up --latest @nestjs/common @nestjs/core
  @nestjs/platform-fastify @nestjs/testing @nestjs/cli @nestjs/schematics @nestjs/config
  @nestjs/schedule nestjs-pino` y fijar `typescript` en `~6.0.3`.
- [ ] **Step 2:** Leer la guía oficial de migración a v12 y aplicar los cambios (adapter Fastify,
      `ConfigModule`, `ScheduleModule`, `LoggerModule` de pino).
- [ ] **Step 3:** `pnpm --filter @mab/restapi build && pnpm --filter @mab/restapi typecheck &&
  pnpm --filter @mab/restapi test && pnpm --filter @mab/restapi lint` (test con `DATABASE_URL`).
      Expected: verde, incluida `reservations.integration.spec.ts` (no saltada).
- [ ] **Step 4 (Review Focus 2):** Arrancar la API (`pnpm --filter @mab/restapi dev` con `.env`
      local) y `curl -si -X OPTIONS localhost:3000/api/v1/health -H 'Origin: <CORS_ORIGIN>' -H
  'Access-Control-Request-Method: DELETE'`. Expected: `access-control-allow-methods` incluye
      `PUT`, `PATCH` y `DELETE`.
- [ ] **Step 5:** Commits: `build(restapi): upgrade nestjs to v12` (core + código) y, si es un
      cambio aparte, `build(restapi): upgrade nestjs-pino to v5`.

### Task 7: restapi — resto de dependencias

**Files:**

- Modify: `apps/restapi/package.json`, `pnpm-lock.yaml`, código en `src/**` afectado.

Un commit por grupo; tras cada grupo `build`, `typecheck`, `test`, `lint` de restapi en verde:

- [ ] **Step 1:** `ai` + `@ai-sdk/openai` (código en `modules/agent`, `modules/routines/routines-forge.*`,
      `modules/exercises/exercise-agent-tools.ts`; tests `routines-forge.*.spec.ts`,
      `exercise-agent-search.spec.ts`). Commit `build(restapi): upgrade ai sdk to v7`.
- [ ] **Step 2:** `ioredis` (`infra/database/redis/redis-provider.ts`). Commit
      `build(restapi): upgrade ioredis to v6`.
- [ ] **Step 3:** `postgres` + `drizzle-orm` + `drizzle-kit`. Si drizzle no soporta `postgres` 4:
      dejar `postgres` en `^3` último, anotarlo para el PR. Commit `build(restapi): upgrade postgres
  driver and drizzle`.
- [ ] **Step 4:** `vitest`. Commit `build(restapi): upgrade vitest to v5`.
- [ ] **Step 5:** `@keycloak/keycloak-admin-client` → 26.8.x, `@types/node` → `^26`, y el resto
      (`dotenv`, `jose`, `@fastify/cookie`, `fastify`, `puppeteer`, `@swc/*`, `zod`, `luxon`, `pino-*`,
      etc.) con `up --latest` nombrándolos. Commit `build(restapi): bump remaining dependencies`.

### Task 8: dashboard

**Files:**

- Modify: `apps/dashboard/package.json`, `pnpm-lock.yaml`, `apps/dashboard/vite.config.ts` y
  código en `apps/dashboard/src/**` afectado.

Tras cada grupo: `pnpm --filter @mab/dashboard build && typecheck && lint` en verde.

- [ ] **Step 1:** `vite` + `@vitejs/plugin-react` + `@tanstack/router-plugin` +
      `@tanstack/devtools-vite`. Commit `build(dashboard): upgrade vite to v8`.
- [ ] **Step 2:** `@tanstack/react-table` v9. Commit `build(dashboard): upgrade react-table to v9`.
- [ ] **Step 3:** `motion` v14. Commit `build(dashboard): upgrade motion to v14`.
- [ ] **Step 4:** `@hookform/resolvers` v7 (+ `react-hook-form`). Commit
      `build(dashboard): upgrade hookform resolvers to v7`.
- [ ] **Step 5:** Resto, `@radix-ui/*` manteniendo versión exacta sin `^`, `typescript` → `~6.0.3`,
      `@types/node` → `^26`. Commit `build(dashboard): bump remaining dependencies`.
- [ ] **Step 6 (Review Focus 5):** `pnpm --filter @mab/dashboard build && pnpm --filter
  @mab/dashboard preview`; abrir `/` en el navegador. Expected: 200 y consola sin errores.

### Task 9: kc-theme

**Files:**

- Modify: `apps/kc-theme/package.json`, `pnpm-lock.yaml`, config/código afectado.

- [ ] **Step 1:** `@babel/core` v8 + `@rolldown/plugin-babel` + `babel-plugin-react-compiler`. Si
      keycloakify o el plugin no soportan Babel 8: quedarse en 7, anotarlo. Commit
      `build(kc-theme): upgrade babel to v8`.
- [ ] **Step 2:** Resto (keycloakify, `@keycloakify/login-ui`, storybook, vite, tailwind,
      fontsource…); `radix-ui` de `latest` → `^x.y.z` actual; `typescript` → `~6.0.3`;
      `@types/node` → `^26`. Commit `build(kc-theme): bump remaining dependencies`.
- [ ] **Step 3:** `pnpm --filter @mab/kc-theme build-keycloak-theme && pnpm --filter @mab/kc-theme lint`.
      Expected: genera `dist_keycloak/keycloak-theme-for-kc-all-other-versions.jar`.
- [ ] **Step 4 (Review Focus 4):** Levantar keycloak de `docker/local` con `-p mab-verify`;
      `docker compose -p mab-verify logs keycloak | grep -i error` sin errores del provider del tema;
      `down -v`.

### Task 10: raíz

**Files:**

- Modify: `package.json`, `pnpm-lock.yaml`

- [ ] **Step 1:** `pnpm up -w --latest turbo @commitlint/cli @commitlint/config-conventional husky
  lint-staged`.
- [ ] **Step 2:** `echo "chore: test" | pnpm exec commitlint` → OK; `echo "bad" | pnpm exec
  commitlint` → error. Verificar que el hook de husky corre en el commit.
- [ ] **Step 3:** Commit `build: bump root tooling`.

### Task 11: verificación final y PR

- [ ] **Step 1:** `pnpm install --frozen-lockfile && pnpm build && pnpm typecheck && pnpm test &&
  pnpm lint && pnpm format:check`. Expected: todo verde.
- [ ] **Step 2:** `pnpm -r outdated` (excluyendo mobile y eslint/prettier): solo debe listar lo
      anotado como bloqueado o lo que aún no cumple 2 días.
- [ ] **Step 3 (Review Focus 1 y 3):** Repetir Task 4 Steps 3–5 con la imagen final (ya en NestJS
      12, ioredis 6, postgres 4).
- [ ] **Step 4:** `git diff main --stat -- apps/mobile` vacío y ningún paquete de
      eslint/prettier cambió de versión en los `package.json`.
- [ ] **Step 5:** Pedir confirmación al usuario antes de hacer push; luego push y PR hacia `main`. Descripción: resumen por bloque, paquetes retenidos con
      motivo, aviso de recrear el volumen local de Postgres (incluye realm de Keycloak local), y
      `🤖 Generated with [Claude Code](https://claude.com/claude-code)` al final.
