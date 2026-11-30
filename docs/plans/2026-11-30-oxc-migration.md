# Migración a Oxc (oxlint + oxfmt) — plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reemplazar ESLint + Prettier por oxlint + oxfmt en todo el monorepo, adoptando las reglas
de fidechat (estructurales en `warn`) y el orden de imports, como PR apilado sobre #75.

**Architecture:** `.oxlintrc.json` base en la raíz + uno por app que la extiende (kc-theme con
config propia mínima); `.oxfmtrc.json` en la raíz con `sortImports`. Rama `chore/oxc-migration`
sobre `chore/upgrade-deps`, publicada con `gh stack`.

**Tech Stack:** oxlint 1.95.0, oxlint-tsgolint 7.0.2009, oxfmt 0.80.0,
@tanstack/eslint-plugin-query (jsPlugin), turbo, lint-staged, GitHub Actions, gh-stack v0.3.0.

**Spec:** `docs/specs/2026-11-30-oxc-migration-design.md`

## Global Constraints

- Versiones: **oxlint 1.95.0**, **oxfmt 0.80.0**, **oxlint-tsgolint 7.0.2009**; TanStack plugin
  la última que permita el cooldown (`minimumReleaseAge: 2880`, nunca saltarlo).
- TypeScript sigue en `~6.0.3`. No tocar código de runtime de mobile ni el código derivado del
  vendor de kc-theme (fuera de su config de lint).
- Estructurales en `warn`: `complexity`, `max-lines`, `max-nested-callbacks`, `max-depth`. Todo lo
  demás que falle, se corrige en este PR; sin refactors estructurales.
- Formato: `singleQuote`, `trailingComma: "all"`, `printWidth: 120`, `tabWidth: 4`, `semi`,
  `sortImports: true` (grupos por defecto). `apps/kc-theme/**` y `**/routeTree.gen.ts` fuera de oxfmt.
- Reglas de referencia: `Datzu712/fidechat` `apps/api/.oxlintrc.json` (base/restapi) y
  `apps/web/.oxlintrc.json` (dashboard/mobile). Obtener con
  `gh api repos/Datzu712/fidechat/contents/<path> --jq .content | base64 -d`.
- Commits conventional, cortos, en inglés; PR sin footer de Claude Code.
- `pnpm lint` no debe autocorregir (CI); `lint:fix` aparte donde exista hoy.

## Review Focus

1. **Type-aware realmente activo:** un `no-floating-promises` en restapi debe fallar `pnpm lint`
   (hoy es `error` en ESLint). → Task 2, paso de prueba negativa.
2. **Orden de imports exigido en CI:** un import `@/` antes de uno externo debe fallar
   `pnpm format:check`. → Task 4, paso de prueba negativa.
3. **Tests de restapi lintados de verdad:** `apps/restapi/tests/**` debe aparecer en la salida de
   oxlint (hoy no se lintea por el glob `test/`). → Task 2.
4. **kc-theme intacto:** `git diff` de la rama no toca `apps/kc-theme/src/**`. → Task 7.
5. **Hooks de git:** un commit con un `.ts` mal formateado debe quedar formateado por
   lint-staged. → Task 4.

---

### Task 1: Rama apilada y dependencias

**Files:**

- Modify: `package.json`, `apps/dashboard/package.json`, `pnpm-lock.yaml`
- Add: `docs/specs/2026-11-30-oxc-migration-design.md`, `docs/plans/2026-11-30-oxc-migration.md`

**Interfaces:**

- Produces: rama `chore/oxc-migration` encima de `chore/upgrade-deps`, registrada en gh stack.

- [ ] **Step 1:** `git switch chore/upgrade-deps && gh stack init chore/upgrade-deps` (si pide
      trunk: `main`), luego `gh stack add chore/oxc-migration`. Expected: `gh stack view` muestra
      `main ← chore/upgrade-deps ← chore/oxc-migration`.
- [ ] **Step 2:** Commit `docs: add oxc migration design and plan`.
- [ ] **Step 3:** `pnpm add -w -D oxlint@1.95.0 oxlint-tsgolint@7.0.2009 oxfmt@0.80.0` y
      `pnpm --filter @mab/dashboard add -D @tanstack/eslint-plugin-query`. Expected: install OK,
      sin saltarse el cooldown.

### Task 2: oxlint — base, restapi, dashboard, mobile

**Files:**

- Create: `.oxlintrc.json`, `apps/restapi/.oxlintrc.json`, `apps/dashboard/.oxlintrc.json`,
  `apps/mobile/.oxlintrc.json`
