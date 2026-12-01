# Arquitectura por dominios (screaming architecture) en el dashboard — diseño

Fecha: 2026-11-30

## Intención

Reorganizar `apps/dashboard/src` siguiendo el modelo de `fidechat/apps/web`, para que el proyecto se
pueda **leer siguiendo los imports**: abres el punto de entrada y, de import en import, llegas a
cualquier página, componente o hook sin buscar a ciegas. Cada tipo de archivo tiene un único lugar,
y los nombres de carpeta dicen de qué trata la app (usuarios, reservas, rutinas…), no qué tipo de
archivo contienen.

Estado actual que lo impide:

- Hay una carpeta `src/src/` duplicada (imports `@/src/features/...`) que convive con las carpetas
  por tipo de arriba (`components/`, `hooks/`, `lib/`).
- `features/dashboard/` no es un dominio: esconde a users, reservations, routines, exercises y
  stats, y mezcla la estructura de la app (sidebar, header, command palette) con los dominios.
- Cada feature tiene archivos planos (`hooks.ts`, `types.ts`, `utils.ts`) que crecen sin límite. La
  capa de datos es inconsistente: `reservations/api.ts` separa HTTP y mapeo, pero `users/hooks.ts`
  llama a `apiFetch` dentro de cada `queryFn`.
- Las rutas tienen lógica de página: `routes/index.tsx` (295 líneas), `routines/$routineId.tsx`
  (207), `routines/index.tsx` (194), `users/index.tsx` (187). `__root.tsx` define el `QueryClient`,
  y `dashboard/route.tsx` contiene el guard de autenticación.
- Hay nombres mezclados (`reservations/components/ClassFormDialog.tsx` en PascalCase; el resto en
  kebab-case), duplicados y código muerto (ver la tabla de mapeo).

## Objetivos / no-objetivos / anti-objetivos

- **Sí:** la estructura `app/` + `features/<dominio>/` + `shared/` descrita abajo; rutas finas;
  todo en kebab-case; un hook por archivo; capa `api/` por feature; eliminar `src/src`, los
  duplicados y el código muerto; actualizar `components.json` para que `shadcn add` escriba en el
  sitio nuevo.
- **No:** mobile (se hará después con el mismo patrón); crear `packages/shared` para compartir código
  entre apps (`exercise-labels.ts` está duplicado en las dos apps y queda anotado para entonces);
  añadir tests; cambiar la librería de router o de datos; rediseñar componentes.
- **Anti-objetivo:** cambiar comportamiento o aspecto. Es un refactor de estructura puro: la app
  debe verse y funcionar igual, ruta por ruta. Tampoco se buscan capas de abstracción nuevas (no se
  copia la interfaz `shared/backend` de fidechat, que existe por su modo sin servidor).

## Restricciones

- TanStack Router usa ruteo por archivos: `src/routes/` y `src/routeTree.gen.ts` se quedan donde
  están, y el árbol se regenera con el plugin de Vite.
- El alias `@/*` → `./src/*` se mantiene (en `tsconfig.json` y `vite.config.ts`).
- `publicDir: 'src/public'` se mantiene.
- Los movimientos se hacen con `git mv` para conservar el historial de cada archivo.
- Conventional commits y verificación con `pnpm --filter @mab/dashboard typecheck`, `lint` y
  `build` al final de cada fase.

## Enfoques considerados

- **A. Rutas finas que delegan en features (elegido).** `routes/` sigue siendo el mapa (ruteo por
  archivos), pero cada archivo de ruta solo declara la ruta, sus guards y la página que monta.
  Conserva el árbol tipado y es el recorrido más directo: ruta → página → componentes/hooks.
- **B. Router en código (`app/router.tsx` como fidechat).** Tendría el mapa completo en un archivo,
  pero obliga a abandonar el ruteo por archivos de TanStack y añade código repetitivo. Descartado.
- **C. A, más un `index.ts` público por feature.** Oculta las piezas internas de cada feature, pero
  añade un salto extra al navegar (ruta → index → archivo), justo lo contrario del objetivo, y
  fidechat no lo hace. Descartado.

