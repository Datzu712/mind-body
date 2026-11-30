# Migración de ESLint y Prettier a Oxc — diseño (corto)

Fecha: 2026-11-30

## Intención

Reemplazar ESLint + Prettier por el ecosistema Oxc (oxlint + oxfmt) en todo el monorepo, incluido
mobile (solo su configuración de lint), y aprovechar para adoptar el set de reglas de
[fidechat](https://github.com/Datzu712/fidechat) más un orden de imports obligatorio. Va como PR
apilado sobre `chore/upgrade-deps` (#75), publicado con `gh stack`. El diff debe mantenerse
contenido: es un PR de tooling, no de refactors.

## Objetivos / no-objetivos

- **Sí:** oxlint (con reglas type-aware) en raíz, restapi, dashboard, kc-theme y mobile; oxfmt en
  `format`, `format:check`, lint-staged y CI; reglas de fidechat; orden de imports; quitar ESLint,
  Prettier, sus plugins y configs.
- **No:** refactors estructurales (partir archivos, bajar complejidad) — quedan para otro PR;
  tocar el código derivado del vendor en kc-theme.
- **Anti-objetivo:** perder las reglas type-aware actuales (`no-floating-promises`, `no-unsafe-*`,
  `no-misused-promises`, `await-thenable`), o dejar el CI verde sin que el lint corra de verdad.

## Restricciones

- Versiones con cooldown de 2 días: **oxlint 1.95.0**, **oxfmt 0.80.0**, `oxlint-tsgolint`
  7.0.2009; `@tanstack/eslint-plugin-query` en su última versión con ≥ 2 días.
- TypeScript del repo sigue en `~6.0.3`; tsgolint trae su propio motor.
- Commits conventional, cortos; sin footer de Claude Code en el PR.

## Enfoques

1. **Config base en la raíz + `.oxlintrc.json` por app que la extiende** — elegido. Mantiene la
   estructura actual, `lint` por app en turbo con caché, reglas de cada app junto a la app.
2. Una sola config raíz con `overrides` por carpeta — descartado: reglas lejos de cada app.
3. Un solo `oxlint` en la raíz sin lint por app — descartado: rompe `pnpm --filter X lint`.

Rigor de las reglas nuevas (decidido): **A** — reglas de fidechat, con las estructurales en
`warn`; se corrigen todos los errores en este PR. Descartados: todo en `error` con refactors (diff
enorme) y elección regla por regla.

## Diseño

### Lint (oxlint)

- **Raíz `.oxlintrc.json` (base):** reglas core + `typescript` + `import` de
  `fidechat/apps/api/.oxlintrc.json` que no son específicas de Node, `typeAware: true`, ignores
  actuales. Incluye las type-aware de hoy.
- **restapi:** extiende base + plugins `node`, `promise`, `unicorn` y sus reglas de fidechat api.
- **dashboard:** extiende base + `react`, `jsx-a11y`, `unicorn` según `fidechat/apps/web`, y
  `jsPlugins: ["@tanstack/eslint-plugin-query"]` con sus reglas recomendadas.
- **mobile:** extiende base + `react`, `jsx-a11y` como dashboard, sin el plugin de TanStack (se
  aprobó solo para dashboard); `typescript/no-require-imports` off (como hoy).
- **kc-theme:** config propia, equivalente 1:1 a su ESLint actual (recommended + react-hooks +
  react-refresh `only-export-components`), **sin** reglas de fidechat; ignora `src/kc.gen.tsx`;
  los archivos sincronizados por keycloakify ya quedan fuera por `src/.gitignore`.
- **Estructurales en `warn`:** `complexity`, `max-lines`, `max-nested-callbacks`, `max-depth`.
- **Tests de restapi:** se lintean de verdad (hoy el script apunta a `test/`, la carpeta es
  `tests/`). Override para `tests/**`: `no-unsafe-*` y `unbound-method` off.
- Todos los errores restantes se corrigen (autofix primero, luego a mano). El `rules-of-hooks`
  del dashboard es un bug real: se arregla en su propio commit `fix`.
- `lint` de cada app → `oxlint` (type-aware por config); mobile deja `expo lint`.

### Formato (oxfmt)

- `.oxfmtrc.json` raíz desde `.prettierrc` (`singleQuote`, `trailingComma: all`,
  `printWidth: 120`, `tabWidth: 4`, `semi`) + **`sortImports: true`** con los grupos por defecto:
  builtins → externas → internas `@/` → relativas (`../`, `./`) → estilos, una línea entre grupos.
- Ignores de `.prettierignore`, incluido `apps/kc-theme/` (sigue fuera del formato) y
  `**/routeTree.gen.ts`.
- `format`/`format:check` raíz y lint-staged pasan a oxfmt/oxlint; CI conserva los jobs `lint` y
  `format`.

### Commits (orden)

1. oxlint: configs + scripts + deps (con las reglas de fidechat).
2. quitar ESLint (deps, configs, scripts).
3. oxfmt: config + scripts + lint-staged + CI; quitar Prettier.
4. reformateo masivo con oxfmt (incluye ordenar imports).
5. `.git-blame-ignore-revs` con el hash del reformateo.
6. fixes de lint (autofix y manuales), y aparte `fix(dashboard)` del `rules-of-hooks`.

### Stack

`gh stack init chore/upgrade-deps`, `gh stack add chore/oxc-migration`, `gh stack submit`.

## Verificación

- `pnpm lint` corre oxlint en cada app y falla ante un error real (probar con un
  `no-floating-promises` intencional, luego revertir).
- `pnpm format:check` limpio; un import desordenado a propósito lo hace fallar.
- `build`, `typecheck`, `test` siguen verdes.
- Ningún paquete de ESLint/Prettier queda como dependencia directa.

## Queda al implementador

- Reparto exacto de reglas entre base y apps; opciones de cada regla; cómo expresar los ignores.
- Reglas de fidechat sin sentido aquí (p. ej. `jest` env en restapi, que usa vitest): adaptarlas.