- Modify: `package.json` de restapi, dashboard, mobile (scripts `lint`, `lint:fix`)

**Interfaces:**

- Produces: `pnpm --filter <app> lint` = `oxlint` (sin `--fix`); `lint:fix` = `oxlint --fix`.

- [ ] **Step 1:** Raíz `.oxlintrc.json`: plugins `typescript`, `import`, `unicorn`;
      `options.typeAware: true`; reglas core + `typescript/*` + `import/*` de fidechat api que no sean
      de Node/promise; incluye `typescript/no-floating-promises: error`, `no-unsafe-*`,
      `no-misused-promises`, `await-thenable` (como hoy, en `error`); estructurales en `warn`;
      ignores de `eslint.config.js` (`**/dist`, `**/generated`, `**/gen`, `old/**`).
- [ ] **Step 2:** `apps/restapi/.oxlintrc.json`: `extends: ["../../.oxlintrc.json"]`, plugins
      `node`, `promise`, reglas `node/*` y `promise/*` de fidechat api, env `node`; override
      `tests/**`: `typescript/no-unsafe-*` y `typescript/unbound-method` off. Script
      `lint: "oxlint src tests"`.
- [ ] **Step 3:** `apps/dashboard/.oxlintrc.json`: extends base; plugins `react`, `jsx-a11y`;
      reglas react/jsx-a11y/hooks de fidechat web; `jsPlugins: ["@tanstack/eslint-plugin-query"]` +
      sus reglas recomendadas; ignore `src/routeTree.gen.ts`. Script `lint: "oxlint src"`.
- [ ] **Step 4:** `apps/mobile/.oxlintrc.json`: extends base; plugins `react`, `jsx-a11y` como
      dashboard (sin TanStack); `typescript/no-require-imports: off`; ignore `android/**`, `ios/**`.
      Script `lint: "oxlint ."`.
- [ ] **Step 5 (Review Focus 3):** `pnpm --filter @mab/restapi lint` y comprobar que la salida
      incluye archivos de `tests/`. Expected: tests lintados.
- [ ] **Step 6 (Review Focus 1):** agregar temporalmente `Promise.resolve();` suelto en
      `apps/restapi/src/main.ts`, `pnpm --filter @mab/restapi lint`. Expected: falla con
      `no-floating-promises`. Revertir.
- [ ] **Step 7:** Commit `build: lint with oxlint` (configs + scripts + deps; los errores de lint
      existentes se arreglan en Task 6, así que en este commit `lint` puede fallar — anotar en ledger).

### Task 3: Quitar ESLint

**Files:**

- Delete: `eslint.config.js`, `apps/{restapi,dashboard,mobile,kc-theme}/eslint.config.*`
- Modify: `package.json` raíz y de kc-theme/mobile (deps), `pnpm-workspace.yaml` (override
  `@typescript-eslint/utils`), `pnpm-lock.yaml`

- [ ] **Step 1:** Quitar deps: raíz `eslint`, `eslint-config-prettier`, `eslint-plugin-prettier`,
      `typescript-eslint`; kc-theme `@eslint/js`, `eslint`, `eslint-plugin-react-hooks`,
      `eslint-plugin-react-refresh`, `globals`, `typescript-eslint`; mobile `eslint-config-expo`.
      Quitar el override `@typescript-eslint/utils`. (kc-theme recibe su config oxlint en Task 7.)
- [ ] **Step 2:** `pnpm install` y `grep -rE '"(eslint|typescript-eslint|@eslint/js|eslint-[a-z-]+)"' package.json apps/*/package.json`.
      Expected: sin resultados.
- [ ] **Step 3:** Commit `build: drop eslint`.

### Task 4: oxfmt reemplaza a Prettier

**Files:**

- Create: `.oxfmtrc.json`
- Delete: `.prettierrc`, `.prettierignore`
- Modify: `package.json` raíz (scripts `format`, `format:check`, `lint-staged`, deps),
  `.github/workflows/ci.yml` si nombra prettier, `pnpm-lock.yaml`

- [ ] **Step 1:** `.oxfmtrc.json` con los valores de Global Constraints y `ignorePatterns` desde
      `.prettierignore` (incl. `apps/kc-theme/**`, `**/routeTree.gen.ts`, `pnpm-lock.yaml`,
      `**/dist/**`). Partir de `oxfmt --migrate prettier` si existe en 0.80.0.