## Diseño

### Árbol objetivo

```
src/
├── main.tsx                 ← punto de entrada: crea el router y monta <App/>
├── routeTree.gen.ts         ← generado
├── routes/                  ← solo declaración de rutas (ver "Rutas finas")
├── app/
│   ├── providers.tsx        ← QueryClientProvider, TooltipProvider, Toaster, SessionExpiredDialog
│   ├── query-client.ts      ← QueryClient + detección de 401 (hoy en __root.tsx)
│   ├── globals.css
│   └── layouts/
│       └── dashboard/
│           ├── dashboard-layout.tsx   ← SidebarProvider + AppSidebar + fade por ruta
│           └── app-sidebar.tsx
├── features/
│   ├── auth/
│   │   ├── api/auth.ts                ← getMe, getLoginUrl, getAccountUrl
│   │   ├── hooks/use-auth.ts
│   │   ├── guards/require-session.ts  ← lógica del beforeLoad de /dashboard (401 → login, 403 → forbidden)
│   │   ├── components/session-expired-dialog.tsx
│   │   └── pages/forbidden-page.tsx
│   ├── landing/        {components/, pages/landing-page.tsx, landing.css}
│   ├── stats/          {api/, hooks/, components/ (activity-feed, dashboard-charts, quick-actions), pages/home-page.tsx, types.ts}
│   ├── users/          {api/, hooks/, components/ (+ progress/), pages/, lib/, types.ts}
│   ├── reservations/   {api/, hooks/, components/, pages/ (reservations-page, classes-page), lib/, types.ts}
│   ├── routines/       {api/, hooks/ (+ use-forge-chat, use-forge-activity), components/, pages/, lib/ (forge-activity), types.ts}
│   └── exercises/      {api/, hooks/, components/, pages/exercises-page.tsx, lib/exercise-labels.ts, types.ts}
└── shared/
    ├── ui/             ← todo lo que hoy es components/ui (shadcn)
    ├── components/     ← page-header, kpi-card, confirm-dialog,
    │                     dashboard-header/ (dashboard-header.tsx + command-palette.tsx)
    ├── hooks/          ← use-mobile, use-debounced-value
    ├── api/            ← http-client.ts (apiFetch, ApiError, API_BASE)
    └── lib/utils.ts
```

### Convenciones de cada feature

Todas las features tienen las mismas subcarpetas; si una no necesita alguna, no la crea.

| Carpeta       | Contenido                                                                                                              | Puede importar                                                                 |
| ------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `pages/`      | Un componente por página; recibe los parámetros de la ruta como props                                                  | todo lo de su feature, `shared/`                                               |
| `components/` | UI del dominio                                                                                                         | `hooks/`, `lib/`, `types.ts` de su feature, `shared/`                          |
| `hooks/`      | `use-<algo>.ts`, uno por archivo; React Query; `query-keys.ts` con las claves de la feature                            | `api/`, `lib/`, `types.ts`, `shared/`                                          |
| `api/`        | `<recurso>.ts`: llamadas HTTP con `apiFetch` y mapeo del contrato de la API al dominio (modelo: `reservations/api.ts`) | `types.ts`, `shared/api`                                                       |
| `lib/`        | Funciones puras, constantes, etiquetas, formateo                                                                       | `types.ts`, `shared/lib`                                                       |
| `guards/`     | Solo en `auth`: funciones para `beforeLoad` (`require-session.ts`)                                                     | `api/`, `hooks/query-keys.ts`, `types.ts`, `@tanstack/react-router`, `shared/` |
| `types.ts`    | Tipos del dominio (si crece demasiado, pasa a `types/`)                                                                | —                                                                              |

Reglas de dirección de dependencias (convención, sin lint que la obligue):

