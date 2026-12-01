# Arquitectura por dominios en el dashboard — plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reorganizar `apps/dashboard/src` en `app/` + `features/<dominio>/` + `shared/` con rutas finas, sin cambiar comportamiento ni aspecto.

**Architecture:** Refactor de estructura puro. Primero se convierten todos los imports relativos a `@/`; a partir de ahí cada movimiento es `git mv` + reescritura del especificador exacto en todo `src/`. Cada fase deja typecheck/lint/build en verde y es un commit.

**Tech Stack:** React 19, TanStack Router (file-based, `autoCodeSplitting`), TanStack Query, Vite, shadcn, oxlint/oxfmt, pnpm.

**Spec:** `docs/specs/2026-11-30-dashboard-screaming-architecture-design.md`

## Global Constraints

- Cero cambios de comportamiento o aspecto; ninguna abstracción nueva.
- Rama `refactor/dashboard-screaming-architecture`; conventional commits; un commit por task; footer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Movimientos siempre con `git mv` (conservar historial).
- Archivos y carpetas en kebab-case; componentes exportados en PascalCase.
- Todos los imports con alias `@/`, también dentro de una feature. Nada de `./` ni `../` (excepción: ninguno).
- `src/routes/`, `src/routeTree.gen.ts`, el alias `@/*` → `./src/*` y `publicDir: 'src/public'` no se mueven.
- Las páginas no usan `Route.useParams()`: reciben params como props. Sí pueden usar `useNavigate`/`Link`.
- Las **query keys** conservan exactamente sus valores actuales (solo cambian de archivo).
- Sin regla de lint de dependencias; las direcciones (`routes → app → features → shared`, `shared` nunca importa `features`/`app`, `features` nunca importa `app`/`routes`) son convención y se respetan a mano.

**Verificación estándar** (la llamamos `VERIFY` en cada task), desde la raíz del repo:

```bash
pnpm --filter @mab/dashboard typecheck && pnpm --filter @mab/dashboard lint && pnpm --filter @mab/dashboard build
```

Esperado: los tres terminan con código 0. Además `git diff --stat apps/dashboard/src/routeTree.gen.ts` vacío (las rutas no se mueven).

## Review Focus

1. **Query keys** que cambian de valor al dividir `hooks.ts` → las mutaciones dejan de invalidar listas (la UI no se refresca tras crear/editar). Cada task de feature compara keys antes/después.
2. **Diálogo de sesión expirada** (401 en cualquier query/mutación) deja de abrirse porque el registro del handler se separó del `QueryClient`. Task 3 lo prueba forzando un 401.
3. **Guard de `/dashboard`**: 401 → redirige al login del backend con el path actual; 403 → `/auth/forbidden`. Task 4 prueba ambos.
4. **CSS con efectos laterales** (`globals.css`, `landing.css`) movidos: si un import se pierde, la página compila pero sale sin estilos. Tasks 3 y 10 verifican visualmente `/` y `/dashboard`.
5. **Params de detalle** (`members.$id`, `staff.$id`, `trainers.$id`, `$routineId`) mal cableados a props → ficha vacía o "no encontrado". Tasks 6 y 7 abren una ficha real de cada tipo.

---

### Task 1: Imports relativos → `@/` y helper de movimientos

**Files:**

- Modify: todos los `.ts`/`.tsx` de `apps/dashboard/src` excepto `routeTree.gen.ts`
- Create (scratchpad, no se commitea): `normalize-imports.mjs`, `mv-spec.sh`

**Interfaces:**

- Produces: `mv-spec.sh <old> <new>` — usado por todas las tasks siguientes.

- [ ] **Step 1: Escribir `normalize-imports.mjs`** (en el scratchpad). Recorre `src/**/*.{ts,tsx}` (salvo `routeTree.gen.ts`); para cada especificador entre comillas que empieza por `./` o `../` en `import … from`, `export … from` o `import '…'`, lo resuelve contra el directorio del archivo y lo reemplaza por `@/` + ruta relativa a `src/` (sin cambiar extensión: si el original no tenía, el nuevo tampoco). Escribe el archivo solo si cambió.

- [ ] **Step 2: Ejecutarlo y comprobar que no queda ninguno**

Run: `node <scratchpad>/normalize-imports.mjs apps/dashboard/src && grep -rnE "from '\.{1,2}/|import '\.{1,2}/" apps/dashboard/src --exclude=routeTree.gen.ts`
Expected: grep sin resultados.

