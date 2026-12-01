import { createFileRoute, redirect } from '@tanstack/react-router';

import { DashboardLayout } from '@/app/layouts/dashboard/dashboard-layout';
import type { AuthUser } from '@/hooks/use-auth';
import { AUTH_QUERY_KEY } from '@/hooks/use-auth';
import { apiFetch, ApiError, getLoginUrl } from '@/shared/api/http-client';

export const Route = createFileRoute('/dashboard')({
    beforeLoad: async ({ context, location }) => {
        // Try to fetch auth — if 401, redirect to backend login
        try {
            const user = await context.queryClient.ensureQueryData({
                queryKey: AUTH_QUERY_KEY,
                queryFn: async () => apiFetch<AuthUser>('/api/v1/auth/me'),
                staleTime: 1000 * 60 * 5,
            });
            return { user };
        } catch (error) {
            if (error instanceof ApiError && error.status === 401) {
                // Redirect to backend login with current path as redirect
                window.location.href = getLoginUrl(location.pathname);
                // Throw redirect to prevent rendering while navigating away
                // eslint-disable-next-line @typescript-eslint/only-throw-error
                throw redirect({ to: '/' });
            }
            if (error instanceof ApiError && error.status === 403) {
                // El RolesGuard niega un token sin ningún rol de la app (p. ej. roles
                // revocados en Keycloak con la cookie todavía vigente): no hay
                // dashboard que mostrar, y sin esto reventaría el error boundary.
                // eslint-disable-next-line @typescript-eslint/only-throw-error
                throw redirect({ to: '/auth/forbidden' });
            }
            throw error;
        }
    },
    component: DashboardLayout,
});