1. `routes/` → `app/`, `features/*/pages`, `features/auth/guards`.
2. `app/` → `features/`, `shared/`.
3. `features/<x>` → `shared/` y, cuando haga falta, hooks, componentes o tipos de otra feature
   (hoy routines usa exercises y users; exercises usa users). Nunca `app/` ni `routes/`.
4. `shared/` → solo `shared/` y librerías externas. Nunca `features/` ni `app/`.

Nombres: kebab-case en todos los archivos y carpetas; los componentes se siguen exportando en
PascalCase.

Imports: siempre con alias `@/` (ruta absoluta desde `src/`), también dentro de una misma feature,
como en fidechat. Nada de `../hooks` o `../../types`: así cada import dice exactamente dónde está
el archivo.

### Rutas finas

Cada archivo de `routes/` queda así:

```tsx
import { createFileRoute } from '@tanstack/react-router';

import { MemberDetailPage } from '@/features/users/pages/member-detail-page';

export const Route = createFileRoute('/dashboard/users/members/$id')({
    component: function Route() {
        const { id } = Route.useParams();
        return <MemberDetailPage id={id} />;
    },
});
```

- Las páginas no conocen el objeto `Route`: reciben parámetros y search params como props. Sí pueden
  usar los hooks y componentes genéricos del router (`useNavigate`, `Link`), como hacen las páginas
  de fidechat; los cuerpos que hoy usan `useNavigate()` se mueven tal cual.
- `__root.tsx` solo monta `<Providers><Outlet/></Providers>`.
- `dashboard/route.tsx` llama a `requireSession(context.queryClient, location)` (de `features/auth/guards/require-session.ts`) en `beforeLoad` y
  renderiza `DashboardLayout`.
- `main.tsx` importa `queryClient` de `app/query-client.ts` (hoy lo importa de `routes/__root`).

### Mapeo de lo que existe

| Hoy                                                                                    | Destino                                                                                                                                            |
| -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `components/ui/*`                                                                      | `shared/ui/*`                                                                                                                                      |
| `components/ui/use-mobile.tsx`                                                         | se elimina (duplicado sin uso; el que se usa es `hooks/use-mobile.ts`)                                                                             |
| `hooks/use-mobile.ts`                                                                  | `shared/hooks/use-mobile.ts`                                                                                                                       |
| `hooks/use-auth.ts`                                                                    | `features/auth/hooks/use-auth.ts` (+ `api/auth.ts`)                                                                                                |
| `components/session-expired-dialog.tsx`                                                | `features/auth/components/`                                                                                                                        |
| `lib/api.ts`                                                                           | `shared/api/http-client.ts`; `getLoginUrl`/`getAccountUrl` → `features/auth/api/auth.ts`                                                           |
| `lib/utils.ts`                                                                         | `shared/lib/utils.ts`                                                                                                                              |
| `globals.css`                                                                          | `app/globals.css`                                                                                                                                  |
| `src/shared/components/*`                                                              | `shared/components/*`                                                                                                                              |
| `src/shared/lib/mock-data.ts`, `src/shared/lib/tauri-api.ts`                           | se eliminan: `tauri-api` no se usa en ningún sitio; `user-form.tsx` deja de importar el tipo `User` del mock y usa el de `features/users/types.ts` |
| `src/features/dashboard/users/mock-data.ts`                                            | se elimina (sin uso)                                                                                                                               |
| `src/features/dashboard/users/use-debounced-value.ts`                                  | `shared/hooks/` (lo usan users y exercises)                                                                                                        |
| `src/features/dashboard/components/app-sidebar.tsx`                                    | `app/layouts/dashboard/`                                                                                                                           |
| `src/features/dashboard/components/{dashboard-header,command-palette}.tsx`             | `shared/components/dashboard-header/`                                                                                                              |
| `src/features/dashboard/components/{activity-feed,dashboard-charts,quick-actions}.tsx` | `features/stats/components/`                                                                                                                       |
| `src/features/dashboard/<dominio>/hooks.ts`                                            | se divide en `hooks/use-*.ts` + `hooks/query-keys.ts` + `api/<recurso>.ts`                                                                         |
| `src/features/dashboard/<dominio>/{utils,constants,labels}.ts`                         | `features/<dominio>/lib/`                                                                                                                          |
| `src/features/dashboard/reservations/components/PascalCase.tsx`                        | `features/reservations/components/kebab-case.tsx`                                                                                                  |
| `src/features/dashboard/exercises/components/exercises-page.tsx`                       | `features/exercises/pages/`                                                                                                                        |
| `src/features/landing/*`                                                               | `features/landing/*`; el cuerpo de `routes/index.tsx` → `pages/landing-page.tsx`                                                                   |
| cuerpo de `routes/dashboard/index.tsx`                                                 | `features/stats/pages/home-page.tsx`                                                                                                               |
| cuerpo de `routes/auth/forbidden.tsx`                                                  | `features/auth/pages/forbidden-page.tsx`                                                                                                           |
| cuerpos de `routes/dashboard/{users,routines,…}`                                       | `features/<dominio>/pages/*-page.tsx`                                                                                                              |
| `routes/playground.tsx`                                                                | se queda como está (es una ruta de prueba); solo se actualizan sus imports                                                                         |
| `components.json` aliases                                                              | `ui: @/shared/ui`, `utils: @/shared/lib/utils`, `hooks: @/shared/hooks`, `lib: @/shared/lib`, `components: @/shared/components`                    |