- [ ] **Step 3: Escribir `mv-spec.sh`** (scratchpad). Uso: `mv-spec.sh <old> <new>` con rutas relativas a `apps/dashboard/src` (archivo o directorio).

```bash
#!/usr/bin/env bash
set -euo pipefail
cd "$(git rev-parse --show-toplevel)/apps/dashboard/src"
old="$1"; new="$2"
mkdir -p "$(dirname "$new")"
git mv "$old" "$new"
strip() { sed -E 's/\.(tsx?|ts)$//' <<<"$1"; }
o="@/$(strip "$old")"; n="@/$(strip "$new")"
if [ -d "$new" ]; then pat="'$o/"; rep="'$n/"; else pat="'$o'"; rep="'$n'"; fi
grep -rlF --exclude=routeTree.gen.ts "$pat" . | xargs -r sed -i "s#${pat}#${rep}#g"
```

(Incluir la comilla de cierre en archivos evita que `input` reescriba `input-group`.)

- [ ] **Step 4: `VERIFY`** — Expected: verde.

- [ ] **Step 5: Commit**

```bash
git add apps/dashboard/src && git commit -m "refactor(dashboard): use @/ alias for every import"
```

### Task 2: `shared/` y limpieza de código muerto

**Files:**

- Move: `components/ui/` → `shared/ui/`; `lib/utils.ts` → `shared/lib/utils.ts`; `lib/api.ts` → `shared/api/http-client.ts`; `hooks/use-mobile.ts` → `shared/hooks/use-mobile.ts`; `src/shared/components/{page-header,kpi-card,confirm-dialog}.tsx` → `shared/components/`; `src/features/dashboard/users/use-debounced-value.ts` → `shared/hooks/use-debounced-value.ts`; `src/features/dashboard/components/{dashboard-header,command-palette}.tsx` → `shared/components/dashboard-header/`
- Delete: `components/ui/use-mobile.tsx`, `src/shared/lib/mock-data.ts`, `src/shared/lib/tauri-api.ts`, `src/features/dashboard/users/mock-data.ts`, `src/features/dashboard/users/components/user-form.tsx` (sin uso: nadie lo importa, y es el único consumidor del `User` del mock)
- Modify: `apps/dashboard/components.json`

**Interfaces:**

- Produces: `@/shared/ui/*`, `@/shared/lib/utils` (`cn`), `@/shared/api/http-client` (`API_BASE`, `apiFetch<T>(path: string, init?: RequestInit): Promise<T>`, `ApiError`, y temporalmente `getLoginUrl`/`getAccountUrl` hasta Task 4), `@/shared/hooks/use-mobile` (`useIsMobile`), `@/shared/hooks/use-debounced-value` (`useDebouncedValue`), `@/shared/components/dashboard-header/dashboard-header` (`DashboardHeader`, mismas props).

- [ ] **Step 1:** Borrar los cinco archivos muertos con `git rm`; confirmar antes con `grep -rn` que ningún archivo los importa (salvo `tauri-api` → `mock-data`, que se van juntos).
- [ ] **Step 2:** Ejecutar `mv-spec.sh` para cada movimiento de la lista.
- [ ] **Step 3:** `components.json` → `aliases`: `components: @/shared/components`, `utils: @/shared/lib/utils`, `ui: @/shared/ui`, `lib: @/shared/lib`, `hooks: @/shared/hooks`. (`tailwind.css` se actualiza en Task 3.)
- [ ] **Step 4:** `grep -rnE "'@/(components|lib|hooks)/" apps/dashboard/src` → sin resultados.
- [ ] **Step 5: `VERIFY`** — verde.
- [ ] **Step 6: Commit** — `refactor(dashboard): move generic code to shared/ and drop dead files`

### Task 3: `app/` (providers, query client, layout)

**Files:**

- Create: `app/query-client.ts`, `app/providers.tsx`, `app/layouts/dashboard/dashboard-layout.tsx`
- Move: `globals.css` → `app/globals.css`; `src/features/dashboard/components/app-sidebar.tsx` → `app/layouts/dashboard/app-sidebar.tsx`
- Modify: `routes/__root.tsx`, `routes/dashboard/route.tsx`, `main.tsx`, `components.json` (`tailwind.css: src/app/globals.css`)

**Interfaces:**

