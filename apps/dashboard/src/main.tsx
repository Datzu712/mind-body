import { TanStackDevtools } from '@tanstack/react-devtools';
import { ReactQueryDevtoolsPanel } from '@tanstack/react-query-devtools';
import { RouterProvider, createRouter } from '@tanstack/react-router';
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { queryClient } from '@/app/query-client';
import { routeTree } from '@/routeTree.gen';

import '@/app/globals.css';

const router = createRouter({
    routeTree,
    defaultPreload: 'intent',
    scrollRestoration: true,
    context: { queryClient },
});

const rootElement = document.getElementById('root')!;

if (!rootElement.innerHTML) {
    createRoot(rootElement).render(
        <StrictMode>
            <RouterProvider router={router} />

            <TanStackDevtools
                config={{ position: 'bottom-right' }}
                plugins={[
                    {
                        name: 'TanStack Router',
                        render: <TanStackRouterDevtoolsPanel router={router} />,
                    },
                    {
                        name: 'TanStack Query',
                        render: <ReactQueryDevtoolsPanel client={queryClient} />,
                    },
                ]}
            />
        </StrictMode>,
    );
}