- [ ] **Step 2:** Scripts: `format: "oxfmt"`, `format:check: "oxfmt --check"`. lint-staged:
      `*.{ts,tsx}` → `["oxlint --fix", "oxfmt"]`; `*.{js,cjs,json,md,yml,yaml}` → `oxfmt` (si oxfmt
      0.80 no formatea algún tipo, quitarlo del glob y anotarlo como ruling). Quitar `prettier`.
- [ ] **Step 3:** Commit `build: format with oxfmt`.
- [ ] **Step 4:** `pnpm format` (reformateo + orden de imports), revisar que no toca
      `apps/kc-theme/`, `pnpm format:check` limpio. Commit `style: reformat with oxfmt`.
- [ ] **Step 5:** Crear `.git-blame-ignore-revs` con el hash del commit de Step 4. Commit
      `chore: ignore oxfmt reformat in blame`.
- [ ] **Step 6 (Review Focus 2):** mover temporalmente un import `@/` antes de uno externo en un
      `.ts` de restapi; `pnpm format:check`. Expected: falla. Revertir.
- [ ] **Step 7 (Review Focus 5):** en un archivo temporal no versionado, comprobar con
      `pnpm exec lint-staged --diff` o un commit de prueba en una rama descartable que lint-staged
      formatea el `.ts`. Expected: archivo queda formateado. Limpiar.

### Task 5: Fix del `rules-of-hooks` del dashboard

**Files:** el archivo que reporte `react/rules-of-hooks` / `react-hooks/rules-of-hooks` en
`apps/dashboard/src`.

- [ ] **Step 1:** `pnpm --filter @mab/dashboard lint` → ubicar la violación.
- [ ] **Step 2:** Corregir moviendo el hook a nivel superior del componente sin cambiar
      comportamiento; `typecheck` + `build` del dashboard verdes.
- [ ] **Step 3:** Commit `fix(dashboard): call hooks unconditionally`.

### Task 6: Corregir errores de lint

**Files:** `apps/restapi/src/**`, `apps/restapi/tests/**`, `apps/dashboard/src/**`,
`apps/mobile/**` según reporte.

- [ ] **Step 1:** `pnpm lint:fix` en cada app (autofix). Revisar el diff: solo cambios mecánicos.
- [ ] **Step 2:** Corregir a mano los errores restantes; ninguno debe requerir refactor
      estructural (si alguno lo requiere: bajar esa regla a `warn` y anotar ruling).
- [ ] **Step 3:** `pnpm lint` (0 errores, warnings permitidos), `pnpm typecheck`, `pnpm build`,
      `pnpm test` con Postgres. Expected: todo verde.
- [ ] **Step 4:** Commits por app: `style(restapi): fix oxlint findings`,
      `style(dashboard): fix oxlint findings`, `style(mobile): fix oxlint findings`.

### Task 7: kc-theme

**Files:**

- Create: `apps/kc-theme/.oxlintrc.json`
- Modify: `apps/kc-theme/package.json` (script `lint`)

- [ ] **Step 1:** Config propia (no extiende la base): plugins `typescript`, `react`; reglas
      equivalentes a `js.recommended` + `tseslint.recommended` + `react-hooks` recommended +
      `react/only-export-components` (react-refresh vite: `allowConstantExport: true`); env browser;
      ignores `dist/**`, `**/*.js`, `src/kc.gen.tsx`. Script `lint: "oxlint src"`.
- [ ] **Step 2:** `pnpm --filter @mab/kc-theme lint`. Expected: 0 errores (el warning de
      `exhaustive-deps` en `Template.tsx` es previo y se mantiene).
- [ ] **Step 3 (Review Focus 4):** `git diff chore/upgrade-deps -- apps/kc-theme/src` vacío.
- [ ] **Step 4:** Commit `build(kc-theme): lint with oxlint`.

### Task 8: Verificación final y publicación

- [ ] **Step 1:** `pnpm install --frozen-lockfile && pnpm build && pnpm typecheck && pnpm test
  && pnpm lint && pnpm format:check`. Expected: verde.
- [ ] **Step 2:** `grep -rE "eslint|prettier" --include=package.json -r . --exclude-dir=node_modules`
      y `.github/` sin referencias activas.
- [ ] **Step 3:** Revisión final de rama (reviewer independiente).
- [ ] **Step 4:** `gh stack submit`; título `chore: migrate eslint and prettier to oxc`;
      descripción en inglés sin footer de Claude Code, con: herramientas/versiones, reglas de
      fidechat adoptadas y cuáles quedan en `warn`, orden de imports, kc-theme, tests de restapi ahora
      lintados, fix de hooks, `.git-blame-ignore-revs`. Verificar en `gh stack view` que #75 queda
      debajo.