- Produces:
    - `app/query-client.ts`: `export const queryClient: QueryClient` (mismas opciones y `onError` de 401 que hoy en `__root.tsx`); `export function setSessionExpiredHandler(handler: (() => void) | null): void`.
    - `app/providers.tsx`: `export function Providers({ children }: { children: ReactNode })` — `QueryClientProvider` + `TooltipProvider` + `children` + `SessionExpiredDialog` (estado `open` local, registrado con `setSessionExpiredHandler` en un efecto con cleanup) + `<Toaster position="top-right" />`.
    - `app/layouts/dashboard/dashboard-layout.tsx`: `export function DashboardLayout()` — el cuerpo actual de `DashboardLayout` de `routes/dashboard/route.tsx` (incluido el `key={pathname}` del fade).
- `SessionExpiredDialog` sigue en `components/session-expired-dialog.tsx` hasta Task 4.

- [ ] **Step 1:** Crear `query-client.ts` y `providers.tsx`; `__root.tsx` queda con `createRootRouteWithContext<RouterContext>()({ component: () => <Providers><Outlet /></Providers> })` y su interfaz `RouterContext`.
- [ ] **Step 2:** `main.tsx` importa `queryClient` de `@/app/query-client` y `'@/app/globals.css'`.
- [ ] **Step 3:** Mover `app-sidebar`, crear `dashboard-layout.tsx`; `routes/dashboard/route.tsx` solo conserva `beforeLoad` y `component: DashboardLayout`.
- [ ] **Step 4: `VERIFY`** — verde.
- [ ] **Step 5: Prueba manual** — `pnpm --filter @mab/dashboard dev`, iniciar sesión, abrir `/dashboard`: estilos y sidebar idénticos; navegar entre secciones mantiene el fade. Borrar la cookie de sesión y provocar una query (cambiar de sección): debe abrirse el diálogo de sesión expirada.
- [ ] **Step 6: Commit** — `refactor(dashboard): add app/ shell with providers, query client and layout`

### Task 4: Feature `auth`

**Files:**

- Create: `features/auth/types.ts`, `features/auth/api/auth.ts`, `features/auth/hooks/query-keys.ts`, `features/auth/guards/require-session.ts`, `features/auth/pages/forbidden-page.tsx`
- Move: `hooks/use-auth.ts` → `features/auth/hooks/use-auth.ts`; `components/session-expired-dialog.tsx` → `features/auth/components/session-expired-dialog.tsx`
- Modify: `shared/api/http-client.ts` (quitar `getLoginUrl`/`getAccountUrl`), `routes/dashboard/route.tsx`, `routes/auth/forbidden.tsx`

**Interfaces:**

- Produces:
    - `types.ts`: `AuthUser` (movido de `use-auth.ts`).
    - `api/auth.ts`: `getMe(): Promise<AuthUser>` (`GET /api/v1/auth/me`), `getLoginUrl(redirect = '/dashboard'): string`, `getAccountUrl(): string`.
    - `hooks/query-keys.ts`: `AUTH_QUERY_KEY` (mismo valor).
    - `guards/require-session.ts`: `requireSession(queryClient: QueryClient, pathname: string): Promise<{ user: AuthUser }>` — el cuerpo actual del `beforeLoad` (incluye `ensureQueryData` con `staleTime` 5 min, 401 → `window.location.href = getLoginUrl(pathname)` + `throw redirect({ to: '/' })`, 403 → `throw redirect({ to: '/auth/forbidden' })`, con sus comentarios).
    - `pages/forbidden-page.tsx`: `ForbiddenPage()`.
- `routes/dashboard/route.tsx`: `beforeLoad: ({ context, location }) => requireSession(context.queryClient, location.pathname)`.

- [ ] **Step 1:** Crear/mover los archivos; actualizar consumidores (`app-sidebar`, `providers.tsx`, quien use `getLoginUrl`/`getAccountUrl`).
- [ ] **Step 2: `VERIFY`** — verde.
- [ ] **Step 3: Prueba manual** — sin cookie, abrir `/dashboard/users`: redirige al login del backend con `redirect=/dashboard/users`. Con un usuario sin roles (o forzando 403 en el devtools): termina en `/auth/forbidden` con la misma página de hoy.
- [ ] **Step 4: Commit** — `refactor(dashboard): move auth into features/auth`

### Tasks 5–9: una feature por task

Patrón común (cada task lo aplica a su feature; `F` = `src/features/dashboard/<feature>`):