### Orden de trabajo

Una sola rama (`refactor/dashboard-screaming-architecture`), con un commit por fase. Cada fase deja
`typecheck`, `lint` y `build` en verde:

1. **Base:** `shared/` y `app/` (ui, lib, api, hooks, componentes compartidos, providers,
   query-client, layout); se eliminan el código muerto y los duplicados; se actualiza `components.json`.
2. **auth:** guard, hook, diálogo y página forbidden.
3. **Una feature por fase:** exercises → users → routines → reservations → stats → landing.
   En cada una se dividen `hooks.ts` y `api/`, se renombra a kebab-case y se adelgazan sus rutas.
4. **Cierre:** `src/src` ya vacío se borra; búsqueda de `@/src/`, `@/components/`, `@/lib/` y
   `@/hooks/` sin resultados.

### Verificación

- `typecheck`, `lint` y `build` del dashboard en verde tras cada fase.
- `routeTree.gen.ts` regenerado sin cambios en las rutas (mismos paths).
- Prueba manual en `pnpm dev`: `/`, `/auth/forbidden`, `/dashboard`, users (lista y las tres fichas
  de detalle), routines (lista y editor), exercises, reservations, classes, playground; y el
  diálogo de sesión expirada (forzando un 401).

## Lo que queda al criterio del implementador

- Los nombres exactos de los archivos `api/` y `hooks/` al dividir cada `hooks.ts`.
- Cuándo un `types.ts` es lo bastante grande como para pasar a `types/`.
- Si `user-profile-states` y otros componentes compartidos por las tres fichas de detalle quedan en
  `components/` o en `pages/` como piezas privadas.

## Decisiones tomadas por Claude (a revisar)

- `dashboard-header` + `command-palette` van en `shared/components/` y no en `app/layouts/`:
  todas las páginas los importan, y una feature no puede importar de `app/`.
- `classes` vive dentro de la feature `reservations`, porque comparten la API de
  clases/sesiones/reservas.
- Eliminar `tauri-api.ts`, los dos `mock-data.ts` y `components/ui/use-mobile.tsx`, porque no se usan.
- Las páginas reciben los params por props en lugar de usar `Route.useParams()`, pero pueden usar
  `useNavigate`/`Link`.
- El guard de sesión va en `features/auth/guards/` (carpeta propia de auth), porque necesita la API,
  las query keys y `redirect` del router, cosas que `lib/` no puede importar.
- Todos los imports con alias `@/`, también dentro de la feature.

## Decidido en la conversación

- Sin regla de lint para el sentido de las dependencias: las reglas de dirección son una convención
  del proyecto, no algo que el lint obligue.
