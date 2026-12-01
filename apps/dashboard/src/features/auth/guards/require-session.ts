import type { QueryClient } from '@tanstack/react-query';
import { redirect } from '@tanstack/react-router';

import { getLoginUrl, getMe } from '@/features/auth/api/auth';
import { AUTH_QUERY_KEY } from '@/features/auth/hooks/query-keys';
import type { AuthUser } from '@/features/auth/types';
import { ApiError } from '@/shared/api/http-client';

/** `beforeLoad` guard for the dashboard: loads the session user, or leaves for login / forbidden. */
export async function requireSession(queryClient: QueryClient, pathname: string): Promise<{ user: AuthUser }> {
    // Try to fetch auth — if 401, redirect to backend login
    try {
        const user = await queryClient.ensureQueryData({
            queryKey: AUTH_QUERY_KEY,
            queryFn: getMe,
            staleTime: 1000 * 60 * 5,
        });
        return { user };
    } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
            // Redirect to backend login with current path as redirect
            window.location.href = getLoginUrl(pathname);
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
}