1. Antes de tocar nada, guardar las query keys: `grep -n "Keys = {" -A8 F/hooks.ts > <scratchpad>/<feature>-keys-before.txt`.
2. `mv-spec.sh` de `F/components/*` → `features/<feature>/components/*` (renombrando a kebab-case cuando haga falta), `types.ts`, `utils.ts`/constantes → `lib/`.
3. Dividir `F/hooks.ts` en `hooks/query-keys.ts` + los archivos de hooks indicados, y mover las llamadas `apiFetch` de cada `queryFn`/`mutationFn` a funciones en `api/`. Los hooks llaman a `api/`; los hooks no importan `apiFetch`.
4. Extraer el cuerpo de cada ruta a `pages/`; la ruta queda en `createFileRoute(...)({ component })` y, si hay params, un componente de 3 líneas que lee `Route.useParams()` y pasa props.
5. Verificar keys: las mismas claves y valores que en el archivo guardado en (1).
6. `VERIFY`, prueba manual indicada, commit `refactor(dashboard): move <feature> into features/<feature>`.

La agrupación de hooks sigue a fidechat: **un archivo por asunto** (consultas de un recurso, sus mutaciones), no un archivo por función.

### Task 5: `exercises`

- `api/exercises.ts`: las tres llamadas de `hooks.ts` (lista con filtros, detalle, facets).
- `hooks/query-keys.ts` (`exerciseKeys`), `hooks/use-exercises.ts` (`useExercises`, `useExercise`, `useExerciseFacets`).
- `lib/exercise-labels.ts` (`bodyPartLabel`, `equipmentLabel`, `targetLabel`).
- `components/exercises-page.tsx` → `pages/exercises-page.tsx` (`ExercisesPage`); `routes/dashboard/exercises.tsx` ya es fino, solo cambia el import.
- Manual: `/dashboard/exercises` — buscar, filtrar, abrir el detalle de un ejercicio.

### Task 6: `users`

- `types.ts` suma `UsersFilters`, `TsePersonData`.
- `api/`: `users.ts` (lista, detalle, crear, actualizar), `profiles.ts` (crear perfil, actualizar member/trainer/staff), `tse.ts` (consulta por cédula), `member-progress.ts` (medidas, resumen, actividad), `memberships.ts` (listar, crear, cancelar).
- `hooks/`: `query-keys.ts` (`userKeys`, `memberProgressKeys`, `membershipKeys`), `use-users.ts` (`useUsers`, `useUser`), `use-user-mutations.ts` (`useCreateUser`, `useUpdateUser`, `useCreateProfile`, `useUpdateMemberProfile`, `useUpdateTrainerProfile`, `useUpdateStaffProfile`), `use-tse-lookup.ts`, `use-member-progress.ts` (`useMemberMeasurements`, `useMemberMeasurementSummary`, `useMemberActivity`), `use-memberships.ts` (`useMemberships`, `useCreateMembership`, `useCancelMembership`).
- `lib/`: `utils.ts` → `lib/mismatch.ts` (`hasMismatch`); `countActiveFilters` y `toApiFilters` de `routes/dashboard/users/index.tsx` → `lib/filters.ts`.
- `components/progress/` se mueve tal cual.
- `pages/`: `users-page.tsx` (`UsersPage()`), `member-detail-page.tsx` (`MemberDetailPage({ id }: { id: string })`), `staff-detail-page.tsx` (`StaffDetailPage({ id })`), `trainer-detail-page.tsx` (`TrainerDetailPage({ id })`). La función `crumbs` repetida en las tres fichas puede quedar en cada página (no es parte de este refactor unificarla).
- `routes/dashboard/users.tsx` (layout con `<Outlet/>`) no cambia.
- Manual: lista con filtros y orden; crear usuario; abrir una ficha de miembro, una de entrenador y una de staff; pestaña de progreso de un miembro; renovar membresía.

### Task 7: `routines`

- `types.ts` suma `AssignedMember` y los tipos exportados de `use-forge-chat.ts` (`ForgeTurnMeta`, `ForgeMessage`, `ForgeSessionUsage`, `ForgeChat`) y `use-forge-activity.ts` (`ForgeActivityView`).
- `api/routines.ts` (CRUD, ejercicios de la rutina, asignaciones); `api/forge.ts` (`getForgeHistory(routineId)`, `clearForgeHistory(routineId)`). El streaming de `use-forge-chat` sigue en el hook usando `API_BASE`.
- `hooks/`: `query-keys.ts` (`routineKeys`), `use-routines.ts` (`useRoutines`, `useRoutine`), `use-routine-mutations.ts` (`useCreateRoutine`, `useUpdateRoutine`, `useDeleteRoutine`), `use-routine-exercises.ts` (`useAddExercise`, `useUpdateExerciseItem`, `useRemoveExerciseItem`, `useReorderExercises`), `use-routine-assignments.ts` (`useAssignedMembers`, `useAssignRoutine`), `use-forge-chat.ts`, `use-forge-activity.ts`.
- `lib/forge-activity.ts` (movido tal cual).
- `pages/routines-page.tsx` (`RoutinesPage()`; `ArchiveRunner` → `components/archive-runner.tsx`), `pages/routine-builder-page.tsx` (`RoutineBuilderPage({ routineId }: { routineId: string })`; `useIsDesktop` queda privado en la página).
- Manual: lista, crear, abrir el editor de una rutina existente, añadir/reordenar un ejercicio, enviar un mensaje a Forge, asignar a un miembro, archivar.

### Task 8: `reservations` (incluye clases)

- Renombres: `ClassFormDialog` → `class-form-dialog.tsx`, `ClassManagementTab` → `class-management-tab.tsx`, `ClassStatusBadge` → `class-status-badge.tsx`, `MoveSessionDialog` → `move-session-dialog.tsx`, `RescheduleDialog` → `reschedule-dialog.tsx`, `ReservationActions` → `reservation-actions.tsx`, `SessionCard` → `session-card.tsx`, `SessionDetailSheet` → `session-detail-sheet.tsx`, `WeekCalendarTab` → `week-calendar-tab.tsx`.
- `api.ts` se divide: `api/wire.ts` (interfaces `Api*` y funciones de mapeo), `api/classes.ts` (`fetchClasses`, `fetchTrainers`, `createClass`, `updateClass`, `setClassStatus`, `deleteClass`), `api/sessions.ts` (`fetchSessions`, `fetchSession`, `moveSession`, `cancelSession`, `fetchRescheduleOptions`), `api/reservations.ts` (`fetchSessionReservations`, `cancelReservation`, `rescheduleReservation`, `markAttendance`). Firmas sin cambios.
- `hooks/`: `query-keys.ts` (`reservationKeys`), `use-classes.ts` (`useGymClasses`, `useTrainers`, `useCreateClass`, `useUpdateClass`, `useSetClassStatus`, `useDeleteClass`), `use-sessions.ts` (`useWeekSessions`, `useSession`, `useMoveSession`, `useCancelSession`, `useRescheduleOptions`), `use-reservations.ts` (`useSessionReservations`, `useCancelReservation`, `useRescheduleReservation`, `useMarkAttendance`).
- `utils.ts` → `lib/schedule.ts`.
- `pages/reservations-page.tsx` (`ReservationsPage()`), `pages/classes-page.tsx` (`ClassesPage()`).
- Manual: `/dashboard/reservations` — cambiar de semana, abrir una sesión, mover y cancelar; `/dashboard/classes` — crear, editar, desactivar una clase.

### Task 9: `stats` (home del dashboard)

- `api/stats.ts` (overview, tendencia, clases populares, reservas recientes); `hooks/query-keys.ts` (`statsKeys`), `hooks/use-stats.ts` (los cuatro hooks); `types.ts`.
- `src/features/dashboard/components/{activity-feed,dashboard-charts,quick-actions}.tsx` → `features/stats/components/`.
- `pages/home-page.tsx` (`HomePage()`, con la constante `KPIS`).
- Manual: `/dashboard` — KPIs, gráficas, actividad reciente y accesos rápidos.

### Task 10: `landing` y cierre

**Files:**

- Move: `src/features/landing/` → `features/landing/` (con `landing.css`)
- Create: `features/landing/pages/landing-page.tsx` (`LandingPage()` + `HERO_FACTS`, `APP_FEATURES`, `TRUST`, `goToLogin`, e `import '@/features/landing/landing.css'`)
- Modify: `routes/index.tsx`, `routes/playground.tsx` (solo imports, si no se actualizaron ya)
- Delete: `src/src/` (debe estar vacío)

- [ ] **Step 1:** Mover y extraer la página; la ruta `/` queda fina. Actualizar el comentario de `landing.css` que menciona `src/routes/index.tsx`.
- [ ] **Step 2:** Confirmar que `src/src` está vacío y borrarlo; `grep -rnE "'@/src/|'@/(components|lib|hooks)/|from '\.{1,2}/" apps/dashboard/src --exclude=routeTree.gen.ts` sin resultados.
- [ ] **Step 3:** Comprobar que cada archivo de `routes/` tiene menos de ~20 líneas, excepto `playground.tsx`.
- [ ] **Step 4: `VERIFY`** — verde.
- [ ] **Step 5: Prueba manual completa** — `/` (estilos y animaciones de la landing), `/auth/forbidden`, `/playground`, y un recorrido rápido por todas las secciones del dashboard.
- [ ] **Step 6: Commit** — `refactor(dashboard): move landing into features and remove src/src`
